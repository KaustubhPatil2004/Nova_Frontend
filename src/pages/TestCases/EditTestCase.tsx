import { getTestCaseById, updateTestCase } from "@/api/testCase.api";
import { Browser } from "@/components/browser/browser";
import EditTestCaseHeader from "@/components/TestCase/EditTestCaseHeader";
import TestCaseEditor from "@/components/TestCase/TestCaseEditor";
import { ActionParameters } from "@/types/testAction.types";
import { StepItemType, testAction, TestCaseData, UpdatedTestCaseData } from "@/types/testCase.types";
import { Box, Divider, Paper } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

export default function EditTestCase() {
    const { testCaseId } = useParams<{ testCaseId: string }>();
    const [testCaseData, setTestCaseData] = useState<TestCaseData>({} as TestCaseData);
    const stepData = useRef<testAction[]>([]);
    const [startTestCaseExection, setStartTestCaseExecution] = useState<boolean>(false);
    const [executionStatusId, setExecutionStatusId] = useState<string | undefined>(undefined);
    const [actionExecutionStatus, setActionExecutionStatus] = useState<'RUNNING' | 'SUCCESS' | 'FAILED' | 'NOT_STARTED'>('NOT_STARTED');
    const [executeActionDetails, setExecuteActionDetails] = useState<{ actionId: string; parameters: ActionParameters[] } | undefined>(undefined);
    const [executionVersion, setExecutionVersion] = useState<number>(0);

    const handleStepDataUpdate = (updatedSteps: StepItemType[]) => {
        const extrcatedData = updatedSteps.map(step => ({
            actionId: step.id.split('_')[1],
            parameters: step.parameters
        }));
        stepData.current = extrcatedData;
    }

    const handleSaveEditedTestCase = async () => {
        const updatedTestCaseData: UpdatedTestCaseData = {
            testName: testCaseData.testName,
            workflowId: testCaseData.workflowId,
            actions: stepData.current,
        };
        const response = await updateTestCase(testCaseId!, updatedTestCaseData);
        if (response.status === 200 || response.status === 304) {
            toast.success("Work Flow updated successfully.");
        } else {
            toast.error("Failed to update Work Flow. Please try again later.");
        }
    }

    useEffect(() => {
        async function fetchTestCaseData() {
            if (testCaseId) {
                const response = await getTestCaseById(testCaseId);
                if (response.status === 200 || response.status === 304) {
                    setTestCaseData(response.data);
                }
                else {
                    toast.error("Failed to fetch work flow data. Please try again later.");
                }
            } else {
                toast.error("Invalid Work Flow ID.");
            }
        }
        fetchTestCaseData();
    }, [testCaseId]);

    const runHeadedTestCase = async () => {
        console.log("Running headed work flow...");
        setExecuteActionDetails(undefined);
        setActionExecutionStatus('NOT_STARTED');
        setStartTestCaseExecution(true);
        setExecutionVersion(prev => prev + 1);
    }

    const handleOnActionExecuted = (actionId: string, success: boolean, error?: string) => {
        console.log("Action execution completed: ", actionId, success, error);
        if (success) {
            console.log(`Action ${actionId} executed successfully.`);
            setExecutionStatusId(actionId);
            setActionExecutionStatus('SUCCESS');
        } else {
            console.error(`Action ${actionId} failed to execute. Error: ${error}`);
            toast.error(`Action execution failed: ${error}`);
            setExecutionStatusId(actionId);
            setActionExecutionStatus('FAILED');
        }
        console.log("Action executed: ", actionId, success, error);
        executeActionDetails && setExecuteActionDetails(undefined);
    }

    const handleOnActionExecutionStarted = (actionId: string) => {
        console.log(`Action ${actionId} execution started.`);
        setExecutionStatusId(actionId);
        setActionExecutionStatus('RUNNING');
    }

    const handleExecuteAction = (action: string, testCaseParameters: ActionParameters[]) => {
        console.log(`Executing action: ${action}`);
        console.log("Current executeActionDetails: ", executeActionDetails);
        console.log("Current Action Parameters: ", testCaseParameters);
        setExecuteActionDetails({ actionId: action, parameters: testCaseParameters });
        setStartTestCaseExecution(true);
        setExecutionVersion(prev => prev + 1);
        setExecutionStatusId(action);
        setActionExecutionStatus('RUNNING');
    }

    return (
        <Paper sx={{ p: 1 }} elevation={3}>
            <Box display={"flex"} alignItems={"start"} gap={1} flexDirection={"column"} >
                <EditTestCaseHeader testCaseName={testCaseData.testName} workflowId={testCaseData.workflowId} testCaseStatus={testCaseData.status} onSave={handleSaveEditedTestCase} testCaseId={testCaseId} onWorkflowIdChange={(id) => setTestCaseData(prev => ({ ...prev, workflowId: id }))} runHeadedTestCase={runHeadedTestCase} />
                <Divider sx={{ width: "100%", border: "1px solid #cac6c6be" }} />
                <PanelGroup direction="horizontal" style={{ minHeight: '85vh' }}>
                    <Panel defaultSize={80} minSize={20}>
                        <TestCaseEditor testActions={testCaseData.actions} onStepDataUpdate={handleStepDataUpdate} executionStatusId={executionStatusId} actionExecutionStatus={actionExecutionStatus} handleExecuteAction={handleExecuteAction} />
                    </Panel>
                    <PanelResizeHandle style={{
                        width: "4px",
                        background: "#e0e0e0",
                        cursor: "col-resize",
                        transition: 'background-color 0.2s'
                    }} />
                    <Panel defaultSize={20} minSize={10}>
                        <Browser
                            testCaseId={testCaseId!}
                            wsUrl={import.meta.env.VITE_WS_URL}
                            executeTestCase={startTestCaseExection}
                            onBrowserClose={() => {setStartTestCaseExecution(false); setExecuteActionDetails(undefined);}}
                            onActionExecuted={handleOnActionExecuted}
                            onActionExecutionStarted={handleOnActionExecutionStarted}
                            executeActionDetails={executeActionDetails}
                            executionVersion={executionVersion}
                        />
                    </Panel>
                </PanelGroup>
            </Box>
        </Paper>
    )
}
