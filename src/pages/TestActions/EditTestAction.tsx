import { getActionById } from "@/api/testAction.api";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { 
    Paper, 
    Typography, 
    Box, 
    TextField, 
    Button, 
    Alert, 
    CircularProgress,
    Divider
} from "@mui/material";
import { Browser } from "@/components/browser/browser";

interface TestAction {
    _id: string;
    actionName: string;
    context: string;
    description: string;
}

export default function EditTestAction() {
    const { actionId } = useParams<{ actionId: string }>();
    const [searchParams] = useSearchParams();
    
    // State management
    const [action, setAction] = useState<TestAction | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Browser configuration state
    const [browserUrl, setBrowserUrl] = useState('');
    const [browserContext, setBrowserContext] = useState('');
    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
    const [autoConnectBrowser, setAutoConnectBrowser] = useState(false);

    // Get context from URL params if available
    const contextFromUrl = searchParams.get('context');

    useEffect(() => {
        async function fetchAction() {
            if (!actionId) {
                setError('Action ID is required');
                setIsLoading(false);
                return;
            }

            try {
                const response = await getActionById(actionId);
                
                if (response.status !== 200) {
                    setError('Failed to fetch action details');
                    return;
                }

                const actionData = response.data;
                setAction(actionData);
                
                // Set browser context from action or URL parameter
                const context = contextFromUrl || actionData.context || '';
                setBrowserContext(context);
                
                console.log('Action loaded:', actionData);
            } catch (err) {
                console.error('Error fetching action:', err);
                setError('Failed to load action details');
            } finally {
                setIsLoading(false);
            }
        }
        
        fetchAction();
    }, [actionId, contextFromUrl]);

    // Handle browser connection status changes
    const handleConnectionChange = (status: 'connecting' | 'connected' | 'disconnected') => {
        setConnectionStatus(status);
        console.log('Browser connection status:', status);
    };

    // Handle screenshot capture
    const handleScreenshot = (imageData: string) => {
        console.log('Screenshot captured:', imageData.length, 'bytes');
        // Here you could save the screenshot or show it in the UI
    };

    // Connect browser with current settings
    const connectBrowser = () => {
        if (!browserUrl.trim()) {
            setError('Please enter a URL to connect');
            return;
        }
        setAutoConnectBrowser(true);
        setError(null);
    };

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
                <Panel defaultSize={40} minSize={30}>
                    <Paper sx={{ height: "100%", p: 2, display: 'flex', flexDirection: 'column' }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Test Action Editor
                        </Typography>
                        
                        {action && (
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="subtitle2" color="text.secondary">
                                    Action Details
                                </Typography>
                                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                    {action.actionName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Context: {action.context}
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    {action.description || 'No description provided'}
                                </Typography>
                            </Box>
                        )}

                        <Divider sx={{ my: 2 }} />

                        {/* Browser Configuration */}
                        <Typography variant="subtitle2" sx={{ mb: 2 }}>
                            Browser Configuration
                        </Typography>
                        
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                label="Target URL"
                                value={browserUrl}
                                onChange={(e) => setBrowserUrl(e.target.value)}
                                fullWidth
                                size="small"
                                placeholder="https://example.com"
                                helperText="Enter the URL to load in the browser"
                            />
                            
                            <TextField
                                label="Context"
                                value={browserContext}
                                onChange={(e) => setBrowserContext(e.target.value)}
                                fullWidth
                                size="small"
                                placeholder="page_context"
                                helperText="Context identifier for this browser session"
                            />
                            
                            <Button
                                variant="contained"
                                onClick={connectBrowser}
                                disabled={!browserUrl.trim() || connectionStatus === 'connecting'}
                                sx={{
                                    background: connectionStatus === 'connected' 
                                        ? 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)'
                                        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                }}
                            >
                                {connectionStatus === 'connected' 
                                    ? 'Connected' 
                                    : connectionStatus === 'connecting' 
                                        ? 'Connecting...' 
                                        : 'Connect Browser'
                                }
                            </Button>

                            {error && (
                                <Alert severity="error">
                                    {error}
                                </Alert>
                            )}
                        </Box>

                        {/* Connection Status */}
                        <Box sx={{ mt: 2, p: 1, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                                Status: {connectionStatus.toUpperCase()}
                            </Typography>
                        </Box>

                        {/* Future: Test Steps Editor */}
                        <Box sx={{ mt: 'auto', pt: 2 }}>
                            <Typography variant="caption" color="text.secondary">
                                Test steps editor will be added here
                            </Typography>
                        </Box>
                    </Paper>
                </Panel>
                
                <PanelResizeHandle style={{ 
                    width: "4px", 
                    background: "#e0e0e0", 
                    cursor: "col-resize",
                    transition: 'background-color 0.2s'
                }} />
                
                <Panel minSize={40}>
                    <Browser
                        url={browserUrl}
                        context={browserContext}
                        wsUrl="ws://localhost:3000"
                        onConnectionChange={handleConnectionChange}
                        onScreenshot={handleScreenshot}
                        autoConnect={autoConnectBrowser}
                    />
                </Panel>
            </PanelGroup>
        </div>
    );
}
