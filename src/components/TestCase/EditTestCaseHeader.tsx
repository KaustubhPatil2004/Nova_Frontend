import { executeTestCase } from "@/api/testCase.api";
import { ExpandMore, Lock, Save, PlayArrow, Edit } from "@mui/icons-material";
import { Box, Button, Menu, MenuItem, TextField, IconButton, Tooltip, Typography } from "@mui/material";
import { Fragment, useState, useEffect } from "react";
import { toast } from "react-toastify";
import PopupState, { bindTrigger, bindMenu } from 'material-ui-popup-state';

interface EditTestCaseHeaderProps {
    testCaseName: string;
    workflowId?: string;
    testCaseStatus: string;
    onSave: () => Promise<void>;
    testCaseId?: string;
    onWorkflowIdChange?: (id: string) => void;
    runHeadedTestCase: () => Promise<void>;
}

const checkoutStatus = {
    "ACTIVE": {
        toolTipMessage: "Checkout Required to edit this work flow",
    },
    "CHECKED_OUT": {
        toolTipMessage: "You have checked out this work flow",
    },
};

export default function EditTestCaseHeader({ testCaseName, workflowId, testCaseStatus, onSave, testCaseId, onWorkflowIdChange, runHeadedTestCase }: EditTestCaseHeaderProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [editingWfId, setEditingWfId] = useState(false);
    const [wfIdValue, setWfIdValue] = useState(workflowId || '');

    const saveData = async () => {
        setIsSaving(true);
        await onSave();
        setIsSaving(false);
    };

    const runTestCase = async () => {
        const response = await executeTestCase(testCaseId!);
        if (response.status === 200 || response.status === 304) {
            toast.success("Work Flow execution started successfully.");
        } else {
            toast.error("Failed to start Work Flow execution. Please try again later.");
        }
    };

    useEffect(() => {
        setWfIdValue(workflowId || '');
    }, [workflowId]);

    return (
        <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{ width: "100%", py: 0.5 }}
        >
            <Box display="flex" alignItems="center" gap={1.5}>
                <Tooltip title={checkoutStatus[testCaseStatus as keyof typeof checkoutStatus]?.toolTipMessage || ""} arrow>
                    <Lock sx={{ color: "#94a3b8", fontSize: "18px" }} />
                </Tooltip>

                {/* WF ID section */}
                <Box display="flex" alignItems="center" gap={0.5}>
                    <Typography sx={{ fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 600 }}>
                        WF ID:
                    </Typography>
                    {editingWfId ? (
                        <TextField
                            value={wfIdValue}
                            onChange={(e) => setWfIdValue(e.target.value)}
                            onBlur={() => { setEditingWfId(false); onWorkflowIdChange?.(wfIdValue); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') { setEditingWfId(false); onWorkflowIdChange?.(wfIdValue); } }}
                            size="small"
                            autoFocus
                            sx={{ width: '100px', '& input': { fontSize: '0.8rem', py: '2px' } }}
                        />
                    ) : (
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', minWidth: '40px' }}>
                            {wfIdValue || '—'}
                        </Typography>
                    )}
                    <IconButton size="small" onClick={() => setEditingWfId(true)} sx={{ p: '2px' }}>
                        <Edit sx={{ fontSize: '0.85rem', color: '#18191b' }} />
                    </IconButton>
                </Box>

                <Typography sx={{ color: '#101011' }}>|</Typography>

                {/* Workflow Name */}
                <Typography component="h2" sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>
                    {testCaseName}
                </Typography>
            </Box>

            {/* Work Flow checkout and run buttons toolbar array splits */}
            <Box
                display="flex"
                alignItems="center"
                gap={1.25}
                flexDirection="row"
                sx={{ overflowX: "hidden" }}
                pr={1}
            >
                <PopupState variant="popover" popupId="demo-popup-menu">
                    {(popupState) => (
                        <Fragment>
                            <Button
                                variant="contained"
                                startIcon={<PlayArrow sx={{ fontSize: '1.1rem !important' }} />}
                                endIcon={<ExpandMore sx={{ fontSize: '1rem !important', ml: -0.25 }} />}
                                sx={{
                                    textTransform: 'none',
                                    backgroundColor: "#2563eb",
                                    color: "#FFFFFF",
                                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
                                    fontWeight: 600,
                                    fontSize: '0.825rem',
                                    height: "32px",
                                    px: 2,
                                    boxShadow: 'none',
                                    borderRadius: '6px',
                                    '&:hover': {
                                        backgroundColor: "#1d4ed8",
                                        boxShadow: 'none'
                                    },
                                    '&:focus': { outline: 'none' }
                                }}
                                {...bindTrigger(popupState)}
                            >
                                Run
                            </Button>
                            <Menu
                                {...bindMenu(popupState)}
                                slotProps={{
                                    paper: {
                                        sx: {
                                            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '6px',
                                            mt: 0.5
                                        }
                                    }
                                }}
                            >
                                <MenuItem onClick={() => { popupState.close(); runTestCase() }} sx={{ fontSize: '0.825rem', fontWeight: 500, fontFamily: 'monospace', px: 2, py: 0.75 }}>Headless</MenuItem>
                                <MenuItem onClick={() => { popupState.close(); runHeadedTestCase() }} sx={{ fontSize: '0.825rem', fontWeight: 500, fontFamily: 'monospace', px: 2, py: 0.75 }}>Headed</MenuItem>
                            </Menu>
                        </Fragment>
                    )}
                </PopupState>

                <Button
                    variant="outlined"
                    startIcon={<Save sx={{ fontSize: '1rem !important' }} />}
                    loading={isSaving}
                    loadingPosition="start"
                    sx={{
                        textTransform: 'none',
                        color: "#475569",
                        borderColor: "#cbd5e1",
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
                        fontWeight: 600,
                        fontSize: '0.825rem',
                        height: "32px",
                        px: 2,
                        borderRadius: '6px',
                        '&:hover': {
                            borderColor: "#94a3b8",
                            backgroundColor: "#f8fafc"
                        },
                        '&:focus': { outline: 'none' }
                    }}
                    onClick={saveData}
                >
                    Save
                </Button>
            </Box>
        </Box>
    );
}