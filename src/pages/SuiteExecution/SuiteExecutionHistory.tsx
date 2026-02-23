import { Box, Chip, Divider, Paper, Tooltip, Typography } from '@mui/material';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { SuiteExecutionHistoryType } from '@/types/testSuite.types';
import { getSuiteExecutionHistory } from '@/api/testSuite.api';
import PaginationTable from '@/components/common/PaginationTable';
import { headers, hyperLinkHeaders } from '@/config/suiteExecutionConfig';
import SearchableDropdown from '@/components/common/SearchableDropdown';
import { contextOption } from '@/types/context.types';
import SideDrawer from '@/components/SuiteExecution/SideDrawer';
import SearchBar from '@/components/common/SearchBar';
import { debounce } from '@/utils/debounce';
import { ArrowBack } from '@mui/icons-material';


const getStatusChipColor = (status: string) => {
  switch (status) {
    case 'PASSED':
      return 'success';
    case 'FAILED':
      return 'error';
    case 'IN_PROGRESS':
      return 'warning';
    case 'PARTIAL':
      return 'info';
    case 'NOT_RUN':
      return 'default';
    default:
      return 'default';
  }
};

export function getTimeDiffInMinSec(createdAt: string, completedAt: string): string {
  const start = new Date(createdAt).getTime();
  const end = new Date(completedAt).getTime();

  if (isNaN(start) || isNaN(end)) {
    return '-';
  }

  const diffMs = Math.abs(end - start);
  const minutes = Math.floor(diffMs / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function SuiteExecutionHistory() {
  const { suiteId } = useParams<{ suiteId: string }>();
  const [suiteExecutionHistory, setSuiteExecutionHistory] = useState<SuiteExecutionHistoryType[] | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [triggerFilter, setTriggerFilter] = useState<contextOption>({ label: 'All', id: 'all' });
  const [statusFilter, setStatusFilter] = useState<contextOption>({ label: 'All', id: 'all' });
  const [selectedExecution, setSelectedExecution] = useState<SuiteExecutionHistoryType | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [buildUrl, setBuildUrl] = useState<string>("");
  const [searchParams] = useSearchParams();
  const runId = searchParams.get("runId");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchExecutionHistory = async () => {
      try {
        const response = await getSuiteExecutionHistory(suiteId!);
        if (response.data.success) {
          setSuiteExecutionHistory(response.data.data);
          setBuildUrl(response.data.buildUrl);
        } else {
          console.error("Failed to fetch execution history:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching execution history:", error);
      }
    };
    fetchExecutionHistory();
  }, [suiteId]);

  useEffect(() => {
    if (suiteExecutionHistory) {
      let formattedRows = suiteExecutionHistory.map((execution) => {
        return {
          'Run Id': <Tooltip title={execution.runId}><span>{execution.runId.slice(0, 20) + "..."}</span></Tooltip>,
          'Date': new Date(execution.updatedAt).toLocaleString(),
          'Trigger': execution.trigger || '-',
          'Status': <Chip label={execution.status} color={getStatusChipColor(execution.status)} size="small" />,
          'Pass %': (execution.passedCount / execution.totalTestCases) * 100, // Placeholder, replace with actual value if available
          'Failed': execution.failedCount, // Placeholder, replace with actual value if available
          'Duration': getTimeDiffInMinSec(execution.createdAt, execution.completedAt), // Placeholder, replace with actual value if available
          '_id': execution._id,
        }
      });
      formattedRows = formattedRows.filter(row => {
        if (triggerFilter.id === 'all') {
          return true;
        }
        return row['Trigger'].toLowerCase() === triggerFilter.id;
      });

      formattedRows = formattedRows.filter(row => {
        if (statusFilter.id === 'all') {
          return true;
        }
        return row['Status'].props.label.toLowerCase() === statusFilter.id;
      });
      console.log("Formatted Rows:", formattedRows);
      setRows(formattedRows);
    }
  }, [suiteExecutionHistory, triggerFilter, statusFilter]);

  useEffect(() => {
    if (runId && suiteExecutionHistory) {
      handleSearchChange(runId.toLocaleLowerCase());
    }
  }, [runId, suiteExecutionHistory]);

  const onRowClick = (rowData: any) => {
    console.log("Row clicked:", rowData);
    setSelectedExecution(suiteExecutionHistory?.find(execution => execution._id === rowData['_id']) || null);
    setIsDrawerOpen(true);
  }

  const filterByTrigger = (triggerContext: contextOption | null) => {
    console.log("Filtering by trigger:", triggerContext);
    if (!triggerContext) {
      return;
    }
    setTriggerFilter(triggerContext);
  }

  const filterByStatus = (statusContext: contextOption | null) => {
    console.log("Filtering by status:", statusContext);
    if (!statusContext) {
      return;
    }
    setStatusFilter(statusContext);
  }

  const handleSearchChange = (searchedValue: string) => {
    if (suiteExecutionHistory) {
      const filteredRows = suiteExecutionHistory?.filter(execution =>
        execution.runId.toLowerCase().includes(searchedValue) ||
        execution.trigger?.toLowerCase().includes(searchedValue) ||
        execution.status.toLowerCase().includes(searchedValue)
      ).map((execution) => {
        return {
          'Run Id': <Tooltip title={execution.runId}><span>{execution.runId.slice(0, 20) + "..."}</span></Tooltip>,
          'Date': new Date(execution.updatedAt).toLocaleString(),
          'Trigger': execution.trigger || '-',
          'Status': <Chip label={execution.status} color={getStatusChipColor(execution.status)} size="small" />,
          'Pass %': (execution.passedCount / execution.totalTestCases) * 100, // Placeholder, replace with actual value if available
          'Failed': execution.failedCount, // Placeholder, replace with actual value if available
          'Duration': getTimeDiffInMinSec(execution.createdAt, execution.completedAt), // Placeholder, replace with actual value if available
          '_id': execution._id,
        }
      });
      setRows(filteredRows || []);
    }
  }

  // Ensure debounced function updates when suiteExecutionHistory changes
  const debouncedHandleSearch = useCallback(
    debounce((value: string) => {
      handleSearchChange(value.trim().toLowerCase());
    }, 300),
    [suiteExecutionHistory]
  );

  if (!suiteExecutionHistory || suiteExecutionHistory.length === 0) {
    return (
      <Box sx={{ p: 2 }} display={"flex"} alignItems={"center"}>
        <ArrowBack sx={{ mr: 1, cursor: 'pointer', color: 'primary.main', '&:hover': { color: 'primary.dark' } }} onClick={() => navigate(-1)} />
        No execution history available for this test suite.
      </Box>
    )
  }
  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {suiteExecutionHistory?.[0]?.suiteName}
              </Typography>
            </Box>
            <Chip
              label={suiteExecutionHistory?.[0]?.status}
              color={getStatusChipColor(suiteExecutionHistory?.[0]?.status || '')}
              size="small"
            />
          </Box>
        </Box>
        <Divider sx={{ my: 2 }} />

        {/* Suite Details */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">Team</Typography>
            <Typography variant="body2">{suiteExecutionHistory?.[0]?.team || '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Squad</Typography>
            <Typography variant="body2">{suiteExecutionHistory?.[0]?.squad || '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Last Run At</Typography>
            <Typography variant="body2">
              {suiteExecutionHistory?.[suiteExecutionHistory?.length - 1]?.updatedAt ? new Date(suiteExecutionHistory?.[suiteExecutionHistory?.length - 1]?.updatedAt).toLocaleString() : 'Never'}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Total Runs</Typography>
            <Typography variant="body2">
              {suiteExecutionHistory?.length || 0}
            </Typography>
          </Box>
        </Box>
      </Paper>
      <Paper sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2, alignItems: 'center' }}>
          <SearchBar
            placeholder="Search Suite Executions"
            onChange={(e) => debouncedHandleSearch(e.target.value)}
            sx={{
              width: '200px',
              mr: 2,
              mt: 0.2,
              height: '37px',
              '& .MuiInputBase-root': {
                height: '37px',
                fontSize: '0.800rem',
              },
            }}
            defaultValue={runId ? runId : undefined}
          />

          <SearchableDropdown
            label="Filter by Status"
            data={[
              { label: 'All', id: 'all' },
              { label: 'Passed', id: 'passed' },
              { label: 'Failed', id: 'failed' },
            ]}
            onSelect={filterByStatus}
            selectedValue={statusFilter}
            sx={{
              padding: 0.5
            }}
          />

          <SearchableDropdown
            label="Filter by Trigger"
            data={[
              { label: 'All', id: 'all' },
              { label: 'Manual', id: 'manual' },
              { label: 'Scheduled', id: 'scheduled' },
              { label: 'CI/CD', id: 'cicd' },
              { label: 'API', id: 'api' },
            ]}
            onSelect={filterByTrigger}
            selectedValue={triggerFilter}
            sx={{
              padding: 0.5
            }}
          />
        </Box>
        <PaginationTable
          headers={headers}
          rows={rows}
          rowsPerPageProp={10}
          hyperLinkHeaders={hyperLinkHeaders}
          onRowClick={onRowClick}
        />
      </Paper>
      <SideDrawer suiteExecutionData={selectedExecution as SuiteExecutionHistoryType} isOpen={isDrawerOpen} toggleDrawer={() => setIsDrawerOpen(false)} buildUrl={buildUrl} />
    </Box>
  );
}