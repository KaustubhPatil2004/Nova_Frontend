import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Box,
    Typography,
    Paper,
    IconButton,
    Chip,
    Divider,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from "@mui/material";
import {
    ArrowBack,
    Edit as EditIcon,
    Save as SaveIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    DragIndicator,
    Storage as StorageIcon,
    PlayArrow as PlayArrowIcon,
    Help,
    Cancel,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { getTestSuiteById, updateTestSuite, executeTestSuite, addRecipientsToSuite, removeRecipientFromSuite, updateSuiteCron } from "@/api/testSuite.api";
import { getAllTestCases } from "@/api/testCase.api";
import { TestSuiteData, TestCaseReference } from "@/types/testSuite.types";
import { TestCaseData } from "@/types/testCase.types";
import AddTestCaseToSuiteModal from "@/components/TestSuite/AddTestCaseToSuiteModal";
import AddRecipientDrawer from "@/components/TestSuite/AddRecipientDrawer";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import { Drawer, Switch, FormControlLabel, MenuItem, } from '@mui/material';
import moment from 'moment-timezone';
import { CronExpressionParser } from 'cron-parser';
import SearchableDropdown from "@/components/common/SearchableDropdown";
import { executionOrderData } from "@/config/testSuite.config";
import { contextOption } from "@/types/context.types";





interface TestCaseWithDetails extends TestCaseReference {
    testName?: string;
    status?: string;
    testId?: string;
}

export default function EditTestSuite() {
    const { suiteId } = useParams<{ suiteId: string }>();
    const navigate = useNavigate();

    const [suiteData, setSuiteData] = useState<TestSuiteData | null>(null);
    const [testCasesWithDetails, setTestCasesWithDetails] = useState<TestCaseWithDetails[]>([]);
    const [allTestCases, setAllTestCases] = useState<TestCaseData[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [testCaseToDelete, setTestCaseToDelete] = useState<string | null>(null);
    const [hasChanges, setHasChanges] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [isRecipientsDrawerOpen, setIsRecipientsDrawerOpen] = useState(false);
    const [openCronDrawer, setOpenCronDrawer] = useState(false);
    const [cronForm, setCronForm] = useState({
        enabled: suiteData?.schedule?.enabled || false,
        expression: suiteData?.schedule?.cronExpression || '',
        timezone: suiteData?.schedule?.timezone || 'Asia/Kolkata',
    });


    const timezones = moment.tz.names();


    const formatCronLabel = (expression: string) => {
        if (!expression) return 'Custom Schedule';
        return expression;
    };

    const getNextRun = () => {
        try {
            if (!cronForm.enabled || !cronForm.expression) return '-';

            const interval = CronExpressionParser.parse(cronForm.expression, {
                tz: cronForm.timezone,
            });

            return interval.next().toDate().toLocaleString();
        } catch {
            return 'Invalid cron expression';
        }
    };



    // Helper function to truncate text
    const truncateText = (text: string, maxLength: number) => {
        if (!text) return '-';
        return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
    };

    const fetchSuiteData = useCallback(async () => {
        if (!suiteId) {
            toast.error("Invalid Suite ID.");
            return;
        }

        setLoading(true);
        try {
            const [suiteResponse, testCasesResponse] = await Promise.all([
                getTestSuiteById(suiteId),
                getAllTestCases()
            ]);

            if (suiteResponse.status === 200 || suiteResponse.status === 304) {
                setSuiteData(suiteResponse.data.data);
                setCronForm({
                    enabled: suiteResponse.data.data.schedule?.enabled || false,
                    expression: suiteResponse.data.data.schedule?.cronExpression || '',
                    timezone: suiteResponse.data.data.schedule?.timezone || 'Asia/Kolkata',
                });

                setAllTestCases(testCasesResponse.data || []);

                // Map test cases with their details
                const casesWithDetails: TestCaseWithDetails[] = (suiteResponse.data.data.testCases || []).map(tc => {
                    const fullTestCase = testCasesResponse.data?.find(c => c._id === tc.testCaseId);
                    return {
                        ...tc,
                        testName: fullTestCase?.testName || 'Unknown Test Case',
                        status: fullTestCase?.status || 'N/A',
                        testId: fullTestCase?.testId || tc.testCaseId
                    };
                });
                setTestCasesWithDetails(casesWithDetails);
            } else {
                toast.error("Failed to fetch suite data.");
            }
        } catch (error) {
            console.error("Error fetching suite data:", error);
            toast.error("Failed to fetch suite data. Please try again later.");
        } finally {
            setLoading(false);
        }
    }, [suiteId]);

    useEffect(() => {
        fetchSuiteData();
    }, [fetchSuiteData]);

    const handleSave = async () => {
        if (!suiteData || !suiteId) return;

        setSaving(true);
        try {
            const updatedTestCases: TestCaseReference[] = testCasesWithDetails.map((tc, index) => ({
                testCaseId: tc.testCaseId,
                order: index + 1
            }));

            const response = await updateTestSuite(suiteId, {
                executionOrder: suiteData.executionOrder,
                testCases: updatedTestCases
            });

            if (response.status === 200 || response.status === 304) {
                toast.success("Suite updated successfully!");
                setHasChanges(false);
                setIsEditing(false);
                fetchSuiteData();
            } else {
                toast.error("Failed to update suite.");
            }
        } catch (error) {
            console.error("Error updating suite:", error);
            toast.error("Failed to update suite. Please try again later.");
        } finally {
            setSaving(false);
        }
    };

    const handleSaveCron = async () => {
        try {
            // Basic validation
            if (cronForm.enabled && !cronForm.expression) {
                alert('Cron expression is required');
                return;
            }

            // Optional: validate cron format
            try {
                if (cronForm.enabled) {
                    CronExpressionParser.parse(cronForm.expression, {
                        tz: cronForm.timezone,
                    });
                }
            } catch {
                alert('Invalid cron expression');
                return;
            }
            console.log("Saving cron config:", cronForm);
            if (!suiteData?._id)
                return;
            await updateSuiteCron(suiteData._id, {
                enabled: cronForm.enabled,
                cronExpression: cronForm.expression,
                timezone: cronForm.timezone,
            });

            // Update local suite data (so UI refreshes immediately)
            setSuiteData((prev: any) => ({
                ...prev,
                cron: {
                    enabled: cronForm.enabled,
                    cronExpression: cronForm.expression,
                    timezone: cronForm.timezone,
                },
            }));

            setOpenCronDrawer(false);
        } catch (error) {
            console.error('Failed to update cron:', error);
        }
    };

    const handleAddTestCases = (selectedTestCases: TestCaseData[]) => {
        const existingIds = new Set(testCasesWithDetails.map(tc => tc.testCaseId));
        const newTestCases: TestCaseWithDetails[] = selectedTestCases
            .filter(tc => !existingIds.has(tc._id))
            .map((tc, index) => ({
                testCaseId: tc._id,
                order: testCasesWithDetails.length + index + 1,
                testName: tc.testName,
                status: tc.status,
                testId: tc.testId
            }));

        if (newTestCases.length > 0) {
            setTestCasesWithDetails(prev => [...prev, ...newTestCases]);
            setHasChanges(true);
            toast.info(`Added ${newTestCases.length} test case(s) to the suite.`);
        }
        setIsAddModalOpen(false);
    };

    const handleRemoveTestCase = (testCaseId: string) => {
        setTestCaseToDelete(testCaseId);
        setDeleteDialogOpen(true);
    };

    const confirmDeleteTestCase = () => {
        if (testCaseToDelete) {
            setTestCasesWithDetails(prev =>
                prev.filter(tc => tc.testCaseId !== testCaseToDelete)
                    .map((tc, index) => ({ ...tc, order: index + 1 }))
            );
            setHasChanges(true);
            toast.info("Test case removed from suite.");
        }
        setDeleteDialogOpen(false);
        setTestCaseToDelete(null);
    };

    const moveTestCase = (index: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= testCasesWithDetails.length) return;

        const newList = [...testCasesWithDetails];
        [newList[index], newList[newIndex]] = [newList[newIndex], newList[index]];

        // Update order
        newList.forEach((tc, idx) => tc.order = idx + 1);

        setTestCasesWithDetails(newList);
        setHasChanges(true);
    };

    const handleRunSuite = async () => {
        if (!suiteId || testCasesWithDetails.length === 0) {
            toast.warning("Cannot run an empty suite. Please add test cases first.");
            return;
        }

        setIsRunning(true);
        try {
            const response = await executeTestSuite(suiteId);
            if (response.status === 200 || response.status === 201) {
                if (response.data.success) {
                    toast.success("Suite execution started successfully!");
                    // Refresh to get updated lastRunAt/lastRunStatus
                    fetchSuiteData();
                } else {
                    toast.error(response.data.message || "Failed to start suite execution.");
                }
            } else {
                toast.error("Failed to start suite execution.");
            }
        } catch (error) {
            console.error("Error executing suite:", error);
            toast.error("Failed to start suite execution. Please try again later.");
        } finally {
            setIsRunning(false);
        }
    };

    const getStatusChipColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'ACTIVE': return 'success';
            case 'INACTIVE': return 'default';
            case 'DRAFT': return 'warning';
            default: return 'default';
        }
    };

    const getRunStatusChipColor = (status?: string) => {
        switch (status?.toUpperCase()) {
            case 'SUCCESS': return 'success';
            case 'FAILED': return 'error';
            case 'IN_PROGRESS': return 'info';
            case 'PARTIAL': return 'warning';
            default: return 'default';
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!suiteData) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography variant="h6" color="error">Suite not found</Typography>
            </Box>
        );
    }

    // Get available test cases (not already in suite)
    const availableTestCases = allTestCases.filter(
        tc => !testCasesWithDetails.some(stc => stc.testCaseId === tc._id)
    );

    const handleAddRecipients = () => {
        setIsRecipientsDrawerOpen(true);
    }

    const handleOnAddRecipient = async (newRecipients: string[]) => {
        if (!suiteId) return;
        const response = await addRecipientsToSuite(suiteId, newRecipients);
        if (response.status === 200 || response.status === 201) {
            if (response.data.success) {
                toast.success("Recipients added successfully!");
                suiteData.recipients = [...(suiteData.recipients || []), ...newRecipients];
                setSuiteData({ ...suiteData });
            } else {
                toast.error(response.data.message || "Failed to add recipients.");
            }
        } else {
            toast.error("Failed to add recipients.");
        }
    }

    const handleOnDeleteRecipient = async (recipientEmail: string[]) => {
        if (!suiteId) return;
        const updatedRecipients = suiteData.recipients?.filter(email => !recipientEmail.includes(email)) || [];
        const response = await removeRecipientFromSuite(suiteId, recipientEmail);
        if (response.status === 200 || response.status === 201) {
            if (response.data.success) {
                toast.success("Recipient removed successfully!");
                suiteData.recipients = updatedRecipients;
                setSuiteData({ ...suiteData });
            } else {
                toast.error(response.data.message || "Failed to remove recipient.");
            }
        } else {
            toast.error("Failed to remove recipient.");
        }
    }

    const handleExecutionOrderChange = (option: contextOption | null) => {
        console.log("Selected execution order: ", option);
        if (option && option.id !== suiteData.executionOrder) {
            setHasChanges(true);
            setSuiteData(prev => ({
                ...prev!,
                executionOrder: option.id as 'PARALLEL' | 'SEQUENTIAL'
            }));
        }
    }

    return (
        <Box sx={{ p: 2 }}>
            <Paper sx={{ p: 3, mb: 2 }}>
                {/* Top Header Row */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <IconButton onClick={() => navigate('/test-suites')} size="small">
                            <ArrowBack />
                        </IconButton>
                        <StorageIcon color="primary" />
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                {suiteData.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {suiteData.suiteId}
                            </Typography>
                        </Box>
                        <Chip
                            label={suiteData.status}
                            color={getStatusChipColor(suiteData.status)}
                            size="small"
                        />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        {!isEditing && (
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={isRunning ? <CircularProgress size={16} color="inherit" /> : <PlayArrowIcon />}
                                onClick={handleRunSuite}
                                disabled={isRunning || testCasesWithDetails.length === 0}
                                sx={{
                                    '&:disabled': {
                                        background: '#ccc',
                                    }
                                }}
                            >
                                {isRunning ? 'Running...' : 'Run Suite'}
                            </Button>
                        )}
                        {isEditing ? (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button
                                    startIcon={<Cancel />}
                                    onClick={()=>{setIsEditing(false); fetchSuiteData(); setHasChanges(false);}}
                                    sx={{
                                        background: '#f44336',
                                        color: '#fff',
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="contained"
                                    startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                    onClick={handleSave}
                                    disabled={saving || !hasChanges}
                                    sx={{
                                        background: !hasChanges ? '#ccc' : undefined,
                                    }}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </Box>
                        ) : (
                            <Button
                                variant="outlined"
                                startIcon={<EditIcon />}
                                onClick={() => setIsEditing(true)}
                            >
                                Edit Suite
                            </Button>
                        )}
                    </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Metadata Grid */}
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 3,
                    }}
                >
                    {/* Existing Fields */}
                    {/* <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}> */}
                    <Box>
                        <Typography variant="caption" color="text.secondary">Description</Typography>
                        <Tooltip title={suiteData.description || '-'} arrow placement="top">
                            <Typography variant="body2" sx={{
                                maxWidth: 200,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}>
                                {truncateText(suiteData.description, 30)}
                            </Typography>
                        </Tooltip>
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Execution Order</Typography>
                        {isEditing ? (
                            <SearchableDropdown
                                label=""
                                data={executionOrderData}
                                onSelect={handleExecutionOrderChange}
                                selectedValue={executionOrderData.find(option => option.id === suiteData.executionOrder.toUpperCase()) || null}
                            />
                        ) :
                            (<Typography variant="body2">{suiteData.executionOrder}</Typography>)
                        }
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Team</Typography>
                        <Typography variant="body2">{suiteData.team || '-'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Squad</Typography>
                        <Typography variant="body2">{suiteData.squad || '-'}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Created By</Typography>
                        <Tooltip title={suiteData.createdBy} arrow placement="top">
                            <Typography variant="body2" sx={{
                                maxWidth: 200,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                            }}>
                                {truncateText(suiteData.createdBy, 25)}
                            </Typography>
                        </Tooltip>
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Created At</Typography>
                        <Typography variant="body2">{new Date(suiteData.createdAt).toLocaleString()}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Last Run At</Typography>
                        <Typography variant="body2">
                            {suiteData.lastRunAt ? new Date(suiteData.lastRunAt).toLocaleString() : 'Never'}
                        </Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Last Run Status</Typography>
                        {suiteData.lastRunStatus ? (
                            <Chip
                                label={suiteData.lastRunStatus}
                                size="small"
                                color={getRunStatusChipColor(suiteData.lastRunStatus)}
                            />
                        ) : (
                            <Typography variant="body2">-</Typography>
                        )}
                    </Box>

                    {/* 🟢 NEW SCHEDULE SECTION */}
                    <Box>
                        <Typography variant="caption" color="text.secondary">
                            Schedule
                        </Typography>

                        {cronForm.enabled ? (
                            <>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                    <Chip
                                        size="small"
                                        icon={<AccessTimeIcon />}
                                        label={formatCronLabel(cronForm.expression)}
                                        color="success"
                                        variant="outlined"
                                    />
                                    <Typography variant="caption" color="text.secondary">
                                        ({cronForm.timezone})
                                    </Typography>
                                </Box>



                                <Typography variant="caption" display="block" color="text.secondary">
                                    Next Run: {getNextRun()}
                                </Typography>
                            </>
                        ) : (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                    -
                                </Typography>
                            </Box>
                        )}

                        <Button
                            size="small"
                            variant="text"
                            sx={{ mt: 0.5 }}
                            onClick={() => setOpenCronDrawer(true)}
                        >
                            Edit Schedule
                        </Button>
                    </Box>
                    <Box>
                        <Button variant="text" size="small" onClick={handleAddRecipients}>Add Recipients</Button>
                    </Box>
                </Box>
            </Paper>
            <Drawer
                anchor="right"
                open={openCronDrawer}
                onClose={() => setOpenCronDrawer(false)}
            >
                <Box sx={{ width: 420, p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="h6">Schedule Configuration</Typography>
                        <IconButton onClick={() => setOpenCronDrawer(false)}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={cronForm.enabled}
                                    onChange={(e) =>
                                        setCronForm({ ...cronForm, enabled: e.target.checked })
                                    }
                                />
                            }
                            label="Enable Schedule"
                        />
                        <Tooltip
                            placement="right"
                            arrow
                            title={
                                <Box sx={{ fontSize: 12, lineHeight: 1.6 }}>
                                    <Typography fontWeight="bold" gutterBottom>
                                        Cron Format
                                    </Typography>

                                    <Typography component="pre" sx={{ fontFamily: "monospace", fontSize: 12 }}>
                                        {`* * * * * *
| | | | | |
| | | | | └── Day of week (0-7 or SUN-SAT)
| | | | └──── Month (1-12)
| | | └────── Day of month (1-31)
| | └──────── Hour (0-23)
| └────────── Minute (0-59)
└──────────── Second (0-59)`}
                                    </Typography>

                                    <Typography sx={{ mt: 1 }}>
                                        <strong>Examples:</strong>
                                    </Typography>

                                    <Typography component="div" sx={{ fontFamily: "monospace" }}>
                                        0 0 2 * * * → Daily at 2 AM <br />
                                        0 */15 * * * * → Every 15 minutes <br />
                                        0 0 9 * * 1 → Every Monday at 9 AM
                                    </Typography>
                                </Box>
                            }
                        >
                            <Help sx={{
                                color: "#888",
                            }} />
                        </Tooltip>
                    </Box>

                    <TextField
                        fullWidth
                        label="Cron Expression"
                        placeholder=""
                        value={cronForm.expression}
                        disabled={!cronForm.enabled}
                        onChange={(e) =>
                            setCronForm({ ...cronForm, expression: e.target.value })
                        }
                        sx={{ mt: 2 }}
                        helperText="Example: 0 0 2 * * * (Daily at 2 AM)"
                    />

                    <TextField
                        select
                        fullWidth
                        label="Timezone"
                        value={cronForm.timezone}
                        disabled={!cronForm.enabled}
                        onChange={(e) =>
                            setCronForm({ ...cronForm, timezone: e.target.value })
                        }
                        sx={{ mt: 2 }}
                    >
                        {timezones.map((tz) => (
                            <MenuItem key={tz} value={tz}>
                                {tz}
                            </MenuItem>
                        ))}
                    </TextField>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 2 }}
                    >
                        Next Run: {getNextRun()}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                        <Button onClick={() => setOpenCronDrawer(false)}>Cancel</Button>
                        <Button
                            variant="contained"
                            sx={{ ml: 2 }}
                            onClick={handleSaveCron}
                        >
                            Save
                        </Button>
                    </Box>
                </Box>
            </Drawer>


            {/* Test Cases Section */}
            <Paper sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">
                        Test Cases ({testCasesWithDetails.length})
                    </Typography>
                    {isEditing && (
                        <Button
                            variant="outlined"
                            startIcon={<AddIcon />}
                            onClick={() => setIsAddModalOpen(true)}
                            disabled={availableTestCases.length === 0}
                        >
                            Add Test Cases
                        </Button>
                    )}
                </Box>

                {testCasesWithDetails.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">
                            No test cases in this suite.
                        </Typography>
                        {isEditing && (
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => setIsAddModalOpen(true)}
                                sx={{ mt: 2 }}
                                disabled={availableTestCases.length === 0}
                            >
                                Add Test Cases
                            </Button>
                        )}
                    </Box>
                ) : (
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    {isEditing && <TableCell width={50}>Order</TableCell>}
                                    <TableCell width={80}>#</TableCell>
                                    <TableCell>Test Case ID</TableCell>
                                    <TableCell>Test Case Name</TableCell>
                                    <TableCell>Status</TableCell>
                                    {isEditing && <TableCell width={100} align="center">Actions</TableCell>}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {testCasesWithDetails.map((tc, index) => (
                                    <TableRow key={tc.testCaseId} hover>
                                        {isEditing && (
                                            <TableCell>
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => moveTestCase(index, 'up')}
                                                        disabled={index === 0}
                                                    >
                                                        <DragIndicator sx={{ transform: 'rotate(180deg)', fontSize: 16 }} />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => moveTestCase(index, 'down')}
                                                        disabled={index === testCasesWithDetails.length - 1}
                                                    >
                                                        <DragIndicator sx={{ fontSize: 16 }} />
                                                    </IconButton>
                                                </Box>
                                            </TableCell>
                                        )}
                                        <TableCell>{tc.order}</TableCell>
                                        <TableCell>
                                            <Tooltip title={tc.testId || ''} arrow placement="top">
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color: '#1976d2',
                                                        cursor: 'pointer',
                                                        maxWidth: 280,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        '&:hover': { textDecoration: 'underline' }
                                                    }}
                                                    onClick={() => navigate(`/test-cases/${tc.testCaseId}`)}
                                                >
                                                    {truncateText(tc.testId || '', 35)}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>
                                        <TableCell>
                                            <Tooltip title={tc.testName || ''} arrow placement="top">
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        cursor: 'pointer',
                                                        maxWidth: 200,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        '&:hover': { textDecoration: 'underline' }
                                                    }}
                                                    onClick={() => navigate(`/test-cases/${tc.testCaseId}`)}
                                                >
                                                    {truncateText(tc.testName || '', 25)}
                                                </Typography>
                                            </Tooltip>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={tc.status}
                                                size="small"
                                                color={getStatusChipColor(tc.status || '')}
                                            />
                                        </TableCell>
                                        {isEditing && (
                                            <TableCell align="center">
                                                <Tooltip title="Remove from suite">
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleRemoveTestCase(tc.testCaseId)}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Paper>

            {/* Add Test Cases Modal */}
            <AddTestCaseToSuiteModal
                open={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddTestCases}
                availableTestCases={availableTestCases}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Remove Test Case</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to remove this test case from the suite?
                        This action can be undone by canceling the edit.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                    <Button color="error" onClick={confirmDeleteTestCase}>Remove</Button>
                </DialogActions>
            </Dialog>
            <AddRecipientDrawer
                open={isRecipientsDrawerOpen}
                onClose={() => setIsRecipientsDrawerOpen(false)}
                recipients={suiteData?.recipients || []}
                onAddRecipients={handleOnAddRecipient}
                onDeleteRecipient={handleOnDeleteRecipient}
            />
        </Box>
    );
}
