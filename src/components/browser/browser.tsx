import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
    Paper,
    Typography,
    Box,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    Chip,
    IconButton,
    Tooltip,
    Alert,
    CircularProgress,
    Stack,
    InputAdornment
} from '@mui/material';
import {
    Refresh as RefreshIcon,
    Screenshot as ScreenshotIcon,
    ArrowBack as BackIcon,
    PowerSettingsNew as PowerSettingsNewIcon,
    Close,
    Language as GlobeIcon
} from '@mui/icons-material';
import { getIseStatus } from '@/api/ise.api';
import { AddActionStepModal } from './AddActionStepModal';
import { ActionParameters, actionSteps, BrowserStepData, LocatorData, TestCommands } from '@/types/testAction.types';
import { addLocator } from '@/api/locator.api';
import { toast } from 'react-toastify';
import { OutputVariables } from '@/types/testCase.types';

interface BrowserProps {
    url?: string;
    context?: string;
    wsUrl?: string;
    onConnectionChange?: (status: 'connecting' | 'connected' | 'disconnected') => void;
    onScreenshot?: (imageData: string) => void;
    autoConnect?: boolean;
    stepToRun?: any;
    onStepExecuted?: (stepOrder: number, success: boolean, error?: string) => void;
    actionId?: string;
    testCaseParameters?: any[];
    testCommands?: TestCommands[];
    onAddStep?: (stepData: actionSteps) => void;
    testCaseId?: string;
    executeTestCase?: boolean;
    onBrowserClose?: () => void;
    onActionExecuted?: (actionId: string, success: boolean, error?: string) => void;
    onActionExecutionStarted?: (actionId: string) => void;
    executeActionDetails?: { actionId: string; parameters: ActionParameters[] } | undefined;
    executionVersion?: number;
    // ✅ Prop callback pass-through hook added to force refresh parent sidebar state arrays dynamically
    onLocatorsRefreshed?: (locators: any[]) => void;
}

interface WebSocketMessage {
    type: string;
    [key: string]: any;
}

interface CanvasCoordinates {
    x: number;
    y: number;
}

export function Browser({
    url = '',
    context = '',
    wsUrl = 'ws://localhost:3000',
    onConnectionChange,
    autoConnect = false,
    stepToRun,
    onStepExecuted,
    actionId,
    testCaseParameters,
    testCommands,
    onAddStep,
    testCaseId,
    executeTestCase,
    onBrowserClose,
    onActionExecuted,
    onActionExecutionStarted,
    executeActionDetails,
    executionVersion,
    onLocatorsRefreshed
}: BrowserProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    // Tracks which stepToRun we've already auto-connected for, so the transient 'disconnected'
    // state that connectWebSocket() itself passes through mid-flow (via disconnectWebSocket())
    // doesn't retrigger another connection attempt for the same step.
    const navAutoConnectRef = useRef<any>(null);
    const defaultCanvasWidth = 1280;
    const defaultCanvasHeight = 720;

    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
    const [currentUrl, setCurrentUrl] = useState(url);
    useEffect(() => {
        if (url && connectionStatus === 'disconnected') {
            setCurrentUrl(url);
        }
    }, [url]);
    const [currentContext] = useState(context);
    const [canvasWidth, setCanvasWidth] = useState(1280);
    const [canvasHeight, setCanvasHeight] = useState(800);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [newPages, setNewPages] = useState<string[]>([]);
    const [activePageId, setActivePageId] = useState<string>('');
    const [showAddLocatorModal, setShowAddLocatorModal] = useState<boolean>(false);
    const [locatorData, setLocatorData] = useState<LocatorData>({} as LocatorData);
    const [isSavedLocator, setIsSavedLocator] = useState<boolean>(false);
    const [addActionModalErrorMessage, setAddActionModalErrorMessage] = useState<string>('');
    const [isDuplicateLocatorName, setIsDuplicateLocatorName] = useState<boolean>(false);
    const [isSavingLocator, setIsSavingLocator] = useState<boolean>(false);

    const frameCountRef = useRef(0);
    const lastFrameTimeRef = useRef(Date.now());
    const executeActionIdRef = useRef<{ actionId: string, parameters: ActionParameters[] } | undefined>(undefined);
    const actionOutputVariblesRef = useRef<OutputVariables[]>([]);

    const updateFPS = useCallback(() => {
        frameCountRef.current++;
        const now = Date.now();
        const elapsed = now - lastFrameTimeRef.current;
        if (elapsed >= 1000) {
            frameCountRef.current = 0;
            lastFrameTimeRef.current = now;
        }
    }, []);

    const lastMouseMoveRef = useRef(0);
    const mouseMoveThrottleRef = useRef(4);
    const pendingMouseMoveRef = useRef<CanvasCoordinates | null>(null);

    const presetSizes = [
        { label: 'Desktop (1366x768)', width: 1366, height: 768 },
        { label: 'Laptop (1280x720)', width: 1280, height: 720 },
        { label: 'Tablet (1024x768)', width: 1024, height: 768 },
        { label: 'Mobile (390x844)', width: 390, height: 844 },
        { label: 'Small Desktop (1200x800)', width: 1200, height: 800 }
    ];

    useEffect(() => {
        if (executeTestCase) {
            connectWebSocket();
        } else {
            disconnectWebSocket();
        }
    }, [executeTestCase]);

    useEffect(() => {
        if (executeActionDetails) {
            const updatedParameters = executeActionDetails.parameters.map(param => {
                if (param.value?.includes("->")) {
                    const actionName = param.value.split("->")[0];
                    const varibaleName = param.value.split("->")[1];
                    const outputVar = actionOutputVariblesRef.current.find(v => v.variableName === varibaleName && v.actionName === actionName);
                    if (outputVar) {
                        return { ...param, value: outputVar.value };
                    }
                }
                return param;
            });
            sendMessage({
                type: 'runAction',
                testCaseId: testCaseId,
                actionId: executeActionDetails.actionId,
                testCaseParameters: updatedParameters
            });
        } else if (executeTestCase) {
            sendMessage({ type: 'executeTestCase', testCaseId: testCaseId });
        }
    }, [executionVersion]);

    useEffect(() => {
        executeActionIdRef.current = executeActionDetails;
    }, [executeActionDetails]);

    useEffect(() => {
        if (!stepToRun) return;
        if (connectionStatus === 'connected') {
            if (navAutoConnectRef.current === stepToRun) {
                // This exact step already ran as part of establishing the connection — the
                // initial WS connect navigates to this same URL server-side (see
                // playwright.service.ts's createBrowserSession). Re-sending 'runStep' here would
                // navigate a second time, redundantly, and leave the step looking "still running"
                // until that second full page load finishes. Report it done directly instead.
                onStepExecuted?.(stepToRun.stepOrder, true);
                return;
            }
            sendMessage({
                type: 'runStep',
                step: stepToRun,
                actionId: actionId,
                context: currentContext,
                testCaseParameters: testCaseParameters
            });
        } else if (stepToRun.actionId === 'NAV_001' && navAutoConnectRef.current !== stepToRun) {
            // "Go to URL" is the step that establishes the browser session in the first place —
            // don't require an already-live connection for it. Connect using this step's own
            // target URL; once connectionStatus flips to 'connected', this effect re-runs
            // (stepToRun is unchanged) and the branch above reports it done (see above) instead
            // of re-running it.
            // Guarded by navAutoConnectRef so the transient 'disconnected' state connectWebSocket()
            // itself passes through mid-connect doesn't retrigger this and spawn a new connection
            // attempt on top of the one already in flight.
            const targetUrl = stepToRun.parameters?.find((p: any) => p.name === 'url' || p.name === 'value')?.value;
            if (targetUrl) {
                navAutoConnectRef.current = stepToRun;
                setCurrentUrl(targetUrl);
                connectWebSocket(targetUrl);
            }
        }
    }, [stepToRun, connectionStatus]);

    useEffect(() => {
        if (autoConnect && currentUrl && currentContext) {
            connectWebSocket();
        }
        return () => { disconnectWebSocket(); };
    }, [autoConnect, currentUrl, currentContext]);

    const updateConnectionStatus = useCallback((status: 'connecting' | 'connected' | 'disconnected') => {
        setConnectionStatus(status);
        onConnectionChange?.(status);
    }, [onConnectionChange]);

    const connectWebSocket = useCallback(async (urlOverride?: string) => {
        const targetUrl = urlOverride || currentUrl;
        if ((!targetUrl || !currentContext) && !testCaseId) {
            setError('URL and Context are required');
            return;
        }

        try {
            setIsLoading(true);
            setError(null);
            updateConnectionStatus('connecting');

            const response = await getIseStatus();
            if (response.status !== 200 && response.status !== 304) {
                throw new Error('Server not available');
            }

            disconnectWebSocket();
            resizeCanvas(canvasWidth, canvasHeight);
            const token = document.cookie.split(";").find(c => c.split("=")[0].includes("Authorization"))?.split("=")[1];

            const params = new URLSearchParams({
                url: targetUrl,
                width: canvasWidth.toString(),
                height: canvasHeight.toString(),
                context: currentContext,
                actionId: actionId || "",
                token: token || ""
            });

            const wsConnection = new WebSocket(`${wsUrl}?${params.toString()}`);
            wsRef.current = wsConnection;

            wsConnection.onopen = () => {
                // The WS handshake completing here is a transport-level event only — the server's
                // handleConnection is still awaiting createUserSession() (browser launch + page
                // navigation) at this point and hasn't registered this client in clientSessions yet.
                // Sending anything now (canvasResize, runStep, ...) risks landing before that
                // registration and being silently dropped ("No session found for client"). The real
                // "ready" signal is the server's 'sessionCreated' message — connectionStatus flips to
                // 'connected' there instead, once it actually arrives.
            };

            wsConnection.onclose = () => {
                updateConnectionStatus('disconnected');
                setIsLoading(false);
                frameCountRef.current = 0;
                onBrowserClose && onBrowserClose();
            };

            wsConnection.onerror = (error) => {
                setError('Connection failed');
                updateConnectionStatus('disconnected');
                setIsLoading(false);
                console.error('WebSocket error:', error);
            };

            wsConnection.onmessage = handleWebSocketMessage;
            handlePresetResize({ width: presetSizes[0].width, height: presetSizes[0].height });

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Connection failed');
            updateConnectionStatus('disconnected');
            setIsLoading(false);
        }
    }, [currentUrl, currentContext, canvasWidth, canvasHeight, wsUrl, updateConnectionStatus]);

    const disconnectWebSocket = useCallback(() => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
            setActivePageId("");
            setNewPages([]);
        }
        updateConnectionStatus('disconnected');
        resizeCanvas(defaultCanvasWidth, defaultCanvasHeight);
    }, [updateConnectionStatus]);

    const handleWebSocketMessage = useCallback((event: MessageEvent) => {
        if (typeof event.data === 'string') {
            try {
                const message: WebSocketMessage = JSON.parse(event.data);
                switch (message.type) {
                    case 'fileUploadRequest': {
                        const fileInput = document.createElement('input');
                        fileInput.type = 'file';
                        fileInput.style.display = 'none';
                        document.body.appendChild(fileInput);

                        fileInput.onchange = (e: Event) => {
                            const input = e.target as HTMLInputElement;
                            const file = input.files?.[0];
                            if (file && wsRef.current) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                    wsRef.current?.send(JSON.stringify({
                                        event: 'browserEvent',
                                        data: {
                                            type: 'fileUpload',
                                            fileName: file.name,
                                            fileData: (reader.result as string).split(',')[1]
                                        }
                                    }));
                                };
                                reader.readAsDataURL(file);
                            }
                            document.body.removeChild(fileInput);
                        };
                        fileInput.click();
                        break;
                    }
                    case 'fileUploadSuccess': break;
                    case 'fileUploadError':
                        setError('File upload error: ' + message.message);
                        break;
                    case 'screenshotSaved': break;
                    case 'screenshotError': break;
                    case 'sessionClosed':
                        wsRef.current?.close();
                        break;
                    case 'activePageNotFound': break;
                    case 'activeSessionNotFound':
                        wsRef.current?.close();
                        break;
                    case 'locatorSaved': break;
                    case 'locatorNotSaved': break;
                    case 'stepExecuted':
                    case 'stepExecutionResult':
                        if (onStepExecuted) onStepExecuted(message.stepOrder, message.success, message.error);
                        break;
                    case 'sessionCreated':
                        // This is the real "ready" signal — the server has finished createUserSession()
                        // (browser launch + initial page navigation) and registered this client, so it's
                        // now safe to send runStep/canvasResize/etc. without them being dropped.
                        updateConnectionStatus('connected');
                        setIsLoading(false);
                        if (testCaseId) {
                            if (executeActionIdRef.current) {
                                const updatedParameters = executeActionIdRef.current.parameters.map(param => {
                                    if (param.type === 'OUTPUT_VARIABLE') {
                                        const outputVar = actionOutputVariblesRef.current.find(v => v.variableName === param.value);
                                        if (outputVar) return { ...param, value: outputVar.value };
                                    }
                                    return param;
                                });
                                sendMessage({
                                    type: 'runAction',
                                    testCaseId: testCaseId,
                                    actionId: executeActionIdRef.current.actionId,
                                    testCaseParameters: updatedParameters
                                });
                            } else {
                                sendMessage({ type: 'executeTestCase', testCaseId: testCaseId });
                            }
                        }
                        break;
                    case 'clickComplete':
                        if (message.newPageOpened || newPages.length === 0) {
                            setNewPages(message.pages);
                            setActivePageId(message.activePageId);
                        }
                        break;
                    case 'pageSwitched':
                        setActivePageId(message.activePageId);
                        break;
                    case 'pageClosed':
                        setActivePageId(message.activePageId);
                        setNewPages(message.pages);
                        break;
                    case 'viewportChanged':
                        // Pushed by the backend after a Viewport action step (Switch to Mobile/Desktop
                        // View) runs, so the canvas tracks a resolution change the user didn't trigger
                        // interactively themselves.
                        resizeCanvas(message.width, message.height);
                        break;
                    case 'locatorData':
                        setShowAddLocatorModal(true);
                        setLocatorData(message.data);
                        setIsSavedLocator(message.isSaved);
                        break;
                    case 'actionExecutionStarted':
                        if (onActionExecutionStarted) onActionExecutionStarted(message.actionId);
                        break;
                    case 'actionExecuted':
                        if (!onActionExecuted) break;
                        if (!message.success) {
                            const errorMsg = typeof message.error === 'string'
                                ? message.error
                                : (message.error?.errorMessage || 'Action execution failed');
                            onActionExecuted(message.actionId, false, errorMsg);
                        } else {
                            onActionExecuted(message.actionId, true);
                            actionOutputVariblesRef.current = message.outputVariables || [];
                        }
                        break;

                    case 'testCaseExecuted':
                        if (!onActionExecuted) break;
                        if (!message.success) {
                            const failedActionId = message.actionId || message.error?.failedAction;
                            const errorMsg = typeof message.error === 'string'
                                ? message.error
                                : (message.error?.errorMessage || 'Workflow execution failed');

                            if (failedActionId) {
                                onActionExecuted(failedActionId, false, errorMsg);
                            }
                        }
                        break;

                    // ✅ FIXED: Listen for locator live sync events from the server and trigger the state hook callback update
                    case 'locatorsRefreshed':
                        if (onLocatorsRefreshed) {
                            console.log(`[ISE LIVE-SYNC] Catching background socket refresh event for context: "${message.context}"`);
                            onLocatorsRefreshed(message.locators || []);
                        }
                        break;
                }
            } catch (error) {
                console.error('Error parsing message:', error);
            }
        } else {
            handleImageData(event.data);
        }
    }, [newPages, onLocatorsRefreshed]);

    const handleImageData = useCallback((data: ArrayBuffer) => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;
        if (!canvas || !ctx) return;

        if ('createImageBitmap' in window) {
            const blob = new Blob([data], { type: 'image/jpeg' });
            createImageBitmap(blob).then(bitmap => {
                if (canvas && ctx) {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                    bitmap.close();
                    updateFPS();
                }
            }).catch(() => fallbackImageRender(data));
        } else {
            fallbackImageRender(data);
        }

        function fallbackImageRender(data: ArrayBuffer) {
            const blob = new Blob([data], { type: 'image/jpeg' });
            const img = new Image();
            img.onload = () => {
                if (canvas && ctx) {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    updateFPS();
                }
                URL.revokeObjectURL(img.src);
            };
            img.onerror = () => URL.revokeObjectURL(img.src);
            img.src = URL.createObjectURL(blob);
        }
    }, [updateFPS]);

    const sendMessage = useCallback((message: WebSocketMessage) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ event: "browserEvent", data: message }));
        }
    }, []);

    const resizeCanvas = useCallback((width: number, height: number) => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;
        if (canvas && ctx) {
            canvas.width = width;
            canvas.height = height;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                sendMessage({ type: 'canvasResize', width, height });
            }
        }
        setCanvasWidth(width);
        setCanvasHeight(height);
    }, [sendMessage]);

    // The canvas only exists in the DOM while connectionStatus === 'connected' (see the ternary in
    // the render below), so 2D-context setup can't be driven off a canvasWidth/canvasHeight change
    // — by the time the canvas actually mounts, those values have often already settled from the
    // pre-connect preset-size call, so nothing would fire the setup again. A ref callback instead
    // fires exactly when the element itself is attached (and again with null on unmount), which is
    // the correct signal here regardless of whether the size happened to change at the same time.
    const attachCanvasRef = useCallback((node: HTMLCanvasElement | null) => {
        canvasRef.current = node;
        if (!node) {
            ctxRef.current = null;
            return;
        }
        const ctx = node.getContext('2d', {
            alpha: false,
            desynchronized: true,
            willReadFrequently: false,
            powerPreference: 'high-performance'
        }) as CanvasRenderingContext2D | null;
        if (ctx) {
            ctxRef.current = ctx;
            ctx.imageSmoothingEnabled = false;
            ctx.globalCompositeOperation = 'source-over';
            resizeCanvas(canvasWidth, canvasHeight);
        }
    }, [canvasWidth, canvasHeight, resizeCanvas]);

    const getActualCoordinates = useCallback((e: React.MouseEvent<HTMLCanvasElement>): CanvasCoordinates => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvasWidth / rect.width;
        const scaleY = canvasHeight / rect.height;
        return {
            x: Math.round((e.clientX - rect.left) * scaleX),
            y: Math.round((e.clientY - rect.top) * scaleY)
        };
    }, [canvasWidth, canvasHeight]);

    const throttledMouseMove = useCallback((coords: CanvasCoordinates) => {
        const now = Date.now();
        if (now - lastMouseMoveRef.current >= mouseMoveThrottleRef.current) {
            sendMessage({ type: 'mousemove', x: Math.round(coords.x), y: Math.round(coords.y) });
            lastMouseMoveRef.current = now;
            pendingMouseMoveRef.current = null;
        } else {
            pendingMouseMoveRef.current = coords;
            setTimeout(() => {
                if (pendingMouseMoveRef.current) {
                    sendMessage({ type: 'mousemove', x: Math.round(pendingMouseMoveRef.current.x), y: Math.round(pendingMouseMoveRef.current.y) });
                    pendingMouseMoveRef.current = null;
                }
            }, mouseMoveThrottleRef.current);
        }
    }, [sendMessage]);

    const handleRightClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        const coords = getActualCoordinates(e);
        sendMessage({
            type: 'rightClick',
            x: Math.round(coords.x),
            y: Math.round(coords.y),
            button: e.button,
            ctrlKey: e.ctrlKey,
            shiftKey: e.shiftKey,
            altKey: e.altKey,
            metaKey: e.metaKey
        });
    }, [getActualCoordinates, sendMessage]);

    const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const coords = getActualCoordinates(e);
        if (e.altKey && !testCaseId) {
            sendMessage({ type: 'inspectClick', x: Math.round(coords.x), y: Math.round(coords.y), button: e.button, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey });
        } else {
            sendMessage({ type: 'click', x: Math.round(coords.x), y: Math.round(coords.y), button: e.button, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey });
        }
        if (canvasRef.current) canvasRef.current.focus();
    }, [getActualCoordinates, sendMessage, testCaseId]);

    const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        throttledMouseMove(getActualCoordinates(e));
    }, [getActualCoordinates, throttledMouseMove]);

    const handleCanvasWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        sendMessage({ type: 'scroll', deltaX: Math.round(e.deltaX), deltaY: Math.round(e.deltaY), deltaZ: Math.round(e.deltaZ || 0), deltaMode: e.deltaMode });
    }, [sendMessage]);

    const handlePaste = async () => {
        try {
            return await navigator.clipboard.readText();
        } catch { return null; }
    };

    const handleKeyDown = useCallback(async (e: React.KeyboardEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        let copiedValue: string | null = null;
        if (e.ctrlKey && e.key.toLowerCase() === "v") {
            copiedValue = await handlePaste();
        }
        if (copiedValue) {
            for (const char of copiedValue) {
                sendMessage({ type: 'keydown', key: char, code: e.code, keyCode: e.keyCode, which: e.which, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey, repeat: e.repeat });
            }
        } else {
            sendMessage({ type: 'keydown', key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey, repeat: e.repeat });
        }
    }, [sendMessage]);

    const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        sendMessage({ type: 'keyup', key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey });
    }, [sendMessage]);

    const handleRefresh = useCallback(() => sendMessage({ type: 'refresh' }), [sendMessage]);
    const handleScreenshot = useCallback(() => sendMessage({ type: 'takeScreenshot' }), [sendMessage]);
    const handleGoBack = useCallback(() => sendMessage({ type: 'navigateBack' }), [sendMessage]);
    const handlePresetResize = useCallback((preset: { width: number; height: number }) => resizeCanvas(preset.width, preset.height), [resizeCanvas]);

    const onPageCloseHandler = (pageId: string) => {
        sendMessage({ type: "closePage", pageId });
    };
    const onPageSelectHandler = (pageId: string) => {
        sendMessage({ type: 'switchPage', pageId });
    };

    const finalizeStepAdd = (data: BrowserStepData) => {
        let actionParamters: any[] = [];
        if (data.action?.parameters && data.action.parameters.findIndex(p => p.name === 'locator') > -1) {
            actionParamters.push({ name: "locator", type: "CUSTOM", value: data.name });
        }
        const stepData: actionSteps = {
            stepOrder: -1,
            action: data.action?.action || '',
            actionId: data.action?.actionId || '',
            stepType: "ACTION",
            timestamp: new Date().toISOString(),
            parameters: actionParamters
        };
        if (onAddStep) onAddStep(stepData);
        setShowAddLocatorModal(false);
        setAddActionModalErrorMessage('');
        setIsDuplicateLocatorName(false);
        setLocatorData({} as LocatorData);
    };

    // Shared by both the normal save and the "replace existing" retry — always builds the
    // locator payload from the modal's CURRENT name/selected-locators, never a stale snapshot
    // from an earlier failed attempt, since the name field stays editable after an error.
    const buildLocatorPayload = (data: BrowserStepData): LocatorData => {
        const updatedLocatorData = structuredClone(locatorData);
        updatedLocatorData.locatorName = data.name;
        const sourceLocators = locatorData.locators || [];
        updatedLocatorData.locators = sourceLocators.filter(l => data.locators.includes(l.locator));
        return updatedLocatorData;
    };

    const onAddStepHandler = async (data: BrowserStepData) => {
        if (isSavingLocator) return;

        if (!data.isSavedLocator) {
            setIsSavingLocator(true);
            try {
                const updatedLocatorData = buildLocatorPayload(data);
                const response = await addLocator(currentContext, updatedLocatorData);
                if (response.status >= 400) {
                    const message = response.data?.message || 'Unknown error';
                    // Mirror alt+click's in-page "Replace" flow for a name collision instead of
                    // just dead-ending here — the user has to manually rename around it otherwise.
                    setIsDuplicateLocatorName(message.toLowerCase().includes('already exists'));
                    setAddActionModalErrorMessage("Failed to save locator: " + message);
                    return;
                }

                // ✅ FIX: Force-refresh the local UI tree view state instantly upon modal confirmation
                // Pass the fully updated locator array that came back from your express/nest API response
                if (onLocatorsRefreshed) {
                    onLocatorsRefreshed([]);
                }

            } catch (error) {
                toast.error("Error while saving locator: " + (error instanceof Error ? error.message : 'Unknown error'));
                return;
            } finally {
                setIsSavingLocator(false);
            }
        }

        finalizeStepAdd(data);
    };

    const handleReplaceLocator = async (data: BrowserStepData) => {
        if (isSavingLocator) return;
        setIsSavingLocator(true);
        try {
            const updatedLocatorData = buildLocatorPayload(data);
            const response = await addLocator(currentContext, updatedLocatorData, true);
            if (response.status >= 400) {
                setAddActionModalErrorMessage("Failed to save locator: " + (response.data?.message || 'Unknown error'));
                return;
            }
            if (onLocatorsRefreshed) {
                onLocatorsRefreshed([]);
            }
            finalizeStepAdd(data);
        } catch (error) {
            toast.error("Error while replacing locator: " + (error instanceof Error ? error.message : 'Unknown error'));
        } finally {
            setIsSavingLocator(false);
        }
    };

    return (
        <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
            <Box sx={{ p: 1.5, borderBottom: '1px solid #e2e8f0', backgroundColor: '#f1f5f9', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{
                        width: 8, height: 8, borderRadius: '50%',
                        backgroundColor: connectionStatus === 'connected' ? '#10b981' : connectionStatus === 'connecting' ? '#f59e0b' : '#ef4444',
                        animation: connectionStatus === 'connecting' ? 'pulse 1.5s infinite' : 'none',
                        '@keyframes pulse': { '0%': { opacity: 0.4 }, '50%': { opacity: 1 }, '100%': { opacity: 0.4 } }
                    }} />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.85rem', letterSpacing: '-0.1px' }}>
                        Remote Simulation Browser
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', width: '100%' }}>
                    <Stack direction="row" spacing={0.25} sx={{ display: 'flex', alignItems: 'center' }}>
                        <Tooltip title="Go Back" arrow>
                            <IconButton size="small" onClick={handleGoBack} disabled={connectionStatus !== 'connected'} sx={{ color: '#475569', p: '5px' }}>
                                <BackIcon sx={{ fontSize: '1.15rem' }} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Refresh Page" arrow>
                            <IconButton size="small" onClick={handleRefresh} disabled={connectionStatus !== 'connected'} sx={{ color: '#475569', p: '5px' }}>
                                <RefreshIcon sx={{ fontSize: '1.15rem' }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>

                    <TextField
                        value={currentUrl}
                        onChange={(e) => setCurrentUrl(e.target.value)}
                        size="small"
                        placeholder="Enter URL to map session context..."
                        autoComplete="off"
                        sx={{
                            flex: 1,
                            '& .MuiInputBase-root': {
                                height: '32px',
                                fontSize: '0.8rem',
                                fontFamily: 'monospace',
                                backgroundColor: '#fff',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                transition: 'all 0.15s ease-in-out',
                                '&:hover': { borderColor: '#94a3b8' },
                                '&.Mui-focused': { borderColor: '#2563eb', boxShadow: '0 0 0 2px rgba(37, 99, 235, 0.1)' }
                            },
                            '& .MuiOutlinedInput-notchedOutline': { border: 'none' }
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start" sx={{ color: '#94a3b8', mr: 0.5 }}>
                                    <GlobeIcon sx={{ fontSize: '0.95rem' }} />
                                </InputAdornment>
                            ),
                            endAdornment: currentContext && (
                                <InputAdornment position="end" sx={{ mr: 0.5 }}>
                                    <Chip
                                        label={`Ctx: ${currentContext}`}
                                        size="small"
                                        sx={{
                                            height: 20,
                                            fontSize: '0.675rem',
                                            fontFamily: 'monospace',
                                            fontWeight: 700,
                                            backgroundColor: '#f1f5f9',
                                            color: '#475569',
                                            borderRadius: '4px'
                                        }}
                                    />
                                </InputAdornment>
                            )
                        }}
                    />

                    <Button
                        variant="contained"
                        onClick={() => connectWebSocket()}
                        disabled={isLoading || !currentUrl || !currentContext}
                        size="small"
                        sx={{
                            height: '32px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            textTransform: 'none',
                            borderRadius: '6px',
                            boxShadow: 'none',
                            // NOVA primary blue with guaranteed white text/icons; slate for the reconnect state.
                            backgroundColor: connectionStatus === 'connected' ? '#475569' : 'primary.main',
                            color: '#fff',
                            '& .MuiSvgIcon-root, & .MuiButton-startIcon, & .MuiCircularProgress-root': { color: '#fff' },
                            '&:hover': { backgroundColor: connectionStatus === 'connected' ? '#334155' : 'primary.dark', boxShadow: 'none' },
                            '&.Mui-disabled': { color: 'rgba(255, 255, 255, 0.75)' }
                        }}
                    >
                        {isLoading ? <CircularProgress size={14} color="inherit" /> : connectionStatus === 'connected' ? 'Reconnect' : 'Connect'}
                    </Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'space-between', pt: 0.5, borderTop: '1px solid #e2e8f0' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <Select
                                value={presetSizes.find(p => p.width === canvasWidth && p.height === canvasHeight)?.label || ''}
                                displayEmpty
                                renderValue={(selected) => selected ? String(selected) : <span style={{ color: '#94a3b8' }}>Select Device Size</span>}
                                onChange={(e) => {
                                    const preset = presetSizes.find(p => p.label === e.target.value);
                                    if (preset) handlePresetResize(preset);
                                }}
                                sx={{
                                    height: '26px',
                                    fontSize: '0.75rem',
                                    backgroundColor: '#fff',
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' }
                                }}
                            >
                                {presetSizes.map((preset) => (
                                    <MenuItem key={preset.label} value={preset.label} sx={{ fontSize: '0.75rem' }}>
                                        {preset.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Box sx={{ display: 'flex', alignItems: 'center', backgroundColor: '#e2e8f0', borderRadius: '4px', px: 1, height: '26px' }}>
                            <Typography sx={{ fontSize: '0.725rem', fontFamily: 'monospace', color: '#475569', fontWeight: 600 }}>
                                {canvasWidth} × {canvasHeight}
                            </Typography>
                        </Box>
                    </Stack>

                    <Stack direction="row" spacing={0.5} alignItems="center">
                        <Tooltip title="Capture Component Screenshot" arrow>
                            <IconButton size="small" onClick={handleScreenshot} disabled={connectionStatus !== 'connected'} sx={{ color: '#475569' }}>
                                <ScreenshotIcon sx={{ fontSize: '1.1rem' }} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Disconnect Active Stream" arrow>
                            <IconButton size="small" onClick={disconnectWebSocket} disabled={connectionStatus !== 'connected'} sx={{ color: '#ef4444' }}>
                                <PowerSettingsNewIcon sx={{ fontSize: '1.1rem' }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ m: 1.5, borderRadius: '6px' }}>{error}</Alert>}

            <Box sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
                backgroundColor: '#ffffff',
                overflow: 'auto',
                minHeight: 0
            }}>
                {connectionStatus === 'connected' ? (
                    <canvas
                        ref={attachCanvasRef}
                        onContextMenu={handleRightClick}
                        onClick={handleCanvasClick}
                        onMouseMove={handleCanvasMouseMove}
                        onWheel={handleCanvasWheel}
                        onKeyDown={handleKeyDown}
                        onKeyUp={handleKeyUp}
                        tabIndex={0}
                        style={{
                            border: '1px solid #cbd5e1',
                            borderRadius: '4px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            cursor: 'crosshair',
                            maxWidth: '100%',
                            maxHeight: '100%',
                            width: 'auto',
                            height: 'auto',
                            backgroundColor: '#fff',
                            outline: 'none',
                            display: 'block',
                            objectFit: 'contain'
                        }}
                    />
                ) : (
                    <Box sx={{ textAlign: 'center', color: 'text.secondary', p: 4, maxWidth: 320 }}>
                        <Box sx={{ width: 48, height: 48, borderRadius: '12px', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2, color: '#64748b' }}>
                            <GlobeIcon sx={{ fontSize: '1.5rem' }} />
                        </Box>
                        <Typography variant="body1" sx={{ fontWeight: 700, color: '#334155', mb: 0.5, fontSize: '0.925rem' }}>
                            {connectionStatus === 'connecting' ? 'Initializing Web Stream...' : 'Browser Session Offline'}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.8rem', mb: 2.5, lineHeight: 1.4 }}>
                            {connectionStatus === 'connecting'
                                ? 'Connecting to the secure automation target runner environment host...'
                                : 'Provide a configuration endpoint domain to fire up automated testing sessions.'
                            }
                        </Typography>
                        {connectionStatus === 'disconnected' && (
                            <Button
                                variant="contained"
                                size="small"
                                onClick={() => connectWebSocket()}
                                disabled={!currentUrl || !currentContext}
                                sx={{ textTransform: 'none', fontWeight: 600, backgroundColor: '#2563eb', px: 2, boxShadow: 'none', '&:hover': { backgroundColor: '#1d4ed8', boxShadow: 'none' } }}
                            >
                                Launch Browser Session
                            </Button>
                        )}
                    </Box>
                )}

                {testCommands && (
                    <AddActionStepModal
                        open={showAddLocatorModal}
                        data={{ ...locatorData, isSavedLocator }}
                        actions={testCommands}
                        onAdd={onAddStepHandler}
                        onClose={() => {
                            setShowAddLocatorModal(false);
                            setAddActionModalErrorMessage('');
                            setIsDuplicateLocatorName(false);
                            setLocatorData({} as LocatorData);
                        }}
                        errorMessage={addActionModalErrorMessage}
                        locatorFingerprint={locatorData.fingerprint}
                        showReplaceOption={isDuplicateLocatorName}
                        onReplace={handleReplaceLocator}
                        isSaving={isSavingLocator}
                    />
                )}
            </Box>

            <Box sx={{ px: 1.5, py: 0.5, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', backgroundColor: '#f8fafc', minHeight: '28px', alignItems: 'center' }}>
                <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', padding: 0.25, width: '100%' }}>
                    {newPages.map((pageId) => (
                        <PageItem
                            key={pageId}
                            pageId={pageId}
                            onClose={onPageCloseHandler}
                            onSelect={onPageSelectHandler}
                            isActive={pageId === activePageId}
                        />
                    ))}
                </Stack>
            </Box>
        </Paper>
    );
}

interface PageItemProp {
    pageId: string;
    onClose: (pageId: string) => void;
    onSelect: (pageId: string) => void;
    isActive: boolean;
}

function PageItem({ pageId, onClose, onSelect, isActive }: PageItemProp) {
    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            border: `1px solid ${isActive ? '#bfdbfe' : '#e2e8f0'}`,
            borderRadius: '4px',
            px: 1.25,
            py: 0.25,
            height: '22px',
            backgroundColor: isActive ? '#eff6ff' : '#fff',
            boxShadow: isActive ? '0 1px 2px rgba(37, 99, 235, 0.05)' : 'none'
        }}
        >
            <Typography variant="caption" sx={{
                fontFamily: 'monospace',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#1e40af' : '#475569',
                mr: 1,
                userSelect: 'none',
                ":hover": { cursor: "pointer", color: '#1d4ed8' }
            }}
                onClick={() => onSelect(pageId)}
            >
                {pageId.length > 15 ? pageId.substring(0, 15) + '...' : pageId}
            </Typography>
            <IconButton size="small" onClick={() => onClose(pageId)} sx={{ p: '2px', color: isActive ? '#1e40af' : '#94a3b8', '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' } }}>
                <Close sx={{ fontSize: '0.85rem' }} />
            </IconButton>
        </Box>
    );
}