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
  
  // FIXED: Track the search text state to cleanly resolve defaultValue issues
  const [searchValue, setSearchValue] = useState<string>(runId || "");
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
          'Pass %': (execution.passedCount / execution.totalTestCases) * 100, 
          'Failed': execution.failedCount, 
          'Duration': getTimeDiffInMinSec(execution.createdAt, execution.completedAt), 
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
      setRows(formattedRows);
    }
  }, [suiteExecutionHistory, triggerFilter, statusFilter]);

  useEffect(() => {
    if (runId && suiteExecutionHistory) {
      handleSearchChange(runId.toLocaleLowerCase());
      setSearchValue(runId);
    }
  }, [runId, suiteExecutionHistory]);

  const onRowClick = (rowData: any) => {
    setSelectedExecution(suiteExecutionHistory?.find(execution => execution._id === rowData['_id']) || null);
    setIsDrawerOpen(true);
  }

  const filterByTrigger = (triggerContext: contextOption | null) => {
    if (!triggerContext) return;
    setTriggerFilter(triggerContext);
  }

  const filterByStatus = (statusContext: contextOption | null) => {
    if (!statusContext) return;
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
          'Pass %': (execution.passedCount / execution.totalTestCases) * 100, 
          'Failed': execution.failedCount, 
          'Duration': getTimeDiffInMinSec(execution.createdAt, execution.completedAt), 
          '_id': execution._id,
        }
      });
      setRows(filteredRows || []);
    }
  }

  const debouncedHandleSearch = useCallback(
    debounce((value: string) => {
      handleSearchChange(value.trim().toLowerCase());
    }, 300),
    [suiteExecutionHistory]
  );

  if (!suiteExecutionHistory || suiteExecutionHistory.length === 0) {
    return (
      <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh', display: 'flex', alignItems: 'center', fontFamily: 'Segoe UI' }}>
        <ArrowBack sx={{ mr: 1.5, cursor: 'pointer', color: '#0f172a', '&:hover': { color: '#2563eb' } }} onClick={() => navigate(-1)} />
        No execution history available for this test suite.
      </Box>
    )
  }

  return (
    <Box sx={{ p: 4, backgroundColor: '#fafafa', minHeight: '100vh' }}>
      {/* Dynamic Header Metrics Dashboard Card */}
      <Paper elevation={0} sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ArrowBack sx={{ cursor: 'pointer', color: '#0f172a', '&:hover': { color: '#2563eb' } }} onClick={() => navigate(-1)} />
            <Typography variant="h5" sx={{ fontFamily: 'Segoe UI', fontWeight: 700, color: '#1e293b' }}>
              {suiteExecutionHistory?.[0]?.suiteName}
            </Typography>
            <Chip
              label={suiteExecutionHistory?.[0]?.status}
              color={getStatusChipColor(suiteExecutionHistory?.[0]?.status || '')}
              size="small"
              sx={{ fontWeight: 600, borderRadius: '6px' }}
            />
          </Box>
        </Box>
        <Divider sx={{ my: 2, borderColor: '#f1f5f9' }} />

        {/* Dynamic Metadata Split Grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
          <Box>
            <Typography variant="caption" sx={{ fontFamily: 'Segoe UI', color: '#64748b', fontWeight: 500 }}>Team</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'Segoe UI', color: '#0f172a', fontWeight: 600 }}>{suiteExecutionHistory?.[0]?.team || '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontFamily: 'Segoe UI', color: '#64748b', fontWeight: 500 }}>Squad</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'Segoe UI', color: '#0f172a', fontWeight: 600 }}>{suiteExecutionHistory?.[0]?.squad || '-'}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontFamily: 'Segoe UI', color: '#64748b', fontWeight: 500 }}>Last Run At</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'Segoe UI', color: '#0f172a', fontWeight: 600 }}>
              {suiteExecutionHistory?.[suiteExecutionHistory?.length - 1]?.updatedAt ? new Date(suiteExecutionHistory?.[suiteExecutionHistory?.length - 1]?.updatedAt).toLocaleString() : 'Never'}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ fontFamily: 'Segoe UI', color: '#64748b', fontWeight: 500 }}>Total Runs</Typography>
            <Typography variant="body2" sx={{ fontFamily: 'Segoe UI', color: '#0f172a', fontWeight: 600 }}>
              {suiteExecutionHistory?.length || 0}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Primary Data Grid Card Wrapper */}
      <Paper elevation={0} sx={{ p: 2.5, backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'flex-start', 
            mb: 3, 
            alignItems: 'center',
            gap: 2,
            // Standardized form fields height control mappings
            '& .MuiOutlinedInput-root': {
                height: '35px !important',
                borderRadius: '6px !important',
                fontFamily: 'Segoe UI',
                fontSize: '0.85rem'
            },
            '& .MuiInputLabel-root': {
                fontFamily: 'Segoe UI',
                fontSize: '0.85rem',
                transform: 'translate(14px, 8px) scale(1)', 
                '&.MuiInputLabel-shrink': { transform: 'translate(14px, -8px) scale(0.75)' }
            }
          }}
        >
          {/* FIXED: Swapped 'defaultValue' for strict state controlled 'value' flag */}
          <SearchBar
            placeholder="Search Suite Executions..."
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              debouncedHandleSearch(e.target.value);
            }}
            sx={{
              width: '240px',
              height: '35px',
              '& .MuiInputBase-root': { height: '35px', borderRadius: '6px' },
            }}
          />

          <Box sx={{ width: '200px' }}>
            <SearchableDropdown label="Filter by Status" data={[{ label: 'All', id: 'all' }, { label: 'Passed', id: 'passed' }, { label: 'Failed', id: 'failed' }]} onSelect={filterByStatus} selectedValue={statusFilter} />
          </Box>

          <Box sx={{ width: '200px' }}>
            <SearchableDropdown label="Filter by Trigger" data={[{ label: 'All', id: 'all' }, { label: 'Manual', id: 'manual' }, { label: 'Scheduled', id: 'scheduled' }, { label: 'CI/CD', id: 'cicd' }, { label: 'API', id: 'api' }]} onSelect={filterByTrigger} selectedValue={triggerFilter} />
          </Box>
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