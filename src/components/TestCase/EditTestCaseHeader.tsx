import { executeTestCase } from "@/api/testCase.api";
import { ExpandMore, Lock, Save } from "@mui/icons-material";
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
}

export default function EditTestCaseHeader({ testCaseName, testCaseStatus, onSave, testCaseId, runHeadedTestCase }: EditTestCaseHeaderProps) {
    // const isCheckingOut = false;
    const [isSaving, setIsSaving] = useState(false);
    // const [headless, setHeadless] = useState(false);

    const saveData = async () => {
        setIsSaving(true);
        await onSave();
        setIsSaving(false);
    }

    const runTestCase = async () => {
        // Placeholder for future run functionality
        const response = await executeTestCase(testCaseId!);
        if (response.status === 200 || response.status === 304) {
            toast.success("Test Case execution started successfully.");
        }
        else {
            toast.error("Failed to start Test Case execution. Please try again later.");
        }
    }

    return (
        <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{ width: "100%" }}
        >
            {/* Test case name and lock icon section */}
            <Box
                display="flex"
                alignItems="center"
                gap={1}
                flexDirection="row"
                sx={{ overflowX: "hidden" }}
            >
                <Tooltip title={checkoutStatus[testCaseStatus as keyof typeof checkoutStatus]?.toolTipMessage || ""}>
                    <Lock sx={{
                        color: "grey",
                        ml: 1,
                        fontSize: "20px",
                        fontFamily: 'Segoe UI',
                        mb: 0.5,
                    }}
                    />
                </Tooltip>
                <Typography
                    component="h2"
                    gutterBottom
                    sx={{
                        p: 1,
                        fontFamily: 'Segoe UI',
                        fontWeight: " 500",
                        fontSize: '17px',
                        fontStyle: "normal"
                    }}
                >
                    {testCaseName}
                </Typography>
            </Box>
            {/* Test case checkout and run button */}
            <Box
                display="flex"
                alignItems="center"
                gap={1}
                flexDirection="row"
                sx={{ overflowX: "hidden" }}
                pr={1}
            >

                <PopupState variant="popover" popupId="demo-popup-menu">
                    {(popupState) => (
                        <Fragment>
                            <Button variant="contained"
                                // startIcon={<PlayArrow />}
                                endIcon={<ExpandMore />}
                                sx={{
                                    textTransform: 'none',
                                    backgroundColor: "#297AFF",        // Improved Run color
                                    color: "#FFFFFF",
                                    '&:hover': {
                                        backgroundColor: "#1F5EEA"     // Stronger action hover
                                    },
                                    '&:focus': {
                                        outline: 'none'
                                    },
                                    '&.Mui-focusVisible': {
                                        outline: 'none',
                                        boxShadow: 'none'
                                    },
                                    fontFamily: 'Segoe UI',
                                    fontWeight: 500,
                                    fontSize: '14px',
                                    pt: 0.5,
                                    pb: 0.5,
                                }}
                                {...bindTrigger(popupState)}>
                                Run
                            </Button>
                            <Menu {...bindMenu(popupState)}>
                                <MenuItem onClick={() => { popupState.close(); runTestCase() }}>Headless</MenuItem>
                                <MenuItem onClick={() => { popupState.close(); runHeadedTestCase() }}>Headed</MenuItem>
                            </Menu>
                        </Fragment>
                    )}
                </PopupState>

                <Button
                    variant="outlined"
                    startIcon={<Save />}
                    loading={isSaving}
                    loadingPosition="start"
                    sx={{
                        '&:focus': {
                            outline: 'none'
                        },
                        '&.Mui-focusVisible': {
                            outline: 'none',
                            boxShadow: 'none'
                        },
                        fontFamily: 'Segoe UI',
                        fontWeight: 500,
                        fontSize: '14px',
                        pt: 0.5,
                        pb: 0.5,
                    }}
                    onClick={saveData}
                >
                    Save
                </Button>

            </Box>
        </Box>
    );
}