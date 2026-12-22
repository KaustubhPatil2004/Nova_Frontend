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

    const [action, setAction] = useState<ActionsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [browserUrl, setBrowserUrl] = useState('');
    const [browserContext, setBrowserContext] = useState('');
    const [autoConnectBrowser] = useState(false);
    // Live browser/WebSocket connection state (reused from the Browser's onConnectionChange) — drives
    // the disconnected warning banner; clears automatically once the session reconnects.
    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');

    const contextFromUrl = searchParams.get('context');

    const [testCommands, setTestCommands] = useState<TestCommands[]>([]);
    const [locators, setLocators] = useState<Locators>({ "_id": "", "context": "", locators: [] });
    const [conditionActions, setConditionActions] = useState<ConditionAction[]>([]);
    const [comparisonOperators, setComparisonOperators] = useState<ComparisonOperator[]>([]);
    const [testApis, setTestApis] = useState<TestApiResponse[]>([]);
    const [stepToRun, setStepToRun] = useState<any>(null);
    const [testCaseParameters, setTestCaseParameters] = useState<any[]>([]);
    const [stepExecutionResult, setStepExecutionResult] = useState<StepExecutionResult | null>(null);
    const [files, setFiles] = useState<fileDetailsResponse[]>([]);
    const [newStepAction, setNewStepAction] = useState<actionSteps | undefined>(undefined);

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
    };

    const updateTestApiData = (updatedApis: TestApiResponse[]) => {
        setTestApis(updatedApis);
    };

    const fetchFiles = async () => {
        try {
            if (!actionId) return;
            const response = await getFileDetailsByActionId(actionId);
            if (response.status === 200 || response.status === 304) {
                setFiles(response.data || []);
            }
        } catch (err) {
            console.error('Error fetching files by action ID:', err);
        }
    };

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
                const context = actionData.context;
                setBrowserContext(context);

                // ✅ ADD THIS PARSING LOGIC RIGHT HERE:
                if (actionData?.steps && actionData.steps.length > 0) {
                    // Look for the first navigation command step
                    const navStep = actionData.steps.find((step: any) => step.actionId === 'NAV_001');

                    // Find if it has an explicit URL or value string defined
                    const mappedUrlParam = navStep?.parameters?.find((p: any) => p.name === 'url' || p.name === 'value');

                    if (mappedUrlParam?.value && mappedUrlParam.value.trim() !== '') {
                        console.log(`[ISE] Pre-mapping action environment context to: ${mappedUrlParam.value}`);
                        setBrowserUrl(mappedUrlParam.value);
                    }
                }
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

        async function getRequiredData() {
            await fetchAction();
            await fetchTestCommands();
            await fetchLocators();
            await fetchConditionDetails();
            await fetchTestApis();
            await fetchFiles();
        }

        getRequiredData();

    }, [actionId, contextFromUrl, browserContext]);

    const handleConnectionChange = (status: 'connecting' | 'connected' | 'disconnected') => {
        console.log('Browser connection status:', status);
        setConnectionStatus(status);
    };

    const runStep = async (step: any, testActionParameter: any) => {
        setStepToRun(step);
        setTestCaseParameters(testActionParameter);
    };

    const onStepExecuted = async (stepOrder: number, success: boolean, error?: string) => {
        setStepExecutionResult({ stepOrder, success, error });
    };

    const onFileDelete = async (fileId: string) => {
        try {
            const response = await deleteFile(fileId, actionId!);
            if (response.status === 200 || response.status === 304) {
                setFiles(prevFiles => prevFiles.filter(file => file.id !== fileId));
            } else {
                toast.error('Failed to delete file: ' + response.data.message);
            }
        } catch (err) {
            toast.error('Error deleting file. Please try again.');
            console.error('Error deleting file:', err);
        }
    };

    const addStep = async (step: actionSteps) => {
        setNewStepAction(step);
    };

    if (isLoading) {
        return (
            <Box sx={{ height: "98vh", display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
        <div style={{ height: "98vh", display: "flex", flexDirection: "column" }}>
            {/* Warning banner shown while the browser/WebSocket session is not connected. It disappears
                automatically once the Browser reports 'connected'. "Go To URL" is not blocked. */}
            {connectionStatus !== 'connected' && (
                <Alert severity="warning" sx={{ borderRadius: 0, py: 0.5, alignItems: 'center' }}>
                    Browser session is not connected. Please connect the browser before executing actions other than "Go To URL".
                </Alert>
            )}
            <div style={{ flex: 1, minHeight: 0 }}>
            <PanelGroup direction="horizontal">
                <Panel defaultSize={72} minSize={30}>
                    <PanelGroup direction="vertical">
                        {/* FIXED: Shifted resizable threshold defaults from 91/4 parameters to 74/26 to guarantee accordion view clearance layout sizes */}
                        <Panel defaultSize={74} minSize={40}>
                            <Editor
                                testCommands={testCommands}
                                locators={locators}
                                existingSteps={action?.steps || []}
                                actionId={actionId}
                                context={browserContext}
                                reloadLocators={fetchLocators}
                                reloadFiles={fetchFiles}
                                actionName={action?.actionName || `Test_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`}
                                actionParameters={action?.parameters || []}
                                conditionActions={conditionActions}
                                comparisonOperators={comparisonOperators}
                                testApis={testApis}
                                onApiUpdate={updateTestApiData}
                                runStep={runStep}
                                stepExecutionResult={stepExecutionResult}
                                newActionStep={newStepAction}
                                connectionStatus={connectionStatus}
                            />
                        </Panel>
                        <PanelResizeHandle style={{ height: "5px", background: "#e2e8f0", cursor: "row-resize", transition: 'background-color 0.2s' }} />
                        <Panel minSize={18} defaultSize={26}>
                            <Toolbox
                                locators={locators}
                                apis={testApis}
                                context={browserContext}
                                actionParameters={action?.parameters || []}
                                onApiUpdate={updateTestApiData}
                                files={files}
                                onFileDelete={onFileDelete}
                                actionId={actionId!}
                                // Add this callback here:
                                onLocatorDelete={fetchLocators}
                            />
                        </Panel>
                    </PanelGroup>
                </Panel>

                <PanelResizeHandle style={{ width: "4px", background: "#e0e0e0", cursor: "col-resize", transition: 'background-color 0.2s' }} />

                <Panel defaultSize={28} minSize={15}>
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
                        // ✅ FIXED: Safely merge the newly fetched database payload into the existing state structure
                        onLocatorsRefreshed={async () => {
                            console.log("[ISE Parent] Live sync signal received, safely pulling fresh database records...");
                            try {
                                if (browserContext) {
                                    const response = await getLocatorsByContext(browserContext);
                                    if (response.status === 200 || response.status === 304) {
                                        const incomingData = response.data.data;

                                        if (Array.isArray(incomingData)) {
                                            // If the API directly returns a list of items
                                            setLocators(prev => ({ ...prev, locators: incomingData }));
                                        } else if (incomingData && typeof incomingData === 'object') {
                                            // If it's a full document containing a .locators field
                                            setLocators(prev => ({
                                                ...prev,
                                                ...incomingData,
                                                locators: incomingData.locators || []
                                            }));
                                        }
                                    }
                                }
                            } catch (err) {
                                console.error('Error during live locator sync re-fetch:', err);
                            }
                        }}
                    />
                </Panel>
            </PanelGroup>
            </div>
        </div>
    );
}