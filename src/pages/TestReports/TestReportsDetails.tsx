import { getTestCaseById } from "@/api/testCase.api";
import { getExecutionHistoryByTestCaseId } from "@/api/testReport.api";
import DetailedReportPanel from "@/components/TestReport/DetailedReportPanel";
import ExecutionHistory from "@/components/TestReport/ExecutionHistory";
import { TestCaseData } from "@/types/testCase.types";
import { TestExecutionHistory } from "@/types/testReport.types";
import { Box } from "@mui/material";
import { useEffect, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

export default function TestReportsDetails() {
    const { testCaseId } = useParams<{ testCaseId: string }>();
    const [searchParams] = useSearchParams();
    const [testExecutionHistory, setTestExecutionHistory] = useState<TestExecutionHistory[]>([]);
    const [selectedHistoryId, setSelectedHistoryId] = useState<string>("");
    const [testCaseData, setTestCaseData] = useState<TestCaseData>({} as TestCaseData);
    const executionId = searchParams.get("executionId");

    useEffect(() => {
        // Fetch test execution history based on testCaseId
        const fetchTestExecutionHistory = async () => {
            if (testCaseId) {
                try {
                    const response = await getExecutionHistoryByTestCaseId(testCaseId);
                    if (response.status === 200 || response.status === 304) {
                        setTestExecutionHistory(response.data);
                        if (response.data.length > 0) {
                            if(executionId) {
                                const matchingExecution = response.data.find((execution) => execution.executionId === executionId);
                                if(matchingExecution) {
                                    setSelectedHistoryId(matchingExecution.id);
                                } else {
                                    setSelectedHistoryId(response.data[0].id);
                                }
                            } else {
                                setSelectedHistoryId(response.data[0].id);
                            }
                        }
                    } else {
                        toast.error("Failed to fetch test execution history. Please try again later.");
                        return;
                    }
                }
                catch (e) {
                    toast.error("Failed to fetch test execution history. Please try again later.");
                }
            }
            else {
                toast.error("Invalid Work Flow ID.");
                return;
            }
        };
        const fetchTestCaseDetails = async () => {
            const response = await getTestCaseById(testCaseId as string);
            if (response.status === 200 || response.status === 304) {
                setTestCaseData(response.data);
            } else {
                toast.error("Failed to fetch Work Flow details. Please try again later.");
            }
            console.log("Work Flow Data: ", response.data);
        };
        fetchTestExecutionHistory();
        fetchTestCaseDetails();
    }, [testCaseId]);

    return (
        <Box>
            {testExecutionHistory.length > 0 ? (
                <PanelGroup direction="horizontal">
                    <Panel
                        defaultSize={32}
                        minSize={30}
                        maxSize={50}
                    >
                        <ExecutionHistory 
                            testExecutionHistory={testExecutionHistory} 
                            setSelectedHistory={setSelectedHistoryId} 
                            selectedHistory={selectedHistoryId}
                        />
                    </Panel>
                    <PanelResizeHandle style={{
                        width: "4px",
                        background: "#e0e0e0",
                        cursor: "col-resize",
                        transition: 'background-color 0.2s'
                    }} />
                    <Panel
                        defaultSize={68}
                        minSize={30}
                    >
                        <DetailedReportPanel
                            headerDetails={testExecutionHistory.find(history => history.id === selectedHistoryId)}
                            testCaseData={testCaseData}
                        />
                    </Panel>
                </PanelGroup>
            ) : (
                <Box sx={{ p: 2 }}>No execution history available for this work flow.</Box>
            )}

        </Box>
    )
}
