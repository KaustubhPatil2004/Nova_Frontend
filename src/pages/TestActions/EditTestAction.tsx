import { getActionById, getAllPlaywrightCommands, getAllPlaywrightConditions } from "@/api/testAction.api";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import {
    Box,
    Alert,
    CircularProgress,
} from "@mui/material";
import { Browser } from "@/components/browser/browser";
import Editor from "@/components/TestAction/Editor";
import { ActionsData, actionSteps, ComparisonOperator, ConditionAction, Locators, StepExecutionResult, TestCommands } from "@/types/testAction.types";
import { getLocatorsByContext } from "@/api/locator.api";
import { TestApiResponse } from "@/types/testApi.types";
import { getTestApisByContext } from "@/api/testApi.api";
import { ApiResponse } from "@/utils/api-client";
import Toolbox from "@/components/TestAction/Toolbox";
import { deleteFile, getFileDetailsByActionId } from "@/api/files.api";
import { fileDetailsResponse } from "@/types/files.types";
import { toast } from "react-toastify";


export default function EditTestAction() {
    const { actionId } = useParams<{ actionId: string }>();
    const [searchParams] = useSearchParams();

    // State management
    const [action, setAction] = useState<ActionsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Browser configuration state
    const [browserUrl] = useState('');
    const [browserContext, setBrowserContext] = useState('');
    // const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
    const [autoConnectBrowser] = useState(false);

    // Get context from URL params if available
    const contextFromUrl = searchParams.get('context');

    // TestEditor related state
    const [testCommands, setTestCommands] = useState<TestCommands[]>([]);
    const [locators, setLocators] = useState<Locators>({ "_id": "", "context": "", locators: [] });
    const [conditionActions, setConditionActions] = useState<ConditionAction[]>([]);
    const [comparisonOperators, setComparisonOperators] = useState<ComparisonOperator[]>([]);
    const [testApis, setTestApis] = useState<TestApiResponse[]>([]);
    const [stepToRun, setStepToRun] = useState<any>(null);
    const [testCaseParameters, setTestCaseParameters] = useState<any[]>([]);
    const [stepExecutionResult, setStepExecutionResult] = useState<StepExecutionResult | null>(null);
    const [files, setFiles] = useState<fileDetailsResponse[]>([]);
    const [newStepAction,setNewStepAction] = useState<actionSteps|undefined>(undefined);

    const fetchLocators = async () => {
        try {
            if (browserContext) {
                const response = await getLocatorsByContext(browserContext);
                if (response.status === 200 || response.status === 304) {
                    setLocators(response.data.data || []);
                }
            }
        } catch (err) {
            console.error('Error fetching locators:', err);
        }
    }

    const updateTestApiData = (updatedApis: TestApiResponse[]) => {
        setTestApis(updatedApis);
    }

    useEffect(() => {
        async function fetchAction() {
            if (!actionId) {
                setError('Action ID is required');
                setIsLoading(false);
                return;
            }
            try {
                const response = await getActionById(actionId);
                if ((response.status !== 200) && (response.status !== 304)) {
                    setError('Failed to fetch action details');
                    return;
                }
                const actionData: ActionsData = response.data.data;
                setAction(actionData);
                // Set browser context from action or URL parameter
                const context = actionData.context;
                setBrowserContext(context);
            } catch (err) {
                console.error('Error fetching action:', err);
                setError('Failed to load action details');
            } finally {
                setIsLoading(false);
            }
        }

        async function fetchTestCommands() {
            try {
                const response = await getAllPlaywrightCommands();
                if (response.status === 200 || response.status === 304) {
                    setTestCommands(response.data);
                }
            } catch (err) {
                console.error('Error fetching test commands:', err);
            }
        }

        async function fetchConditionDetails() {
            try {
                const response = await getAllPlaywrightConditions();
                if (response.status === 200 || response.status === 304) {
                    setConditionActions(response.data.conditionActions);
                    setComparisonOperators(response.data.comparisonOperators);
                }
            } catch (err) {
                console.error('Error fetching condition details:', err);
            }
        }

        async function fetchTestApis() {
            try {
                if (!browserContext && !contextFromUrl) {
                    return;
                }
                const response: ApiResponse<TestApiResponse[]> = await getTestApisByContext(contextFromUrl || browserContext);
                if (response.status === 200 || response.status === 304) {
                    setTestApis(response.data || []);
                }
            } catch (err) {
                console.error('Error fetching test APIs:', err);
            }
        }

        async function fetchFilesByActionId() {
            try{
                if (!actionId) return;
                const response = await getFileDetailsByActionId(actionId);
                if(response.status ===200 || response.status ===304){
                    setFiles(response.data || []);
                }
            }catch(err){
                console.error('Error fetching files by action ID:', err);
            }
        }

        async function getRequiredData() {
            await fetchAction();
            await fetchTestCommands();
            await fetchLocators();
            await fetchConditionDetails();
            await fetchTestApis();
            await fetchFilesByActionId();
        }

        getRequiredData();

    }, [actionId, contextFromUrl, browserContext]);

    // Handle browser connection status changes
    const handleConnectionChange = (status: 'connecting' | 'connected' | 'disconnected') => {
        // setConnectionStatus(status);
        console.log('Browser connection status:', status);
    };

    const runStep = async (step: any, testActionParameter: any) => {
        console.log('Running step:', step);
        console.log('With action parameters:', testActionParameter);
        setStepToRun(step);
        setTestCaseParameters(testActionParameter);
    }

    const onStepExecuted = async (stepOrder: number, success: boolean, error?: string) => {
        console.log(`Step ${stepOrder} executed. Success: ${success}. Error: ${error || 'None'}`);
        setStepExecutionResult({ stepOrder, success, error });
    }

    const onFileDelete = async (fileId: string) => {
        try{
            const response = await deleteFile(fileId, actionId!);
            if(response.status ===200 || response.status ===304){
                setFiles(prevFiles => prevFiles.filter(file => file.id !== fileId));
            }else{
                toast.error('Failed to delete file: ' + response.data.message);
            }
        }catch(err){
            toast.error('Error deleting file. Please try again.');
            console.error('Error deleting file:', err);
        }
    }

    const addStep = async (step: actionSteps) => {
        setNewStepAction(step);
    }

    // Handle screenshot capture
    // const handleScreenshot = (imageData: string) => {
    //     console.log('Screenshot captured:', imageData.length, 'bytes');
    //     // Here you could save the screenshot or show it in the UI
    // };

    // Connect browser with current settings
    // const connectBrowser = () => {
    //     if (!browserUrl.trim()) {
    //         setError('Please enter a URL to connect');
    //         return;
    //     }
    //     setAutoConnectBrowser(true);
    //     setError(null);
    // };

    if (isLoading) {
        return (
            <Box sx={{
                height: "98vh",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error && !action) {
        return (
            <Box sx={{ height: "98vh", p: 3 }}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    return (
        <div style={{ height: "98vh" }}>
            <PanelGroup direction="horizontal">
                <Panel defaultSize={60} minSize={30}>
                    <PanelGroup direction="vertical">
                        <Panel defaultSize={91} minSize={20}>
                            <Editor
                                testCommands={testCommands}
                                locators={locators}
                                existingSteps={action?.steps || []}
                                actionId={actionId}
                                context={browserContext}
                                reloadLocators={fetchLocators}
                                actionName={action?.actionName || `Test_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`}
                                actionParameters={action?.parameters || []}
                                conditionActions={conditionActions}
                                comparisonOperators={comparisonOperators}
                                testApis={testApis}
                                runStep={runStep}
                                stepExecutionResult={stepExecutionResult}
                                newActionStep={newStepAction}
                            />
                        </Panel>
                        <PanelResizeHandle style={{
                            height: "4px",
                            background: "#e0e0e0",
                            cursor: "row-resize",
                            transition: 'background-color 0.2s'
                        }} />
                        <Panel minSize={9} defaultSize={4}>
                            <Toolbox 
                                locators={locators}
                                apis={testApis}
                                actionParameters={action?.parameters||[]}
                                onApiUpdate={updateTestApiData}
                                files={files}
                                onFileDelete={onFileDelete}
                                actionId={actionId!}
                            />
                        </Panel>
                    </PanelGroup>
                </Panel>

                <PanelResizeHandle style={{
                    width: "4px",
                    background: "#e0e0e0",
                    cursor: "col-resize",
                    transition: 'background-color 0.2s'
                }} />

                <Panel minSize={15}>
                    <Browser
                        url={browserUrl}
                        context={browserContext}
                        wsUrl={import.meta.env.VITE_WS_URL}
                        onConnectionChange={handleConnectionChange}
                        autoConnect={autoConnectBrowser}
                        stepToRun={stepToRun}
                        onStepExecuted={onStepExecuted}
                        actionId={actionId!}
                        testCaseParameters={testCaseParameters}
                        testCommands={testCommands}
                        onAddStep={addStep}
                    />
                </Panel>
            </PanelGroup>
        </div>
    );
}
