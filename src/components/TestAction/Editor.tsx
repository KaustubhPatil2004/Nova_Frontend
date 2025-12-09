import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Paper, Box, Typography, Button, Dialog, DialogTitle, DialogActions, IconButton, TextField, Divider, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { actionSteps, Locators, Parameter, TestCommands } from "@/types/testAction.types";
import { AutoWidthInput } from "../common/AutoWidthInput";
import { updateAction } from "@/api/testAction.api";
import { toast } from "react-toastify";
import { ReplayRounded, Settings } from "@mui/icons-material";
import ActionParameterModal from "./ActionParameterModal";

interface EditorProps {
    testCommands: TestCommands[];
    locators?: Locators;
    existingSteps?: actionSteps[];
    actionId?: string;
    context: string;
    reloadLocators: () => Promise<void>;
    actionName: string;
    actionParameters?: Parameter[] | [];
}

interface StepParameter {
    name: string;
    type: "CUSTOM" | "PARAMETER" | "DEFAULT";
    value: string;
}

interface StepData {
    id: string;
    number: number;
    text: string;
    completed: boolean;
    action: TestCommands | null;
    parameters: StepParameter[];
}


export default function Editor({ testCommands, locators, existingSteps, actionId, context, reloadLocators, actionName, actionParameters }: EditorProps) {
    const [steps, setSteps] = useState<StepData[]>([]);
    const [deleteIdx, setDeleteIdx] = useState<number | null>(null);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
    const [highlightIndex, setHighlightIndex] = useState<number>(-1);
    const [activeInput, setActiveInput] = useState<{ stepIdx: number; paramName?: string } | null>(null);
    const [suggestionBoxPosition, setSuggestionBoxPosition] = useState<"bottom" | "top">("bottom");
    const [actionNameValue, setActionNameValue] = useState<string>("");
    const [actionParameterModalOpen, setActionParameterModalOpen] = useState<boolean>(false);
    const [actionParametersState, setActionParameters] = useState<Parameter[] | []>(actionParameters || []);
    const [customParamModalOpen, setCustomParamModalOpen] = useState(false);
    const [currentParamIdx, setCurrentParamIdx] = useState<{ stepIdx: number; paramIdx: number } | null>(null);
    const [selectedActionParameterName, setSelectedActionParameterName] = useState<string>("");
    const [currentParamName, setCurrentParamName] = useState<string | null>(null);


    const getTextWidth = (text: string, font: string = "13px monospace") => {
        const span = document.createElement("span");
        span.style.visibility = "hidden";
        span.style.position = "fixed";
        span.style.font = font;
        span.textContent = text || " ";
        document.body.appendChild(span);
        const width = span.offsetWidth + 16; // add padding
        document.body.removeChild(span);
        return width;
    }


    useLayoutEffect(() => {
        if (showSuggestions && activeInput) {
            const currentStep = steps[activeInput.stepIdx];
            const inputId = activeInput.paramName
                ? `param-input-${activeInput.stepIdx}-${currentStep?.action?.parameters?.findIndex(p => p.name === activeInput.paramName)}`
                : `step-input-${activeInput.stepIdx}`;
            const inputElem = document.getElementById(inputId);
            if (inputElem) {
                const rect = inputElem.getBoundingClientRect();
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                const boxHeight = 200; // maxHeight of suggestion box
                if (spaceBelow < boxHeight && spaceAbove > boxHeight) {
                    setSuggestionBoxPosition("top");
                    // setSuggestionBoxOffset(rect.height + 8); // 8px gap
                } else {
                    setSuggestionBoxPosition("bottom");
                    // setSuggestionBoxOffset(rect.height + 8); // 8px gap
                }
            }
        }
    }, [showSuggestions, activeInput, suggestions.length, steps]);


    useLayoutEffect(() => {
        if (showSuggestions && activeInput) {
            const currentStep = steps[activeInput.stepIdx];
            const inputId = activeInput.paramName
                ? `param-input-${activeInput.stepIdx}-${currentStep?.action?.parameters?.findIndex(p => p.name === activeInput.paramName)}`
                : `step-input-${activeInput.stepIdx}`;
            const inputElem = document.getElementById(inputId);
            if (inputElem) {
                const rect = inputElem.getBoundingClientRect();
                const spaceBelow = window.innerHeight - rect.bottom;
                const boxHeight = 200; // maxHeight of suggestion box
                setSuggestionBoxPosition(spaceBelow < boxHeight ? "top" : "bottom");
            }
        }
    }, [showSuggestions, activeInput, suggestions.length]);



    const containerRef = useRef<HTMLDivElement>(null);
    const hasInitialized = useRef(false);


    // Load existing steps or start with one empty step
    useEffect(() => {
        if (hasInitialized.current) return;
        // if (!existingSteps || existingSteps.length === 0) return;
        if (!testCommands || testCommands.length === 0) return;
        hasInitialized.current = true;
        console.log('existingSteps', existingSteps);
        if (existingSteps && existingSteps.length > 0) {
            setSteps(existingSteps.map((s, idx) => ({
                id: `${Date.now()}-${idx}`,
                number: idx + 1,
                text: s.action,
                completed: true,
                action: testCommands.find(cmd => cmd.action === s.action) || null,
                parameters: (s.parameters ?? []).map(p => ({
                    name: p.value.name,
                    type: p.value.type || "CUSTOM",
                    value: p.value.value || ""
                }))
            })));
        } else {
            setSteps([{
                id: `${Date.now()}-0`,
                number: 1,
                text: "",
                completed: false,
                action: null,
                parameters: []
            }]);
        }
        setActionNameValue(actionName);
    }, [existingSteps, testCommands]);

    useEffect(() => {
        console.log("Existing steps with param", steps);
    }, [steps])
    // Suggestion logic
    const getActionSuggestions = (query: string) =>
        testCommands.filter(cmd =>
            cmd.action.toLowerCase().includes(query.toLowerCase()) ||
            (cmd.description && cmd.description.toLowerCase().includes(query.toLowerCase()))
        );

    const getLocatorSuggestions = (query: string) =>
        locators?.locators?.filter(l =>
            l.locatorName.toLowerCase().includes(query.toLowerCase())
        ) || [];

    // Step input handlers
    const handleStepInput = (idx: number, value: string) => {
        setSteps(prev => {
            const updated = [...prev];
            updated[idx].text = value;
            updated[idx].action = null;
            updated[idx].completed = false;
            updated[idx].parameters = [];
            return updated;
        });
        setActiveInput({ stepIdx: idx });
        setSuggestions(getActionSuggestions(value));
        setShowSuggestions(!!value.trim());
        setHighlightIndex(-1);
    };

    const handleActionSelect = (idx: number, action: TestCommands) => {
        setSteps(prev => {
            const updated = [...prev];
            updated[idx].text = action.action;
            updated[idx].action = action;
            updated[idx].completed = false;
            updated[idx].parameters = [];
            return updated;
        });
        setShowSuggestions(false);
        setHighlightIndex(-1);
        // Focus first parameter if any
        if (action.parameters && action.parameters.length > 0) {
            setTimeout(() => {
                const paramInput = document.getElementById(`param-input-${idx}-0`) as HTMLInputElement;
                paramInput?.focus();
                setActiveInput({ stepIdx: idx, paramName: action.parameters ? Object.keys(action.parameters[0])[0] : undefined });
            }, 0);
        }
    };

    const handleParamInput = (idx: number, paramName: string, value: string) => {
        setSteps(prev => {
            const updated = [...prev];
            const parameters = updated[idx].parameters || [];
            const paramIndex = parameters.findIndex(p => p.name === paramName);
            if (paramIndex === -1) {
                // Add new parameter
                parameters.push({ name: paramName, type: "CUSTOM", value });
            } else {
                // Update existing parameter
                parameters[paramIndex].value = value;
                parameters[paramIndex].type = "CUSTOM"; // Mark as custom on input
            }
            updated[idx].parameters = parameters;
            return updated;
        });
        setActiveInput({ stepIdx: idx, paramName });
        // Show locator suggestions if param is locator
        const action = steps[idx].action;
        const paramDef = action?.parameters?.find(p => p.name === paramName);
        console.log('value', paramDef);
        console.log('paramDef', paramDef?.name === "locator");
        console.log('paramDef value', value);
        if (paramDef?.name === "locator") {
            setSuggestions(getLocatorSuggestions(value));
            setShowSuggestions(!!value.trim());
            setHighlightIndex(-1);
        } else {
            setShowSuggestions(false);
        }
    };

    const handleLocatorSelect = (idx: number, paramName: string, locator: string) => {
        setSteps(prev => {
            const updated = [...prev];
            const parameters = updated[idx].parameters || [];
            const paramIndex = parameters.findIndex(p => p.name === paramName);
            if (paramIndex === -1) {
                // Add new parameter
                parameters.push({ name: paramName, type: "CUSTOM", value: locator });
            }
            else {
                // Update existing parameter
                parameters[paramIndex].value = locator;
                parameters[paramIndex].type = "CUSTOM"; // Mark as custom on selection
            }
            updated[idx].parameters = parameters;
            return updated;
        });
        setShowSuggestions(false);
        setHighlightIndex(-1);
    };

    // Keyboard navigation for suggestions
    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLInputElement>,
        idx: number,
        paramName?: string
    ) => {
        if (!showSuggestions || suggestions.length === 0) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
        }
        if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
        }
        if (e.key === "Enter") {
            e.preventDefault();
            if (highlightIndex >= 0) {
                if (!paramName) {
                    const selectedAction = suggestions[highlightIndex];
                    handleActionSelect(idx, selectedAction);
                    // If action has no parameters, insert new step after current
                    if (!selectedAction.parameters || selectedAction.parameters.length === 0) {
                        setSteps(prev => {
                            const newStep = {
                                id: `${Date.now()}-${prev.length}`,
                                number: 0, // will be re-indexed below
                                text: "",
                                completed: false,
                                action: null,
                                parameters: []
                            };
                            const updated = [
                                ...prev.slice(0, idx + 1),
                                newStep,
                                ...prev.slice(idx + 1)
                            ].map((step, i) => ({ ...step, number: i + 1 }));
                            return updated;
                        });
                        setTimeout(() => {
                            const input = document.getElementById(`step-input-${idx + 1}`) as HTMLInputElement;
                            input?.focus();
                        }, 0);
                    }
                } else {
                    handleLocatorSelect(idx, paramName, suggestions[highlightIndex].locatorName);
                }
            }
        }
        if (e.key === "Escape") {
            setShowSuggestions(false);
            setHighlightIndex(-1);
        }
    };

    // Add new step when last param is entered
    const handleParamEnter = (idx: number, paramIdx: number) => {
        const action = steps[idx].action;
        console.log('handleParamEnter', { action, paramIdx, idx, steps });
        console.log('action parameters', action?.parameters);
        console.log('action parameters length', action?.parameters?.length);
        if (action && paramIdx === (action.parameters?.length || 1) - 1) {
            setSteps(prev => {
                const newStep = {
                    id: `${Date.now()}-${prev.length}`,
                    number: 0, // will be re-indexed below
                    text: "",
                    completed: false,
                    action: null,
                    parameters: []
                };
                // Insert new step after current index
                const updated = [
                    ...prev.slice(0, idx + 1),
                    newStep,
                    ...prev.slice(idx + 1)
                ].map((step, i) => ({ ...step, number: i + 1 }));
                return updated;
            });
            setTimeout(() => {
                const input = document.getElementById(`step-input-${idx + 1}`) as HTMLInputElement;
                input?.focus();
            }, 0);
        }
    };

    // Delete logic
    const handleDeleteStep = (idx: number) => setDeleteIdx(idx);
    const confirmDelete = () => {
        if (deleteIdx !== null) {
            setSteps(prev =>
                prev.filter((_, i) => i !== deleteIdx)
                    .map((step, i) => ({ ...step, number: i + 1 }))
            );
            setDeleteIdx(null);
        }
    };
    const cancelDelete = () => setDeleteIdx(null);

    // Export/save logic
    const saveAction = async () => {
        const allSteps = steps.filter(s => s.text.trim());
        if (allSteps.length === 0) {
            alert('No test steps to export!');
            return;
        }
        console.log('Saving action with steps:', allSteps);
        const testData = {
            id: actionId || undefined,
            actionName: actionNameValue,
            context: context,
            description: "",
            steps: allSteps.map(s => {
                const cleanedParameters: { name: string; type?: string; value: string }[] = s.parameters;
                return {
                    stepOrder: s.number,
                    action: s.action?.action || s.text.trim(),
                    actionId: s.action?.actionId,
                    parameters: cleanedParameters,
                    timestamp: new Date().toISOString()
                };
            }),
            modifiedAt: new Date().toISOString(),
            totalSteps: allSteps.length,
            parameters: actionParametersState
        };
        console.log('Prepared test data for saving:', testData);
        const response = await updateAction(testData);
        if (response.status !== 200 && response.status !== 201) {
            toast.error('Failed to save action!');
        } else {
            toast.success('Action saved successfully!');
        }
    };

    const updateParameters = (newParams: Parameter[]) => {
        console.log('Updated parameters:', newParams);
        setActionParameters(newParams);
    }


    // Render
    return (
        <Paper elevation={3} sx={{ height: '97.5vh', overflowY: 'auto', p: 2 }}>
            <Box
                sx={{
                    display: "flex",
                    mb: 0,
                    alignItems: "center",
                    alignContent: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1,
                    pb: 1
                }}
            >
                <TextField
                    id="actionName"
                    label="Action Name"
                    variant="outlined"
                    size="small"
                    sx={{ width: "max-content", '& .MuiInputBase-root': { height: '32px', fontSize: '0.85rem' } }}
                    defaultValue={actionNameValue}
                    value={actionNameValue}
                    onChange={(e) => { setActionNameValue(e.target.value) }}
                />
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Button
                        variant="outlined"
                        startIcon={<Settings />}
                        sx={{
                            textTransform: "none",
                            color: "#7C3AED",
                            "&:hover": {
                                backgroundColor: "rgba(124, 58, 237, 0.1)"
                            },
                            height: "32px",
                        }}
                        onClick={() => setActionParameterModalOpen(!actionParameterModalOpen)}
                    >
                        Parameters
                    </Button>
                    <Tooltip title="Reload Locators">
                        <IconButton size="small" onClick={async () => { await reloadLocators() }}>
                            <ReplayRounded sx={{ color: "black" }} />
                        </IconButton>
                    </Tooltip>
                    <Button variant="contained" sx={{ backgroundColor: "#1bba5d" }} onClick={saveAction}>
                        <Typography
                            sx={{
                                fontWeight: 600,
                                fontSize: "13px",
                                color: "#ffffffff",
                                textTransform: "none"
                            }}
                        >
                            Save Action
                        </Typography>
                    </Button>
                </Box>
            </Box>
            <Divider sx={{ border: "1px solid #eee" }} />
            <Box ref={containerRef}>
                {steps.map((step, idx) => (
                    <Box
                        key={step.id}
                        className={`test-step${step.completed ? " completed" : ""}`}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            borderRadius: 1,
                            p: 1,
                            background: step.completed ? "transparent" : "transparent",
                            transition: "background 0.2s",
                            position: "relative",
                            flexWrap: "wrap",
                            alignContent: "flex-start",
                            height: "2rem",
                            mt: "0.3rem",
                            pb: "0.4rem"
                        }}
                    >
                        <Box className="step-number" sx={{ minWidth: 20, color: "#a5a5a5ff", fontSize: "13px", fontWeight: 500, pr: 1, backgroundColor: "#ffffff00" }}>{step.number}.</Box>
                        <Box sx={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 0 }} onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#c6e6f96c";
                        }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = step.completed ? "transparent" : "transparent";
                            }}>
                            <input
                                id={`step-input-${idx}`}
                                className="step-input action-input"
                                style={{
                                    background: "rgba(255, 255, 255, 0)",
                                    border: "1px solid rgba(255, 255, 255, 0)",
                                    color: "#000000ff",
                                    fontSize: "13px",
                                    outline: "none",
                                    width: getTextWidth(step.text),
                                    fontFamily: "monospace",
                                    minWidth: step.text ? getTextWidth(step.text) : "200px"
                                }}
                                value={step.text}
                                placeholder="Start typing action name..."
                                onChange={e => handleStepInput(idx, e.target.value)}
                                onFocus={() => setActiveInput({ stepIdx: idx })}
                                onKeyDown={e => handleKeyDown(e, idx)}
                                autoComplete="off"
                            />
                            {/* Action suggestions */}
                            {showSuggestions && activeInput?.stepIdx === idx && !activeInput?.paramName && suggestions.length > 0 && (
                                <Box
                                    className="suggestion-box"
                                    sx={{
                                        position: "absolute",
                                        left: 100,
                                        right: 0,
                                        ...(suggestionBoxPosition === "bottom"
                                            ? { mt: 5 }
                                            : { mb: 4 }),
                                        background: "#f3f3f3ff",
                                        border: "1px solid #9c9595ff",
                                        borderRadius: "6px",
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                                        maxHeight: "200px",
                                        maxWidth: "500px",
                                        width: "300px",
                                        overflowY: "auto",
                                        zIndex: 1000,
                                    }}
                                >
                                    {suggestions.map((s, i) => (
                                        <Box
                                            key={s.action}
                                            className={`suggestion-item${i === highlightIndex ? " highlighted" : ""}`}
                                            sx={{
                                                px: 2, py: 1, fontSize: "13px", cursor: "pointer", fontFamily: "monospace",
                                                background: i === highlightIndex ? "rgba(33,150,243,0.2)" : "transparent",
                                                color: i === highlightIndex ? "#000000ff" : "#000000ff"
                                            }}
                                            onMouseDown={() => handleActionSelect(idx, s)}
                                            onMouseOver={() => setHighlightIndex(i)}
                                        >
                                            {s.action} <span style={{ color: "#888", fontSize: "13px" }}>- {s.description}</span>
                                        </Box>
                                    ))}
                                </Box>
                            )}
                            {/* Parameter inputs */}
                            {step.action && step.action.parameters && (
                                // <Box sx={{ display: "flex", gap: 1, mt: 0, flexWrap: "wrap"}}>
                                // Double click on non locator param to open Step parameter selector modal
                                // Single click and type to edit locator param with suggestions
                                <>
                                    {step.action.parameters.map((param, pIdx) => {
                                        const isLocator = param.name === "locator";
                                        const value = step.parameters.find(p => p.name === param.name)?.value || "";
                                        const isCustom = step.parameters.find(p => p.name === param.name)?.type === "CUSTOM";
                                        return (
                                            <Box key={param.name} sx={{ display: "flex", alignItems: "center", gap: 0 }}>
                                                <AutoWidthInput
                                                    id={`param-input-${idx}-${pIdx}`}
                                                    className="step-input parameter-input locator-input"
                                                    placeholder={param.description || param.name}
                                                    value={`${value}`}
                                                    onChange={(e) => handleParamInput(idx, param.name, e.target.value)}
                                                    onFocus={() => {
                                                        setActiveInput({ stepIdx: idx, paramName: param.name });
                                                        if (isLocator) setSuggestions(getLocatorSuggestions(value));
                                                    }}
                                                    onDoubleClick={() => {
                                                        setActiveInput({ stepIdx: idx, paramName: param.name });
                                                        if (isLocator) {
                                                            setSuggestions(getLocatorSuggestions(value));
                                                        } else {
                                                            setCurrentParamIdx({ stepIdx: idx, paramIdx: pIdx });
                                                            setCurrentParamName(param.name); // <-- store param name
                                                            setCustomParamModalOpen(true);
                                                            // After closing modal in Save and Cancel handlers
                                                            document.activeElement instanceof HTMLElement && document.activeElement.blur();
                                                        }
                                                    }}
                                                    style={{
                                                        background: isLocator ? "rgba(33, 149, 243, 0)" : "rgba(76, 175, 79, 0)",
                                                        border: isLocator ? "0px solid rgba(33,150,243,0.3)" : "0px solid rgba(76,175,80,0.3)",
                                                        borderRadius: "4px",
                                                        color: isLocator ? "#90caf9" : isCustom ? "#a5d6a7" : "#d6a5a5ff",
                                                        fontSize: "13px",
                                                        fontFamily: "monospace",
                                                        marginRight: "4px",
                                                        width: "auto",
                                                        flex: "1 1 auto",
                                                        marginLeft: "1px",
                                                        padding: activeInput?.stepIdx === idx && activeInput?.paramName === param.name ? "4px 4px" : "0px 4px",
                                                    }}
                                                    onKeyDown={e => {
                                                        handleKeyDown(e, idx, param.name);
                                                        if (e.key === "Enter") handleParamEnter(idx, pIdx);
                                                    }}
                                                    autoComplete="off"
                                                />

                                                {/* Locator suggestions */}
                                                {showSuggestions && activeInput?.stepIdx === idx && activeInput?.paramName === param.name && isLocator && suggestions.length > 0 && (
                                                    <Box className="suggestion-box" sx={{
                                                        position: "absolute",
                                                        mt: 1,
                                                        background: "#fafafaff",
                                                        border: "1px solid #444",
                                                        borderRadius: "6px",
                                                        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                                                        maxHeight: "150px",
                                                        overflowY: "auto",
                                                        zIndex: 1000,
                                                    }}>
                                                        {suggestions.map((loc, i) => (
                                                            <Box
                                                                key={loc.locatorName}
                                                                className={`suggestion-item${i === highlightIndex ? " highlighted" : ""}`}
                                                                sx={{
                                                                    px: 2, py: 1, fontSize: "13px", cursor: "pointer", fontFamily: "monospace",
                                                                    background: i === highlightIndex ? "rgba(33,150,243,0.2)" : "transparent",
                                                                    color: i === highlightIndex ? "#90caf9" : "#06790aff"
                                                                }}
                                                                onMouseDown={() => handleLocatorSelect(idx, param.name, loc.locatorName)}
                                                                onMouseOver={() => setHighlightIndex(i)}
                                                            >
                                                                {loc.locatorName}
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                    {/* // </Box> */}
                                </>
                            )}
                        </Box>
                        {/* Delete button */}
                        {steps.length > 1 && (
                            <IconButton size="small" color="error" onClick={() => handleDeleteStep(idx)}>
                                <DeleteIcon sx={{ fontSize: "18px", fontFamily: "monospace" }} />
                            </IconButton>
                        )}
                    </Box>
                ))}
            </Box>
            {/* Delete confirmation dialog */}
            <Dialog open={deleteIdx !== null} onClose={cancelDelete}>
                <DialogTitle>
                    {`Delete statement #${deleteIdx !== null ? steps[deleteIdx].number : ""}?`}
                </DialogTitle>
                <DialogActions>
                    <Button onClick={cancelDelete}>No</Button>
                    <Button color="error" onClick={confirmDelete}>Yes</Button>
                </DialogActions>
            </Dialog>

            {/* Action Parameter Modal */}
            <ActionParameterModal
                open={actionParameterModalOpen}
                onClose={() => setActionParameterModalOpen(false)}
                ariaLabelledby="action-parameter-modal-title"
                ariaDescribedby="action-parameter-modal-description"
                onAddNewParameter={() => { console.log("Add new parameter") }}
                existingParameters={actionParametersState || []}
                onParameterSave={updateParameters}
            />

            {/* Step parameter selector */}

            <Dialog open={customParamModalOpen} onClose={() => setCustomParamModalOpen(false)}>
                <DialogTitle sx={{ fontSize: 16, fontWeight: 600, pb: 1 }}>Select Parameter Value</DialogTitle>
                <Box sx={{ px: 3, py: 2 }}>
                    <Typography sx={{ fontSize: 13, mb: 1 }}>Choose an existing parameter or enter a custom value:</Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {/* Radio buttons for existing parameters */}
                        {actionParametersState.map((ap) => {
                            if((currentParamName==="variableName" && ap.paramType!=="input") || (currentParamName!=="variableName"))return (
                                <Box key={ap.name} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <input
                                        type="radio"
                                        id={`param-radio-${ap.name}`}
                                        name="paramChoice"
                                        checked={selectedActionParameterName === ap.name}
                                        onChange={() => setSelectedActionParameterName(ap.name)}
                                        style={{ accentColor: "#7C3AED", width: 16, height: 16 }}
                                    />
                                    <label htmlFor={`param-radio-${ap.name}`} style={{ fontSize: 13, cursor: "pointer" }}>
                                        {ap.name} | <b>{ap.paramType}</b>
                                    </label>
                                </Box>
                            )
                        })}
                    </Box>
                </Box>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        variant="contained"
                        size="small"
                        sx={{ textTransform: "none", background: "#7C3AED", color: "#fff", minWidth: 80 }}
                        onClick={() => {
                            if (currentParamIdx && currentParamName) {
                                setSteps(prev => {
                                    const updated = [...prev];
                                    const paramArr = updated[currentParamIdx.stepIdx].parameters;
                                    const paramIdx = paramArr.findIndex(p => p.name === currentParamName);

                                    if (paramIdx !== -1) {
                                        // Update existing parameter
                                        paramArr[paramIdx].value = selectedActionParameterName;
                                        paramArr[paramIdx].type = "PARAMETER";
                                    } else {
                                        // Add new parameter
                                        paramArr.push({
                                            name: currentParamName,
                                            value: selectedActionParameterName,
                                            type: "PARAMETER"
                                        });
                                    }
                                    updated[currentParamIdx.stepIdx].parameters = paramArr;
                                    return updated;
                                });
                                console.log('Saved Steps', steps);
                            }
                            setCustomParamModalOpen(false);
                            setSelectedActionParameterName("");
                        }}
                    >
                        Save
                    </Button>
                    <Button
                        variant="text"
                        size="small"
                        sx={{ textTransform: "none", minWidth: 60 }}
                        onClick={() => {
                            setCustomParamModalOpen(false);
                            setSelectedActionParameterName("");
                        }}
                    >
                        Cancel
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
}