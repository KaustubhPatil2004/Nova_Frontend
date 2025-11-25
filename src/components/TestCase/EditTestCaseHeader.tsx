import { executeTestCase } from "@/api/testCase.api";
import { Lock, PlayArrow, Save } from "@mui/icons-material";
import { Box, Button, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import { toast } from "react-toastify";

interface EditTestCaseHeaderProps {
    testCaseName: string;
    testCaseStatus: string;
    onSave: () => Promise<void>;
    testCaseId?: string;
}
const checkoutStatus = {
    "ACTIVE": {
        toolTipMessage: "Checkout Required to edit this test case",
    },
    "CHECKED_OUT": {
        toolTipMessage: "You have checked out this test case",
    },
}

export default function EditTestCaseHeader({ testCaseName, testCaseStatus, onSave, testCaseId }: EditTestCaseHeaderProps) {
    const isCheckingOut = false;
    const [isSaving,setIsSaving] = useState(false);

    const saveData = async () => {
        setIsSaving(true);
        await onSave();
        setIsSaving(false);
    }

    const runTestCase = async () => {
        // Placeholder for future run functionality
        const response = await executeTestCase(testCaseId!);
        if(response.status === 200 || response.status === 304){
            toast.success("Test Case execution started successfully."); 
        }
        else{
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
                <Button
                    variant="contained"
                    color="primary"
                    sx={{
                        m: 1,
                        textTransform: 'none',
                        backgroundColor: "#7C4DFF",        // Updated Checkout color
                        color: "#FFFFFF",
                        '&:hover': {
                            backgroundColor: "#6A3DEB"     // Softer, deeper hover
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
                    loading={isCheckingOut}
                    loadingPosition="start"
                >
                    Check Out
                </Button>

                <Button
                    variant="contained"
                    startIcon={<PlayArrow />}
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
                    onClick={runTestCase}
                >
                    Run
                </Button>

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