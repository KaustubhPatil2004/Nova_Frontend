import { getExecutionHistoryByTestCaseId } from "@/api/testReport.api";
import ExecutionHistory from "@/components/TestReport/ExecutionHistory";
import { Box } from "@mui/material";
import { useEffect, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

export default function TestReportsDetails() {
    const { testCaseId } = useParams<{ testCaseId: string }>();
    const [testExecutionHistory, setTestExecutionHistory] = useState<any[]>([]);

    useEffect(() => {
        // Fetch test execution history based on testCaseId
        const fetchTestExecutionHistory = async () => {
            if (testCaseId) {
                const response = await getExecutionHistoryByTestCaseId(testCaseId);
                if (response.status === 200 || response.status === 304) {
                    setTestExecutionHistory(response.data);
                } else {
                    toast.error("Failed to fetch test execution history. Please try again later.");
                    return;
                }
            }
            else{    
                toast.error("Invalid Test Case ID.");
                return;
            }
        };
        fetchTestExecutionHistory();
    }, [testCaseId]);

    return (
        <Box>
            <PanelGroup direction="horizontal">
                <Panel
                    defaultSize={32}
                    minSize={30}
                    maxSize={50}
                >
                    <ExecutionHistory testExecutionHistory={testExecutionHistory}/>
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
                > B
                </Panel>
            </PanelGroup>

        </Box>
    )
}
