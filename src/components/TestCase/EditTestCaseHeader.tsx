import { executeTestCase } from "@/api/testCase.api";
import { ExpandMore, Lock, Save, PlayArrow } from "@mui/icons-material";
import { Box, Button, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import { Fragment, useState } from "react";
import { toast } from "react-toastify";
import PopupState, { bindTrigger, bindMenu } from 'material-ui-popup-state';

interface EditTestCaseHeaderProps {
    testCaseName: string;
    testCaseStatus: string;
    onSave: () => Promise<void>;
    testCaseId?: string;
    runHeadedTestCase: () => Promise<void>;
}

const checkoutStatus = {
    "ACTIVE": {
        toolTipMessage: "Checkout Required to edit this test case",
    },
    "CHECKED_OUT": {
        toolTipMessage: "You have checked out this test case",
    },
};

export default function EditTestCaseHeader({ testCaseName, testCaseStatus, onSave, testCaseId, runHeadedTestCase }: EditTestCaseHeaderProps) {
    const [isSaving, setIsSaving] = useState(false);

    const saveData = async () => {
        setIsSaving(true);
        await onSave();
        setIsSaving(false);
    };

    const runTestCase = async () => {
        const response = await executeTestCase(testCaseId!);
        if (response.status === 200 || response.status === 304) {
            toast.success("Test Case execution started successfully.");
        } else {
            toast.error("Failed to start Test Case execution. Please try again later.");
        }
    };

    return (
        <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{ width: "100%", py: 0.5 }}
        >
            {/* Test case name and lock icon section */}
            <Box
                display="flex"
                alignItems="center"
                gap={1}
                flexDirection="row"
                sx={{ overflowX: "hidden" }}
            >
                <Tooltip title={checkoutStatus[testCaseStatus as keyof typeof checkoutStatus]?.toolTipMessage || ""} arrow>
                    <Lock sx={{
                        color: "#94a3b8",
                        ml: 0.5,
                        fontSize: "18px",
                    }}
                    />
                </Tooltip>
                
                {/* FIXED: Formatted rigid layout margins and text sizes to support premium borderless typography looks */}
                <Typography
                    component="h2"
                    sx={{
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        fontWeight: 700,
                        fontSize: '1.05rem',
                        color: '#0f172a',
                        letterSpacing: '-0.3px',
                        px: 1,
                        py: 0.5,
                        borderRadius: '6px',
                        transition: 'background-color 0.15s ease',
                        '&:hover': {
                            backgroundColor: '#f1f5f9'
                        }
                    }}
                >
                    {testCaseName}
                </Typography>
            </Box>

            {/* Test case checkout and run buttons toolbar array splits */}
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