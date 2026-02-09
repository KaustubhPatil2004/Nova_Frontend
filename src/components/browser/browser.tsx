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
    InputLabel,
    Chip,
    IconButton,
    Tooltip,
    Alert,
    CircularProgress,
    Divider,
    Stack
} from '@mui/material';
import {
    Refresh as RefreshIcon,
    Screenshot as ScreenshotIcon,
    OpenInNew as OpenIcon,
    ArrowBack as BackIcon,
    PowerSettingsNew as PowerSettingsNewIcon,
    Close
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
    executionVersion
}: BrowserProps) {
    // Canvas and WebSocket refs
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const defaultCanvasWidth = 1280;
    const defaultCanvasHeight = 720;

    // State management
    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
    const [currentUrl, setCurrentUrl] = useState(url);
    const [currentContext, setCurrentContext] = useState(context);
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

    // Performance tracking and optimization
    const frameCountRef = useRef(0);
    const lastFrameTimeRef = useRef(Date.now());

    const executeActionIdRef = useRef<{ actionId: string, parameters: ActionParameters[] } | undefined>(undefined);
    const actionOutputVariblesRef = useRef<OutputVariables[]>([]);

    // FPS monitoring
    const updateFPS = useCallback(() => {
        frameCountRef.current++;
        const now = Date.now();
        const elapsed = now - lastFrameTimeRef.current;

        if (elapsed >= 1000) {
            frameCountRef.current = 0;
            lastFrameTimeRef.current = now;
        }
    }, []);

    // Mouse interaction state - optimized for real-time
    const lastMouseMoveRef = useRef(0);
    const mouseMoveThrottleRef = useRef(4); // ~240 FPS for near real-time
    const pendingMouseMoveRef = useRef<CanvasCoordinates | null>(null);

    // Preset canvas sizes - optimized for better rendering
    const presetSizes = [
        { label: 'Desktop (1366x768)', width: 1366, height: 768 },
        { label: 'Laptop (1280x720)', width: 1280, height: 720 },
        { label: 'Tablet (1024x768)', width: 1024, height: 768 },
        { label: 'Mobile (390x844)', width: 390, height: 844 },
        { label: 'Small Desktop (1200x800)', width: 1200, height: 800 }
    ];

    // Initialize canvas context optimized for real-time rendering
    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d', {
                alpha: false, // Better performance
                desynchronized: true, // Reduced input lag
                willReadFrequently: false, // Optimize for writing
                powerPreference: 'high-performance' // Use dedicated GPU if available
            }) as CanvasRenderingContext2D | null;

            if (ctx) {
                ctxRef.current = ctx;
                // Optimize for speed over quality for real-time updates
                ctx.imageSmoothingEnabled = false;
                ctx.globalCompositeOperation = 'source-over';
                resizeCanvas(canvasWidth, canvasHeight);
            }
        }
    }, [canvasWidth, canvasHeight]);

    useEffect(() => {
        if (canvasRef.current && ctxRef.current) {
            resizeCanvas(canvasWidth, canvasHeight);
        }
    }, []);

    useEffect(() => {
        console.log("Execute Test Case changed in Browser Component", executeTestCase);
        if (executeTestCase) {
            connectWebSocket();
        } else {
            disconnectWebSocket();
        }
    }, [executeTestCase])

    useEffect(() => {
        console.log("Execute Action Details changed in Browser Component", executeActionDetails, executionVersion);
        if (executeActionDetails) {
            const updatedParameters = executeActionDetails.parameters.map(param => {
                if (param.value?.includes("->")) {
                    const actionName = param.value.split("->")[0];
                    const varibaleName = param.value.split("->")[1];
                    const outputVar = actionOutputVariblesRef.current.find(v => v.variableName === varibaleName && v.actionName === actionName);
                    if (outputVar) {
                        return {
                            ...param,
                            value: outputVar.value
                        };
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
            console.log("No executeActionId, sending executeTestCase");
            sendMessage({
                type: 'executeTestCase',
                testCaseId: testCaseId
            });
        }
    }, [executionVersion]);

    useEffect(() => {
        executeActionIdRef.current = executeActionDetails;
        console.log("executeActionIdRef updated to:", executeActionIdRef.current);
    }, [executeActionDetails]);

    useEffect(() => {
        if (stepToRun && connectionStatus === 'connected') {
            console.log('Sending step to browser:', stepToRun);
            sendMessage({
                type: 'runStep',
                step: stepToRun,
                actionId: actionId,
                context: currentContext,
                testCaseParameters: testCaseParameters
            })
        }
    }, [stepToRun]);

    // Auto-connect if specified
    useEffect(() => {
        if (autoConnect && currentUrl && currentContext) {
            connectWebSocket();
        }

        return () => {
            disconnectWebSocket();
        };
    }, [autoConnect, currentUrl, currentContext]);

    // Update connection status
    const updateConnectionStatus = useCallback((status: 'connecting' | 'connected' | 'disconnected') => {
        setConnectionStatus(status);
        onConnectionChange?.(status);
    }, [onConnectionChange]);

    // WebSocket connection management
    const connectWebSocket = useCallback(async () => {
        if ((!currentUrl || !currentContext) && !testCaseId) {
            setError('URL and Context are required');
            return;
        }

        try {
            setIsLoading(true);
            setError(null);
            updateConnectionStatus('connecting');

            // Check server availability first
            const response = await getIseStatus();
            if (response.status !== 200 && response.status !== 304) {
                throw new Error('Server not available');
            }

            // Disconnect existing connection
            disconnectWebSocket();
            resizeCanvas(canvasWidth, canvasHeight);
            // Create WebSocket connection like ISE controller
            const token = document.cookie.split(";").find(c => c.split("=")[0].includes("Authorization"))?.split("=")[1];
            console.log("Local storage ", token)
            const params = new URLSearchParams({
                url: currentUrl,
                width: canvasWidth.toString(),
                height: canvasHeight.toString(),
                context: currentContext,
                actionId: actionId || "",
                token: token || ""
            });

            const wsConnection = new WebSocket(`${wsUrl}?${params.toString()}`);
            wsRef.current = wsConnection;

            wsConnection.onopen = () => {
                updateConnectionStatus('connected');
                setIsLoading(false);
                console.log('WebSocket connected');
                // Set canvas size immediately
                setTimeout(() => {
                    resizeCanvas(canvasWidth, canvasHeight);
                    console.log('Canvas resized on connection: ', canvasWidth, canvasHeight);

                    // also tell backend again to avoid missing initial resize event
                    sendMessage({
                        type: 'canvasResize',
                        width: canvasWidth,
                        height: canvasHeight
                    });
                }, 100);
            };

            wsConnection.onclose = () => {
                updateConnectionStatus('disconnected');
                setIsLoading(false);
                frameCountRef.current = 0;
                console.log('WebSocket disconnected');
                onBrowserClose && onBrowserClose();
            };

            wsConnection.onerror = (error) => {
                setError('Connection failed');
                updateConnectionStatus('disconnected');
                setIsLoading(false);
                console.error('WebSocket error:', error);
            };

            wsConnection.onmessage = handleWebSocketMessage;
            // console.log('XYZ WebSocket connecting...',presetSizes[0]); 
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

    // Handle WebSocket messages
    const handleWebSocketMessage = useCallback((event: MessageEvent) => {

        if (typeof event.data === 'string') {
            try {
                const message: WebSocketMessage = JSON.parse(event.data);
                console.log('Received message:', message);

                if (message.type === 'status') {
                    console.log('Browser status:', message);
                }
                switch (message.type) {
                    case 'fileUploadRequest': {
                        // Create file input element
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
                    case 'fileUploadSuccess': {
                        console.log('File uploaded successfully:', message.message);
                        break;
                    }
                    case 'fileUploadError': {
                        console.error('File upload error:', message.message);
                        setError('File upload error: ' + message.message);
                        break;
                    }
                    case 'screenshotSaved': {
                        console.log('Screenshot saved:', message.message);
                        //window.alert(message.message);
                        break;
                    }
                    case 'screenshotError': {
                        console.error('Screenshot error:', message.message);
                        //window.alert('Error: ' + message.message);
                        break;
                    }
                    case 'sessionClosed': {
                        console.warn('Session closed by server:', message.message);
                        wsRef.current?.close();
                        //window.alert('Session closed: ' + message.message);
                        break;
                    }
                    case 'activePageNotFound': {
                        console.warn('Active page not found:', message.message);
                        //window.alert('Warning: ' + message.message);
                        break;
                    }
                    case 'activeSessionNotFound': {
                        console.error('Active session not found:', message.message);
                        //window.alert('Error: ' + message.message + "\nPlease try to reconnect");
                        wsRef.current?.close();
                        break;
                    }
                    case 'locatorSaved': {
                        console.log('Locator saved:', message.message);
                        break;
                    }
                    case 'locatorNotSaved': {
                        console.error('Locator not saved:', message.message);
                        break;
                    }
                    case 'stepExecuted': {
                        console.log('Step executed:', message);
                        if (onStepExecuted)
                            onStepExecuted(message.stepOrder, message.success, message.error);
                        break;
                    }
                    case 'stepExecutionResult': {
                        console.log('Step execution result:', message);
                        if (onStepExecuted)
                            onStepExecuted(message.stepOrder, message.success, message.error);
                        break;
                    }
                    case 'sessionCreated':
                        console.log('Session created:', message.sessionId);
                        if (testCaseId) {
                            if (executeActionIdRef.current) {
                                console.log("Sending runAction with actionId:", executeActionIdRef.current);
                                const updatedParameters = executeActionIdRef.current.parameters.map(param => {
                                    if (param.type === 'OUTPUT_VARIABLE') {
                                        const outputVar = actionOutputVariblesRef.current.find(v => v.variableName === param.value);
                                        if (outputVar) {
                                            return {
                                                ...param,
                                                value: outputVar.value
                                            };
                                        }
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
                                console.log("No executeActionId, sending executeTestCase");
                                sendMessage({
                                    type: 'executeTestCase',
                                    testCaseId: testCaseId
                                });
                            }
                        }
                        break;
                    case 'clickComplete': {
                        if (message.newPageOpened || newPages.length === 0) {
                            setNewPages(message.pages);
                            setActivePageId(message.activePageId);
                        }
                        break;
                    }
                    case 'pageSwitched': {
                        console.log('Page switched to:', message.activePageId);
                        setActivePageId(message.activePageId);
                        break;
                    }
                    case 'pageClosed': {
                        console.log('Page closed:', message.closedPageId);
                        setActivePageId(message.activePageId);
                        setNewPages(message.pages);
                        break;
                    }
                    case 'locatorData': {
                        const locatorData = message.data;
                        const isSavedLocator = message.isSaved;
                        setShowAddLocatorModal(true);
                        setLocatorData(locatorData);
                        setIsSavedLocator(isSavedLocator);
                        break;
                    }
                    case 'actionExecutionStarted': {
                        const actionId = message.actionId;
                        if (onActionExecutionStarted) {
                            onActionExecutionStarted(actionId);
                            break;
                        }
                        break;
                    }
                    case 'actionExecuted': {
                        const success = message.success;
                        const actionId = message.actionId;
                        if (!onActionExecuted) {
                            console.warn("onActionExecuted callback not provided");
                            break;
                        }
                        if (!success) {
                            onActionExecuted(actionId, false, message.error || 'Action execution failed');
                        } else {
                            console.log(`Action ${actionId} executed successfully.`);
                            onActionExecuted(actionId, true);
                            actionOutputVariblesRef.current = message.outputVariables || [];
                        }
                        break;
                    }
                }
            } catch (error) {
                console.error('Error parsing message:', error);
            }
        } else {
            // Handle binary image data
            handleImageData(event.data);
        }
    }, []);

    // Optimized image handling for real-time performance
    const handleImageData = useCallback((data: ArrayBuffer) => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;

        if (!canvas || !ctx) return;

        // Create ImageBitmap for faster rendering (if supported)
        if ('createImageBitmap' in window) {
            const blob = new Blob([data], { type: 'image/jpeg' });
            createImageBitmap(blob).then(bitmap => {
                if (canvas && ctx) {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                    bitmap.close(); // Free memory
                    updateFPS(); // Track rendering performance
                }
            }).catch(() => {
                // Fallback to regular image rendering
                fallbackImageRender(data);
            });
        } else {
            fallbackImageRender(data);
        }

        function fallbackImageRender(data: ArrayBuffer) {
            const blob = new Blob([data], { type: 'image/jpeg' });
            const img = new Image();

            img.onload = () => {
                if (canvas && ctx) {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.imageSmoothingEnabled = false; // Faster rendering
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    updateFPS(); // Track rendering performance
                }
                URL.revokeObjectURL(img.src);
            };

            img.onerror = () => {
                URL.revokeObjectURL(img.src);
            };

            img.src = URL.createObjectURL(blob);
        }
    }, []);  // Removed onScreenshot for performance

    // Send WebSocket message
    const sendMessage = useCallback((message: WebSocketMessage) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            // Wrap message in the expected format for the backend
            const wrappedMessage = {
                event: "browserEvent",
                data: message
            };
            wsRef.current.send(JSON.stringify(wrappedMessage));
        }
    }, []);

    // Canvas resize functionality with viewport optimization
    const resizeCanvas = useCallback((width: number, height: number) => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;

        if (canvas && ctx) {
            canvas.width = width;
            canvas.height = height;

            // Re-apply canvas optimizations like ISE controller
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Notify server about canvas resize like ISE controller
            if (wsRef.current?.readyState === WebSocket.OPEN) {
                sendMessage({
                    type: 'canvasResize',
                    width: width,
                    height: height
                });

            }
        }

        setCanvasWidth(width);
        setCanvasHeight(height);
    }, [sendMessage]);

    // Convert canvas coordinates to actual coordinates - matching ISE controller logic
    const getActualCoordinates = useCallback((e: React.MouseEvent<HTMLCanvasElement>): CanvasCoordinates => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();

        // Use the same logic as ISE controller HTML
        const scaleX = canvasWidth / rect.width;
        const scaleY = canvasHeight / rect.height;

        return {
            x: Math.round((e.clientX - rect.left) * scaleX),
            y: Math.round((e.clientY - rect.top) * scaleY)
        };
    }, [canvasWidth, canvasHeight]);

    // Throttled mouse move handler
    const throttledMouseMove = useCallback((coords: CanvasCoordinates) => {
        const now = Date.now();
        if (now - lastMouseMoveRef.current >= mouseMoveThrottleRef.current) {
            sendMessage({
                type: 'mousemove',
                x: Math.round(coords.x),
                y: Math.round(coords.y)
            });
            lastMouseMoveRef.current = now;
            pendingMouseMoveRef.current = null;
        } else {
            pendingMouseMoveRef.current = coords;
            setTimeout(() => {
                if (pendingMouseMoveRef.current) {
                    sendMessage({
                        type: 'mousemove',
                        x: Math.round(pendingMouseMoveRef.current.x),
                        y: Math.round(pendingMouseMoveRef.current.y)
                    });
                    pendingMouseMoveRef.current = null;
                }
            }, mouseMoveThrottleRef.current);
        }
    }, [sendMessage]);

    // Right-click handler
    const handleRightClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        const coords = getActualCoordinates(e);
        console.log('Right click detected at', e.clientX, e.clientY);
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

    // Canvas event handlers
    const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const coords = getActualCoordinates(e);

        // Check for Alt+Click for element inspection
        if (e.altKey && !testCaseId) {
            sendMessage({
                type: 'inspectClick',
                x: Math.round(coords.x),
                y: Math.round(coords.y),
                button: e.button,
                ctrlKey: e.ctrlKey,
                shiftKey: e.shiftKey,
                altKey: e.altKey,
                metaKey: e.metaKey
            });
        } else {
            sendMessage({
                type: 'click',
                x: Math.round(coords.x),
                y: Math.round(coords.y),
                button: e.button,
                ctrlKey: e.ctrlKey,
                shiftKey: e.shiftKey,
                altKey: e.altKey,
                metaKey: e.metaKey
            });
        }

        // Focus canvas for keyboard events
        if (canvasRef.current) {
            canvasRef.current.focus();
        }
    }, [getActualCoordinates, sendMessage]);

    const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
        const coords = getActualCoordinates(e);

        // Debug coordinate mapping (remove in production)
        // console.log('Mouse coords:', { 
        //     client: { x: e.clientX, y: e.clientY }, 
        //     canvas: coords,
        //     canvasSize: { width: canvasWidth, height: canvasHeight }
        // });

        throttledMouseMove(coords);
    }, [getActualCoordinates, throttledMouseMove]);

    const handleCanvasWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        sendMessage({
            type: 'scroll',
            deltaX: Math.round(e.deltaX),
            deltaY: Math.round(e.deltaY),
            deltaZ: Math.round(e.deltaZ || 0),
            deltaMode: e.deltaMode
        });
    }, [sendMessage]);

    // Keyboard event handlers
    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            console.log('Clipboard text:', text);
            return text;
        } catch (err) {
            return null; // Fallback key
        }
    };
    const handleKeyDown = useCallback(async (e: React.KeyboardEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        let copiedValue: string | null = null;
        if (e.ctrlKey && e.key.toLowerCase() === "v") {
            copiedValue = await handlePaste();
            console.log('Pasting from clipboard:', copiedValue);
        }
        if (copiedValue) {
            console.log('Sending pasted value:', copiedValue);
            for (const char of copiedValue) {
                console.log('Sending char:', char);
                sendMessage({
                    type: 'keydown',
                    key: char,
                    code: e.code,
                    keyCode: e.keyCode,
                    which: e.which,
                    ctrlKey: e.ctrlKey,
                    shiftKey: e.shiftKey,
                    altKey: e.altKey,
                    metaKey: e.metaKey,
                    repeat: e.repeat
                });
            }
        } else {
            sendMessage({
                type: 'keydown',
                key: e.key,
                code: e.code,
                keyCode: e.keyCode,
                which: e.which,
                ctrlKey: e.ctrlKey,
                shiftKey: e.shiftKey,
                altKey: e.altKey,
                metaKey: e.metaKey,
                repeat: e.repeat
            });
        }
    }, [sendMessage]);

    const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        sendMessage({
            type: 'keyup',
            key: e.key,
            code: e.code,
            keyCode: e.keyCode,
            which: e.which,
            ctrlKey: e.ctrlKey,
            shiftKey: e.shiftKey,
            altKey: e.altKey,
            metaKey: e.metaKey
        });
    }, [sendMessage]);

    // Control handlers - matching ISE controller message types
    const handleRefresh = useCallback(() => {
        sendMessage({ type: 'refresh' });
    }, [sendMessage]);

    const handleScreenshot = useCallback(() => {
        sendMessage({ type: 'takeScreenshot' });
    }, [sendMessage]);

    const handleGoBack = useCallback(() => {
        sendMessage({ type: 'navigateBack' });
    }, [sendMessage]);

    const handlePresetResize = useCallback((preset: { width: number; height: number }) => {
        console.log('Resizing to preset:', preset);
        resizeCanvas(preset.width, preset.height);
    }, [resizeCanvas]);

    // Get status color based on connection state
    const getStatusColor = () => {
        switch (connectionStatus) {
            case 'connected': return 'success';
            case 'connecting': return 'warning';
            case 'disconnected': return 'error';
        }
    };

    const onPageCloseHandler = (pageId: string) => {
        console.log(`${pageId} closed`);
        sendMessage({
            type: "closePage",
            pageId: pageId
        })
    }
    const onPageSelectHandler = (pageId: string) => {
        console.log(`${pageId} Selected`);
        sendMessage({
            type: 'switchPage',
            pageId: pageId
        });
    }

    const onAddStepHandler = async (data: BrowserStepData) => {
        console.log("Add Step Handler in Browser Component", data, locatorData);
        const updatedLocatorData = structuredClone(locatorData);
        updatedLocatorData.locatorName = data.name;
        const sourceLocators = locatorData.locators || [];
        updatedLocatorData.locators = sourceLocators.filter(l => data.locators.includes(l.locator));
        console.log("Updated Locator Data", updatedLocatorData);
        if (!data.isSavedLocator) {
            try {
                const response = await addLocator(currentContext, updatedLocatorData);
                console.log("Locator Save Response:", response.data);
                if (response.status >= 400) {
                    setAddActionModalErrorMessage("Failed to save locator: " + (response.data.message || 'Unknown error'));
                    return;
                }
            } catch (error) {
                toast.error("Error while saving locator: " + (error instanceof Error ? error.message : 'Unknown error'));
                return;
            }
        }
        let actionParamters: any[] = [];
        if (data.action?.parameters && data.action.parameters.findIndex(p => p.name === 'locator') > -1) {
            actionParamters.push({
                name: "locator",
                type: "CUSTOM",
                value: data.name
            })
        }
        const stepData: actionSteps = {
            stepOrder: -1,
            action: data.action?.action || '',
            actionId: data.action?.actionId || '',
            stepType: "ACTION",
            timestamp: new Date().toISOString(),
            parameters: actionParamters
        }
        if (onAddStep)
            onAddStep(stepData);
        setShowAddLocatorModal(false);
        setAddActionModalErrorMessage('');
        setLocatorData({} as LocatorData);
    }

    return (
        <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Browser Header */}
            <Box sx={{ p: 1, borderBottom: '1px solid #e0e0e0' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        Remote Browser
                    </Typography>
                    <Chip
                        label={connectionStatus.toUpperCase()}
                        color={getStatusColor()}
                        size="small"
                    />
                </Box>

                {/* URL and Context Inputs */}
                <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
                    <TextField
                        label="URL"
                        value={currentUrl}
                        onChange={(e) => setCurrentUrl(e.target.value)}
                        size="small"
                        sx={{ flex: 1, minWidth: 180, '& .MuiInputBase-root': { height: '32px', fontSize: '0.8rem' } }}
                        placeholder="https://example.com"
                    />
                    <TextField
                        label="Context"
                        value={currentContext}
                        onChange={(e) => setCurrentContext(e.target.value)}
                        size="small"
                        sx={{ width: 120, '& .MuiInputBase-root': { height: '32px', fontSize: '0.8rem' } }}
                        placeholder="page_context"
                    />
                    <Button
                        variant="contained"
                        onClick={connectWebSocket}
                        disabled={isLoading || !currentUrl || !currentContext}
                        startIcon={isLoading ? <CircularProgress size={14} /> : <OpenIcon />}
                        size="small"
                        sx={{ minWidth: 80, height: '32px', fontSize: '0.75rem' }}
                    >
                        {connectionStatus === 'connected' ? 'Reconnect' : 'Connect'}
                    </Button>
                </Box>

                {/* Controls */}
                <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                        <InputLabel sx={{ fontSize: '0.75rem' }}>Size</InputLabel>
                        <Select
                            value={presetSizes.find(p => p.width === canvasWidth && p.height === canvasHeight)?.label || ''}
                            onChange={(e) => {
                                const preset = presetSizes.find(p => p.label === e.target.value);
                                if (preset) handlePresetResize(preset);
                            }}
                            sx={{ height: '28px', fontSize: '0.75rem' }}
                        >
                            {presetSizes.map((preset) => (
                                <MenuItem key={preset.label} value={preset.label} sx={{ fontSize: '0.75rem' }}>
                                    {preset.width}×{preset.height}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <TextField
                        label="W"
                        type="number"
                        value={canvasWidth}
                        onChange={(e) => setCanvasWidth(parseInt(e.target.value) || 1280)}
                        size="small"
                        sx={{ width: 70, '& .MuiInputBase-root': { height: '28px', fontSize: '0.75rem' } }}
                        inputProps={{ min: 320, max: 1920 }}
                    />
                    <TextField
                        label="H"
                        type="number"
                        value={canvasHeight}
                        onChange={(e) => setCanvasHeight(parseInt(e.target.value) || 800)}
                        size="small"
                        sx={{ width: 70, '& .MuiInputBase-root': { height: '28px', fontSize: '0.75rem' } }}
                        inputProps={{ min: 240, max: 1080 }}
                    />
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={() => resizeCanvas(canvasWidth, canvasHeight)}
                        disabled={connectionStatus !== 'connected'}
                        sx={{ minWidth: 50, height: '28px', fontSize: '0.7rem' }}
                    >
                        Apply
                    </Button>

                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

                    <Box sx={{ display: 'flex', gap: 0.25 }}>
                        <Tooltip title="Go Back">
                            <IconButton size="small" onClick={handleGoBack} disabled={connectionStatus !== 'connected'}>
                                <BackIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Refresh">
                            <IconButton size="small" onClick={handleRefresh} disabled={connectionStatus !== 'connected'}>
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Take Screenshot">
                            <IconButton size="small" onClick={handleScreenshot} disabled={connectionStatus !== 'connected'}>
                                <ScreenshotIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Disconnect">
                            <IconButton size="small" onClick={disconnectWebSocket} disabled={connectionStatus !== 'connected'}>
                                <PowerSettingsNewIcon fontSize="small" color={`${connectionStatus === 'connected' ? 'error' : 'disabled'}`} />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>
            </Box>

            {/* Error Display */}
            {error && (
                <Alert severity="error" sx={{ m: 1 }}>
                    {error}
                </Alert>
            )}

            {/* Canvas Container */}
            <Box sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 1,
                backgroundColor: '#f5f5f5',
                overflow: 'auto',
                minHeight: 0 // Ensure proper flex behavior
            }}>
                {connectionStatus === 'connected' ? (
                    <canvas
                        ref={canvasRef}
                        onContextMenu={handleRightClick}
                        onClick={handleCanvasClick}
                        onMouseMove={handleCanvasMouseMove}
                        onWheel={handleCanvasWheel}
                        onKeyDown={handleKeyDown}
                        onKeyUp={handleKeyUp}
                        tabIndex={0}
                        style={{
                            border: '1px solid #333',
                            cursor: 'crosshair',
                            maxWidth: '100%',
                            maxHeight: '100%',
                            width: 'auto',
                            height: 'auto',
                            backgroundColor: '#fff',
                            outline: 'none',
                            imageRendering: 'auto',
                            display: 'block',
                            objectFit: 'contain' // Maintain aspect ratio
                        }}
                    />
                ) : (
                    <Box sx={{
                        textAlign: 'center',
                        color: 'text.secondary',
                        p: 4
                    }}>
                        <Typography variant="h6" gutterBottom>
                            {connectionStatus === 'connecting' ? 'Connecting to browser...' : 'Browser Disconnected'}
                        </Typography>
                        <Typography variant="body2">
                            {connectionStatus === 'connecting'
                                ? 'Please wait while we establish the connection.'
                                : 'Enter a URL and click Connect to start the browser session.'
                            }
                        </Typography>
                    </Box>
                )}
                {testCommands && (
                    <AddActionStepModal
                        open={showAddLocatorModal}
                        data={{ ...locatorData, isSavedLocator }}
                        actions={testCommands}
                        onAdd={onAddStepHandler}
                        onClose={() => { setShowAddLocatorModal(false); setAddActionModalErrorMessage(''); setLocatorData({} as LocatorData); }}
                        errorMessage={addActionModalErrorMessage}
                        locatorFingerprint={locatorData.fingerprint}
                    />
                )}

            </Box>

            {/* Status Bar with Performance Metrics */}
            <Box sx={{
                px: 1,
                py: 0.5,
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                justifyContent: 'space-between',
                backgroundColor: '#fafafa',
                fontSize: '0.7rem',
                minHeight: '24px',
                alignItems: 'center'
            }}>
                {/* <Box>
                    {canvasWidth}×{canvasHeight} • {fps}fps
                </Box> */}
                <Stack direction="row" spacing={2} sx={{ overflowX: 'auto', padding: 0.5 }}>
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
    console.log(`Rendering PageItem: ${pageId}, isActive: ${isActive}`);
    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #ccc',
            borderRadius: '4px',
            px: 1,
            backgroundColor: isActive ? '#d5edffff' : '#fff'
        }}
        >
            <Typography variant="body2" sx={{
                mr: 1,
                ":hover": {
                    cursor: "pointer"
                }
            }}
                onClick={() => onSelect(pageId)}
            >
                {pageId}
            </Typography>
            <IconButton size="small" onClick={() => onClose(pageId)}>
                <Close fontSize="small" />
            </IconButton>
        </Box>
    )
}