import { SuiteExecutionHistoryType } from "@/types/testSuite.types";
import { Box, Divider, Drawer, LinearProgress, linearProgressClasses, styled, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

interface SideDrawerProps {
    suiteExecutionData: SuiteExecutionHistoryType;
    isOpen: boolean;
    toggleDrawer: () => void;
    buildUrl: string;
}
export default function SideDrawer({ suiteExecutionData, isOpen, toggleDrawer, buildUrl }: SideDrawerProps) {
    const navigate = useNavigate();
    const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
        height: 10,
        borderRadius: 5,
        [`&.${linearProgressClasses.colorPrimary}`]: {
            backgroundColor: theme.palette.grey[200],
            ...theme.applyStyles('dark', {
                backgroundColor: theme.palette.grey[800],
            }),
        },
        [`& .${linearProgressClasses.bar}`]: {
            borderRadius: 5,
            backgroundColor: '#20c256',
            ...theme.applyStyles('dark', {
                backgroundColor: '#20c256',
            }),
        },
    }));
    return (
        <Drawer
            anchor={'right'}
            open={isOpen}
            onClose={() => toggleDrawer()}
            sx={{
                '& .MuiDrawer-paper': {
                    elevation: 3,
                    borderRadius: '8px 0 0 8px',
                },
            }}
        >
            <Box sx={{ width: 500, padding: 2 }}>
                {suiteExecutionData ? (
                    <Box>
                        <Typography variant="h5" gutterBottom>
                            Execution Details
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Run ID:</strong></Typography><Typography fontSize={14}>{suiteExecutionData.runId}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Suite Name:</strong></Typography><Typography fontSize={14}>{suiteExecutionData.suiteName}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Status:</strong></Typography><Typography fontSize={14}>{suiteExecutionData.status}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Executed At:</strong></Typography><Typography fontSize={14}>{new Date(suiteExecutionData.updatedAt).toLocaleString()}</Typography>
                        </Box>
                        {suiteExecutionData.buildId && (
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                                <Typography fontSize={14}><strong>Build URL:</strong></Typography><Typography fontSize={14} sx={{
                                    color: "blue",
                                    textDecoration: "underline",
                                    cursor: "pointer"
                                }} onClick={() => {
                                    window.open(`${buildUrl}${suiteExecutionData.buildId}`, "_blank");
                                }}>{`${suiteExecutionData.buildId}`}</Typography>
                            </Box>
                        )}

                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6">Summary:</Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Total Test Cases:</strong></Typography><Typography fontSize={14}>{suiteExecutionData.totalTestCases || '-'}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Passed:</strong></Typography><Typography fontSize={14}>{suiteExecutionData.passedCount || '-'}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                            <Typography fontSize={14}><strong>Failed:</strong></Typography><Typography fontSize={14}>{suiteExecutionData.failedCount || '-'}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, flexWrap: "nowrap", alignItems: "flex-end" }}>
                            <BorderLinearProgress
                                variant="determinate"
                                value={
                                    suiteExecutionData.totalTestCases ?
                                        (suiteExecutionData.passedCount / suiteExecutionData.totalTestCases) * 100
                                        : 0
                                }
                                sx={{
                                    mt: 2,
                                    width: '70%',
                                    height: 20,
                                }}
                            />
                            <Typography fontSize={14}>
                                {suiteExecutionData.totalTestCases ? `${Math.round((suiteExecutionData.passedCount / suiteExecutionData.totalTestCases) * 100)}%` : '0%'}
                            </Typography>
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="h6">Test Case Results:</Typography>
                        {suiteExecutionData.testCaseResults && suiteExecutionData.testCaseResults.length > 0 ? (
                            suiteExecutionData.testCaseResults.map((testCaseResult, index) => (
                                <Box key={index} sx={{ mb: 1 }} display={"flex"}>
                                    {index + 1}.&nbsp;
                                    <Typography
                                        sx={{
                                            "&:hover": {
                                                textDecoration: "underline",
                                                cursor: "pointer"
                                            }
                                        }}
                                        onClick={() => {
                                            navigate(`/test-reports/${testCaseResult.testCaseId}?executionId=${testCaseResult.executionId}`);
                                        }}
                                        color={testCaseResult.status === "PASSED" ? "#11AA23" : testCaseResult.status === "FAILED" ? "red" : "text.primary"}
                                    >
                                        {testCaseResult.testName}
                                    </Typography>
                                </Box>
                            ))
                        ) : (
                            <Typography fontSize={14}>No test case results available.</Typography>
                        )}
                    </Box>
                ) : (
                    <p>No execution data available.</p>
                )}
            </Box>
        </Drawer>
    )
}
