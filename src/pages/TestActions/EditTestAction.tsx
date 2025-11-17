import { getActionById } from "@/api/testAction.api";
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
import { actionSteps, Locators, TestCommands } from "@/types/testAction.types";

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

    const testCommands: TestCommands[] = [
        {
            "action": "Go to URL",
            "actionId": "NAV_001",
            "description": "Navigate the browser to a specific URL.",
            "parameters": [
                {
                    "name": "url",
                    "type": "string",
                    "required": true,
                    "description": "The web address to visit."
                }
            ]
        },
        {
            "action": "Reload Page",
            "actionId": "NAV_002",
            "description": "Reload the current webpage.",
            "parameters": null
        },
        {
            "action": "Click Element",
            "actionId": "MOU_001",
            "description": "Simulate a mouse click on the chosen element.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the element to click."
                }
            ]
        },
        {
            "action": "Double Click Element",
            "actionId": "MOU_002",
            "description": "Perform a double-click on the chosen element.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the element to double-click."
                }
            ]
        },
        {
            "action": "Hover Over Element",
            "actionId": "MOU_003",
            "description": "Move the mouse over the chosen element without clicking.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the element to hover over."
                }
            ]
        },
        {
            "action": "Press Key",
            "actionId": "KEY_001",
            "description": "Press a specific keyboard key.",
            "parameters": [
                {
                    "name": "key",
                    "type": "string",
                    "required": true,
                    "description": "The key to press, e.g., 'Enter' or 'ArrowDown'."
                }
            ]
        },
        {
            "action": "Fill Input Field",
            "actionId": "FOR_001",
            "description": "Fill a text input with the given value.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the input field to fill."
                },
                {
                    "name": "value",
                    "type": "string",
                    "required": true,
                    "description": "The value to enter."
                }
            ]
        },
        {
            "action": "Select Dropdown Option",
            "actionId": "FOR_002",
            "description": "Select an option from a dropdown menu.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the dropdown element."
                },
                {
                    "name": "value",
                    "type": "string",
                    "required": true,
                    "description": "The value or label to select."
                }
            ]
        },
        {
            "action": "Check Checkbox",
            "actionId": "FOR_003",
            "description": "Check a checkbox element.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the checkbox element."
                }
            ]
        },
        {
            "action": "Uncheck Checkbox",
            "actionId": "FOR_004",
            "description": "Uncheck a checkbox element if it is selected.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the checkbox element."
                }
            ]
        },
        {
            "action": "Verify Element Visible",
            "actionId": "ASSERT_001",
            "description": "Check if the chosen element is visible on the page.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the element to verify."
                }
            ]
        },
        {
            "action": "Verify Text Content",
            "actionId": "ASSERT_002",
            "description": "Assert that the chosen element contains specific text.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the element to verify."
                },
                {
                    "name": "text",
                    "type": "string",
                    "required": true,
                    "description": "Expected text content."
                }
            ]
        },
        {
            "action": "Verify Page URL",
            "actionId": "ASSERT_003",
            "description": "Assert that the current page URL matches the expected value.",
            "parameters": [
                {
                    "name": "url",
                    "type": "string",
                    "required": true,
                    "description": "Expected URL."
                }
            ]
        },
        {
            "action": "Verify Page Title",
            "actionId": "ASSERT_004",
            "description": "Assert that the current page title matches the expected text.",
            "parameters": [
                {
                    "name": "title",
                    "type": "string",
                    "required": true,
                    "description": "Expected page title."
                }
            ]
        },
        {
            "action": "Wait for Element to Appear",
            "actionId": "WAIT_001",
            "description": "Pause execution until the chosen element appears.",
            "parameters": [
                {
                    "name": "locator",
                    "type": "string",
                    "required": true,
                    "description": "The selector of the element to wait for."
                },
                {
                    "name": "timeout",
                    "type": "number",
                    "required": false,
                    "description": "Maximum wait time in milliseconds (optional)."
                }
            ]
        },
        {
            "action": "Wait for Timeout",
            "actionId": "WAIT_002",
            "description": "Pause the test for a specific time duration.",
            "parameters": [
                {
                    "name": "duration",
                    "type": "number",
                    "required": true,
                    "description": "Time to wait in milliseconds."
                }
            ]
        },
        {
            "action": "Wait for API Response",
            "actionId": "WAIT_003",
            "description": "Pause the test until api response is received.",
            "parameters": [
                {
                    "name": "api",
                    "type": "string",
                    "required": true,
                    "description": "API endpoint to wait for."
                }
            ]
        },
        {
            "action": "Take Page Screenshot",
            "actionId": "SCR_001",
            "description": "Capture a screenshot of the entire page.",
            "parameters": []
        }
    ];

    const locators: Locators = {
        "locators": [
            {
                "locatorName": "data-testid=\"login-button\"",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "llllll",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "Login Button",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "kdkdk",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "loginButton",
                "locators": [
                    {
                        "type": "id",
                        "locator": "//*[@id='universalSearchBarInput']"
                    },
                    {
                        "type": "placeholder",
                        "locator": "//*[@placeholder='Search Symptoms, Doctors, Specialists, Clinics']"
                    },
                    {
                        "type": "following-sibling",
                        "locator": "(//*[@data-testid='SearchIcon'])[1]/preceding-sibling::*[name()='input'][1]"
                    },
                    {
                        "type": "parent",
                        "locator": "//div[contains(@class, 'css-jiz7h')]//input"
                    },
                    {
                        "type": "class",
                        "locator": "(//input[contains(@class, 'css-9vvidj')])[1]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"universalSearchBarInput\")"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "loginButton1",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "login button",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "phone number",
                "locators": [
                    {
                        "type": "id",
                        "locator": "//*[@id=':r1:']"
                    },
                    {
                        "type": "placeholder",
                        "locator": "//*[@placeholder='Enter your mobile number']"
                    },
                    {
                        "type": "preceding-sibling",
                        "locator": "//div[normalize-space(.)='​+91']/following-sibling::*[name()='input'][1]"
                    },
                    {
                        "type": "following-sibling",
                        "locator": "//fieldset[contains(@class, 'MuiOutlinedInput-notchedOutline')]/preceding-sibling::*[name()='input'][1]"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='​+91​'])[3]//input"
                    },
                    {
                        "type": "class",
                        "locator": "//input[contains(@class, 'MuiInputBase-input')]"
                    },
                    {
                        "type": "class",
                        "locator": "//input[contains(@class, 'MuiOutlinedInput-input')]"
                    },
                    {
                        "type": "class",
                        "locator": "//input[contains(@class, 'MuiInputBase-inputAdornedStart')]"
                    },
                    {
                        "type": "class",
                        "locator": "//input[contains(@class, 'css-1ixds2g')]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\":r1:\")"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "global search",
                "locators": [
                    {
                        "type": "id",
                        "locator": "//*[@id='searchBarInput']"
                    },
                    {
                        "type": "placeholder",
                        "locator": "//*[@placeholder='Search Symptoms, Doctors, Specialists, Clinics']"
                    },
                    {
                        "type": "following-sibling",
                        "locator": "//*[@data-testid='SearchIcon']/preceding-sibling::*[name()='input'][1]"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[1])[12]//input"
                    },
                    {
                        "type": "class",
                        "locator": "//input[contains(@class, 'css-9vvidj')]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"searchBarInput\")"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "clinic booking",
                "locators": [
                    {
                        "type": "text",
                        "locator": "//a[contains(text(),'In-Clinic')]"
                    },
                    {
                        "type": "class",
                        "locator": "(//a[contains(@class, 'MuiButtonBase-root')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//a[contains(@class, 'MuiMenuItem-root')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//a[contains(@class, 'MuiMenuItem-gutters')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//a[contains(@class, 'css-1lcsai2')])[1]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"menu-list-grow\")/a[1]/a[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "otp input 1",
                "locators": [
                    {
                        "type": "parent",
                        "locator": "(//div[1])[413]//input"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"loginForm\")/div[1]/div[2]/div[1]/div[1]/div[1]/div[1]/input[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            },
            {
                "locatorName": "login button new",
                "locators": [
                    {
                        "type": "data-testid",
                        "locator": "//*[@data-testid='login-button']"
                    },
                    {
                        "type": "text",
                        "locator": "//button[text()='Login/Sign up']"
                    },
                    {
                        "type": "parent",
                        "locator": "(//div[normalize-space(.)='Login/Sign up'])[2]//button"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButtonBase-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-root')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-contained')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedPrimary')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-sizeMedium')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-containedSizeMedium')])[1]"
                    },
                    {
                        "type": "class",
                        "locator": "(//button[contains(@class, 'MuiButton-colorPrimary')])[3]"
                    },
                    {
                        "type": "class",
                        "locator": "//button[contains(@class, 'css-rsm92s')]"
                    },
                    {
                        "type": "tag",
                        "locator": "id(\"header\")/div[1]/div[1]/div[3]/div[3]/div[1]/button[1]"
                    }
                ],
                "isFromIframe": false,
                "iframeSource": "main-document",
                "iframeId": null,
                "iframeSrc": null
            }
        ]
    };

    const existingSteps:actionSteps[] = [
        {
            stepOrder: 1,
            action: 'Go to URL',
            actionId: 'NAV_001',
            parameters: [{name: "url", value: 'gingn' }],
            modifiedAt: '2025-11-07T11:01:45.985Z'
        },
        {
            stepOrder: 2,
            action: 'Fill Input Field',
            actionId: 'FOR_001',
            parameters: [{ name: "locator", value: 'data-testid="login-button"' }],
            modifiedAt: '2025-11-07T11:01:45.985Z'
        }
    ];

    return (
        <div style={{ height: "98vh" }}>
            <PanelGroup direction="horizontal">
                <Panel defaultSize={40} minSize={30}>
                    <Editor testCommands={testCommands} locators={locators} existingSteps={existingSteps}/>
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
                        autoConnect={autoConnectBrowser}
                    />
                </Panel>
            </PanelGroup>
        </div>
    );
}
