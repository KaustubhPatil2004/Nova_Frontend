import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { Paper, Box, Typography, Button, Dialog, DialogTitle, DialogActions, IconButton, TextField, Divider, Tooltip, CircularProgress } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ExpandMore, ExpandLess, PlayCircleOutline, DragIndicator } from "@mui/icons-material";
import { actionSteps, Locators, Parameter, TestCommands, EditorStep, StatementType, StatementBlock, StepParameter, StatementCondition, LoopConfig, ConditionAction, ComparisonOperator, StepExecutionResult } from "@/types/testAction.types";
import { AutoWidthInput } from "../common/AutoWidthInput";
import { exportActionApi, updateAction } from "@/api/testAction.api";
import { toast } from "react-toastify";
import { ReplayRounded, Settings } from "@mui/icons-material";
import ActionParameterModal from "./ActionParameterModal";
import { STATEMENT_CONFIGS } from "@/config/statementConfig";
import ConditionBuilderModal from "./ConditionBuilderModal";
import LoopConfigModal from "./LoopConfigModal";
import AddApiModal from "./AddApiModal";
import { addTestApi } from "@/api/testApi.api";
import { ApiResponse } from "@/utils/api-client";
import { TestApiResponse } from "@/types/testApi.types";
import SetParameterModal from "./SetParameterModal";
import FileUploadModal from "./FileUploadModal";
import { uploadFile } from "@/api/files.api";
import { getGlobalProperties } from "@/api/globalProperties.api";
import { GlobalProperty } from "@/types/globalProperty";
import { closestCenter, defaultDropAnimationSideEffects, DndContext, DragEndEvent, DragOverlay, MeasuringStrategy } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from '@dnd-kit/utilities';

const getMethodColor = (method: string): string => {
    switch (method?.toUpperCase()) {
        case 'GET':
            return "#10b981"; // Green
        case 'POST':
            return "#3b82f6"; // Blue
        case 'PUT':
            return "#f59e0b"; // Orange
        case 'DELETE':
            return "#ef4444"; // Red
        case 'PATCH':
            return "#8b5cf6"; // Purple
        case 'HEAD':
            return "#6b7280"; // Gray
        case 'OPTIONS':
            return "#06b6d4"; // Cyan
        default:
            return "#6b7280"; // Default gray
    }
};

interface EditorProps {
    testCommands: TestCommands[];
    locators?: Locators;
    existingSteps?: actionSteps[];
    actionId?: string;
    context: string;
    reloadLocators: () => Promise<void>;
    actionName: string;
    actionParameters?: Parameter[] | [];
    conditionActions: ConditionAction[];
    comparisonOperators: ComparisonOperator[];
    testApis: TestApiResponse[];
    runStep: (step: any, testActionParameter: any) => void;
    stepExecutionResult?: StepExecutionResult | null;
    newActionStep?: actionSteps;
}

export default function Editor({ testCommands, locators, existingSteps, actionId, context, reloadLocators, actionName, actionParameters, conditionActions, comparisonOperators, testApis, runStep, stepExecutionResult, newActionStep }: EditorProps) {
    const [steps, setSteps] = useState<EditorStep[]>([]);
    const [deleteIdx, setDeleteIdx] = useState<number | null>(null);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
    const [highlightIndex, setHighlightIndex] = useState<number>(-1);
    const [activeInput, setActiveInput] = useState<{ stepIdx: number; paramName?: string } | null>(null);
    const [actionNameValue, setActionNameValue] = useState<string>("");
    const [actionParameterModalOpen, setActionParameterModalOpen] = useState<boolean>(false);
    const [addApiModalOpen, setAddApiModalOpen] = useState<boolean>(false);
    const [actionParametersState, setActionParameters] = useState<Parameter[] | []>(actionParameters || []);
    const [actionParamterForStepRunner, setActionParamterForStepRunner] = useState<Parameter[] | []>([]);
    const [customParamModalOpen, setCustomParamModalOpen] = useState(false);
    const [currentParamIdx, setCurrentParamIdx] = useState<{ stepIdx: number; paramIdx: number } | null>(null);
    const [selectedActionParameterName, setSelectedActionParameterName] = useState<string>("");
    const [currentParamName, setCurrentParamName] = useState<string | null>(null);
    const [addParameterModalOpen, setAddParameterModalOpen] = useState(false); // Add this state
    const [runningStepId, setRunningStepId] = useState<string | null>(null);
    const [fileUploadModal, setFileUploadModal] = useState<boolean>(false);
    const [globalProperties, setGlobalProperties] = useState<GlobalProperty[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0, maxHeight: 200 });
    const suggestionDebounceRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            // Check if click is outside suggestion box and input fields
            const target = e.target as HTMLElement;
            const isSuggestionBox = target.closest('.suggestion-box-overlay');
            const isInputField = target.closest('.step-input') || target.closest('.parameter-input');
            
            if (!isSuggestionBox && !isInputField && showSuggestions) {
                setShowSuggestions(false);
                setHighlightIndex(-1);
            }
        };

        const handleEscapeKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && showSuggestions) {
                setShowSuggestions(false);
                setHighlightIndex(-1);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscapeKey);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscapeKey);
        };
    }, [showSuggestions]);


    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = steps.findIndex((s) => s.id === active.id);
        let newIndex = steps.findIndex((s) => s.id === over.id);

        // Prevent moving collapsed statements
        if (steps[oldIndex].stepType === "STATEMENT" && steps[oldIndex].statement?.expanded === false) {
            toast.warn("Cannot move a collapsed statement. Please expand the statement first.");
            return;
        }

        // Adjust the newIndex if target is moved below a closed statement block
        if (steps[newIndex].stepType === "STATEMENT" && steps[newIndex].statement?.expanded === false) {
            let isUpdated = false;
            for (let i = newIndex + 1; i < steps.length; i++) {
                if (steps[i].depth === steps[newIndex].depth) {
                    newIndex = i - 1;
                    isUpdated = true;
                    break;
                }
            }
            if (!isUpdated) {
                newIndex = steps.length - 1;
            }
        }

        // Reorder steps
        const reordered = arrayMove(steps, oldIndex, newIndex).map(
            (step, idx) => ({
                ...step,
                position: idx + 1,
            })
        );

        const stepDiff = newIndex - oldIndex;
        let currentStepDepthAfterMovement;
        // Determine new depth for moved step
        if (newIndex === 0)
            currentStepDepthAfterMovement = 0;
        else if (reordered[newIndex - 1].stepType === "STATEMENT" && reordered[newIndex - 1].statement?.expanded) {
            // if(reordered[newIndex].stepType !== "STATEMENT")
            if (stepDiff < 0 || reordered[newIndex].stepType !== "STATEMENT")
                currentStepDepthAfterMovement = reordered[newIndex - 1].depth + 1;
            else
                currentStepDepthAfterMovement = reordered[newIndex - 1].depth;
        }
        else if ((reordered[newIndex - 1].depth !== reordered[oldIndex].depth && isStepVisible(newIndex - 1)) || (reordered[newIndex].stepType === "STATEMENT" && reordered[newIndex + 1].stepType === "STATEMENT")) {
            currentStepDepthAfterMovement = reordered[newIndex - 1].depth;
        }
        else if (reordered[newIndex].stepType !== "STATEMENT") {
            currentStepDepthAfterMovement = reordered[oldIndex].depth;
        }
        else {
            currentStepDepthAfterMovement = reordered[newIndex].depth;
        }

        // Reshuffle step number for steps are in between old and new index
        reordered.map((step => {
            // Move step upward
            if (stepDiff > 0 && step.number > oldIndex + 1 && step.number <= newIndex + 1) {
                step.number = step.number - 1;
            }// Move step downward
            else if (stepDiff < 0 && step.number < oldIndex + 1 && step.number >= newIndex + 1) {
                step.number = step.number + 1;
            }// Update Current step
            else if (step.number === oldIndex + 1) {
                step.number += stepDiff;
                step.depth = currentStepDepthAfterMovement;
            }
        }))
        // Final step setup for statement movement

        if (reordered[newIndex].stepType === "STATEMENT") {
            if (stepDiff < 0) {
                for (let i = oldIndex; i > newIndex; i--) {
                    reordered[i].depth += 1;
                }
            } else {
                for (let i = oldIndex; i < newIndex; i++) {
                    reordered[i].depth -= 1;
                }
            }
        }
        setSteps(reordered);
    };

    useEffect(() => {
        if (newActionStep) {
            const newEditorStep: EditorStep = {
                id: crypto.randomUUID(),
                number: steps.length + 1,
                stepType: "ACTION",
                depth: 0,
                text: newActionStep.action || "",
                action: testCommands.find(cmd => cmd.action === newActionStep.action) || null,
                parameters: newActionStep.parameters
            };
            setSteps(prev => [...prev, newEditorStep]);
        }
    }, [newActionStep]);


    useEffect(() => {
        if (stepExecutionResult) {
            // Clear the running state when we receive execution results
            setRunningStepId(null);

            // Update the specific step's execution state
            setSteps(prev => prev.map(step => {
                if (step.number === stepExecutionResult.stepOrder) {
                    return {
                        ...step,
                        executionStatus: stepExecutionResult.success ? 'success' : 'error',
                        executionError: stepExecutionResult.error
                    };
                }
                return step;
            }));
        }
    }, [stepExecutionResult]);
    // Fetch All Global Properties on load
    useEffect(() => {
        const fetchGlobalProperties = async () => {
            try {
                const response = await getGlobalProperties();
                if (response.data) {
                    setGlobalProperties(response.data.data);
                }
            } catch (err) {
                toast.error('Failed to fetch Global Properties');
            }
        };
        fetchGlobalProperties();
    }, []);

    // New state for statements
    const [statementModalOpen, setStatementModalOpen] = useState(false);
    const [conditionBuilderOpen, setConditionBuilderOpen] = useState(false);
    const [activeStatementConfig, setActiveStatementConfig] = useState<{
        stepIdx: number;
        statementType: StatementType;
    } | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const hasInitialized = useRef(false);

    const exportAction = async () => {
        try {
            const response = await exportActionApi(actionId!);
            if (response.data.statusCode >= 400) {
                toast.error('Failed to export action');
            } else {
                const blob = new Blob([JSON.stringify(response.data.data)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${actionNameValue || 'test-action'}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                toast.success('Action exported successfully');
            }
        } catch (err) {
            toast.error('Failed to export action');
        }
    }

    const getTextWidth = (text: string, font: string = "13px monospace") => {
        const span = document.createElement("span");
        span.style.visibility = "hidden";
        span.style.position = "fixed";
        span.style.font = font;
        span.textContent = text || " ";
        document.body.appendChild(span);
        const width = span.offsetWidth + 16;
        document.body.removeChild(span);
        return width;
    }
    const handleParameterAdd = (parameters: any[]) => {
        console.log('New parameters added:', parameters);

        // Update actionParameterData with the new parameters
        let actionParameterData: any[] = [];

        // Add existing parameters
        if (actionParameters && actionParameters.length > 0 && actionParameters.some(p => p.paramType === 'input')) {
            actionParameterData = actionParameters.filter(p => p.paramType === 'input').map(p => ({
                name: p.name,
                value: p.value || ''
            }));
        }

        // Add the new parameters to the array
        parameters.forEach(parameter => {
            actionParameterData.push({
                name: parameter.name,
                value: parameter.value
            });
        });

        // Update your action parameters state if needed
        setActionParamterForStepRunner([...parameters]);

        console.log('Updated actionParameterData:', parameters);
    };

    const getStepFromSerializedSteps = (stepOrder: number, serializedSteps: any[]): any | null => {
        for (const serializedStep of serializedSteps) {
            if (serializedStep.stepOrder === stepOrder) {
                return serializedStep;
            }
            else if (serializedStep.stepType === "STATEMENT" && serializedStep.body) {
                const foundInBody = getStepFromSerializedSteps(stepOrder, serializedStep.body);
                if (foundInBody) {
                    return foundInBody;
                }
            }
        }
        return null;
    }
    const sendStepToRunner = (step: EditorStep) => () => {
        console.log('Preparing to run step from Editor:', step);
        const serialisedSteps: any = serializeSteps(steps);
        // Set this step as running
        setRunningStepId(step.id);
        const serialisedStep: any = getStepFromSerializedSteps(step.number, serialisedSteps);
        console.log('Running step from Editor:', serialisedStep);
        console.log('Action Parameters for Step Runner:', actionParamterForStepRunner);
        console.log('Condition:', (actionParamterForStepRunner.length > 0 && actionParameters && actionParameters.length > 0 && actionParameters.some(p => p.paramType === 'input')))
        if (actionParamterForStepRunner.length === 0 && actionParameters && actionParameters.length > 0 && actionParameters.some(p => p.paramType === 'input')) {
            setAddParameterModalOpen(true);
            setRunningStepId(null);
            return;
        }
        if ((actionParameters && actionParameters.length > 0 && actionParamterForStepRunner.length > 0) || (actionParameters && actionParameters.filter(p => p.paramType === 'input').length === 0)) {
            runStep(serialisedStep, actionParamterForStepRunner);
        }
    }

    // Parse existing steps from backend (supports both nested and flat formats)
    const parseExistingSteps = (existingSteps: actionSteps[], testCommands: TestCommands[]): EditorStep[] => {
        const result: EditorStep[] = [];
        let stepCounter = 0;

        const parseStep = (step: any, depth: number = 0): EditorStep[] => {
            const parsed: EditorStep[] = [];
            stepCounter++;

            if (step.stepType === "STATEMENT") {
                // Parse statement
                const statementStep: EditorStep = {
                    id: crypto.randomUUID(),
                    number: stepCounter,
                    stepType: "STATEMENT",
                    depth: depth,
                    statement: {
                        statementType: step.statementType,
                        condition: step.condition,
                        loopConfig: step.loopConfig,
                        body: [],
                        expanded: true
                    }
                };

                parsed.push(statementStep);

                // Parse body steps (nested)
                if (step.body && Array.isArray(step.body)) {
                    step.body.forEach((bodyStep: any) => {
                        const bodyParsed = parseStep(bodyStep, depth + 1);
                        parsed.push(...bodyParsed);
                    });
                }
            } else {
                // Parse action step
                const actionCmd = testCommands.find(cmd => cmd.action === step.action);

                // Parse parameters - the backend now returns direct format
                let parsedParameters: StepParameter[] = [];
                if (step.parameters && Array.isArray(step.parameters)) {
                    parsedParameters = step.parameters.map((p: any) => ({
                        name: p.name || "",
                        type: p.type || "CUSTOM",
                        value: typeof p.value === 'string' ? p.value : (p.value?.value || "")
                    })).filter((p: StepParameter) => p.name); // Remove empty parameters
                }

                const actionStep: EditorStep = {
                    id: crypto.randomUUID(),
                    number: stepCounter,
                    stepType: "ACTION",
                    depth: depth,
                    text: step.action || "",
                    completed: true,
                    action: actionCmd || null,
                    parameters: parsedParameters
                };

                parsed.push(actionStep);
            }

            return parsed;
        };

        existingSteps.forEach(step => {
            const parsedSteps = parseStep(step, 0);
            result.push(...parsedSteps);
        });

        // Re-number all steps sequentially
        return result.map((step, idx) => ({ ...step, number: idx + 1 }));
    };

    // Position suggestion box
    useLayoutEffect(() => {
        if (showSuggestions && activeInput) {
            const currentStep = steps[activeInput.stepIdx];
            const inputId = activeInput.paramName
                ? `param-input-${activeInput.stepIdx}-${currentStep?.action?.parameters?.findIndex(p => p.name === activeInput.paramName)}`
                : `step-input-${activeInput.stepIdx}`;
            const inputElem = document.getElementById(inputId);
            if (inputElem) {
                const rect = inputElem.getBoundingClientRect();
                
                // API suggestions are taller per item (~80px), others ~40px
                const itemHeight = activeInput?.paramName === "apiName" ? 80 : 40;
                const estimatedBoxHeight = Math.min(200, suggestions.length * itemHeight);
                
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                
                // Determine if we should show above or below
                const showAbove = spaceBelow < estimatedBoxHeight && spaceAbove > spaceBelow;
                
                // Calculate the actual max height based on available space
                const availableSpace = showAbove ? spaceAbove : spaceBelow;
                const actualMaxHeight = Math.min(200, availableSpace - 10); // 10px margin from edge

                if (showAbove) {
                    // Position above the input
                    setSuggestionPosition({
                        top: rect.top - actualMaxHeight,
                        left: rect.left,
                        maxHeight: actualMaxHeight
                    });
                    // setSuggestionBoxPosition("top");
                } else {
                    // Position below the input
                    setSuggestionPosition({
                        top: rect.bottom,
                        left: rect.left,
                        maxHeight: actualMaxHeight
                    });
                    // setSuggestionBoxPosition("bottom");
                }
            }
        }
    }, [showSuggestions, activeInput, suggestions.length, steps]);


    // Load existing steps or start with one empty step
    useEffect(() => {
        if (hasInitialized.current) return;
        if (!testCommands || testCommands.length === 0) return;
        hasInitialized.current = true;

        console.log('existingSteps', existingSteps);

        if (existingSteps && existingSteps.length > 0) {
            // Parse existing steps to support both old format and new format with statements
            const parsedSteps = parseExistingSteps(existingSteps, testCommands);
            setSteps(parsedSteps);
        } else {
            setSteps([{
                id: crypto.randomUUID(),
                number: 1,
                stepType: "ACTION",
                depth: 0,
                text: "",
                completed: false,
                action: null,
                parameters: []
            }]);
        }
        setActionNameValue(actionName);
    }, [existingSteps, testCommands]);

    // Function to collect iterator/item variables from parent loop statements
    const getLoopIteratorParameters = useCallback((currentStepIdx: number): Parameter[] => {
        const iteratorParams: Parameter[] = [];
        const currentDepth = steps[currentStepIdx]?.depth || 0;

        // Look backwards through steps to find parent loop statements
        // Track which depths we've found loops for to avoid duplicates and siblings
        const foundLoopDepths = new Set<number>();

        for (let i = currentStepIdx - 1; i >= 0; i--) {
            const step = steps[i];

            // Only consider steps that could be parents (depth < currentDepth)
            // and that we haven't already found a loop for at this depth
            if (step.depth < currentDepth && step.statement && !foundLoopDepths.has(step.depth)) {
                const { statementType, loopConfig } = step.statement;
                const loopStatements = ['FOR_LOOP', 'WHILE_LOOP', 'FOR_EACH'];

                if (loopStatements.includes(statementType)) {
                    // Mark this depth as having a loop found
                    foundLoopDepths.add(step.depth);

                    if (statementType === 'FOR_LOOP' && loopConfig?.iterator) {
                        iteratorParams.push({
                            name: loopConfig.iterator,
                            type: 'number',
                            paramType: 'local',
                            description: `FOR loop iterator variable`
                        });
                    }

                    if (statementType === 'FOR_EACH' && loopConfig?.itemVariable) {
                        iteratorParams.push({
                            name: loopConfig.itemVariable,
                            type: 'string',
                            paramType: 'local',
                            description: `FOR_EACH loop item variable`
                        });
                    }

                    if (statementType === 'WHILE_LOOP' && loopConfig?.iterator) {
                        iteratorParams.push({
                            name: loopConfig.iterator,
                            type: 'number',
                            paramType: 'local',
                            description: `WHILE loop iterator variable`
                        });
                    }
                }
            }
        }

        return iteratorParams;
    }, [steps]);

    // Enhanced suggestion logic - includes both actions and statements
    const getSuggestions = useCallback((query: string): any[] => {
        if (!query.trim()) return [];
        
        const lowerQuery = query.toLowerCase();
        
        const actionSuggestions = testCommands
            .filter(cmd =>
                cmd.action.toLowerCase().includes(lowerQuery) ||
                (cmd.description && cmd.description.toLowerCase().includes(lowerQuery))
            )
            .map(cmd => ({ ...cmd, isStatement: false }));

        const statementSuggestions = Object.values(STATEMENT_CONFIGS)
            .filter(stmt =>
                stmt.displayName.toLowerCase().includes(lowerQuery) ||
                stmt.description.toLowerCase().includes(lowerQuery)
            )
            .map(stmt => ({ ...stmt, isStatement: true }));

        return [...statementSuggestions, ...actionSuggestions];
    }, [testCommands]);

    const getLocatorSuggestions = useCallback((query: string) => {
        if (!query.trim()) return [];
        const lowerQuery = query.toLowerCase();
        return locators?.locators?.filter(l =>
            l.locatorName.toLowerCase().includes(lowerQuery)
        ) || [];
    }, [locators]);

    const getApiSuggestions = useCallback((query: string) => {
        if (!query.trim()) return [];
        const lowerQuery = query.toLowerCase();
        return testApis?.filter(api =>
            api.apiName.toLowerCase().includes(lowerQuery)
        ).map(api => ({ ...api, isApi: true })) || [];
    }, [testApis]);

    // Step input handlers - optimized with useCallback
    const handleStepInput = useCallback((idx: number, value: string, _depth: number = 0) => {
        setSteps(prev => {
            const updated = [...prev];
            updated[idx] = {
                ...updated[idx],
                text: value,
                action: null,
                completed: false,
                parameters: []
            };
            return updated;
        });
        setActiveInput({ stepIdx: idx });
        if (suggestionDebounceRef.current) {
            clearTimeout(suggestionDebounceRef.current);
        }
        suggestionDebounceRef.current = setTimeout(() => {
            const newSuggestions = getSuggestions(value);
            setSuggestions(newSuggestions);
            setShowSuggestions(newSuggestions.length > 0 && !!value.trim());
            setHighlightIndex(-1);
        }, 150);
    }, [getSuggestions]);

    const handleActionSelect = (idx: number, action: TestCommands) => {
        setSteps(prev => {
            const updated = [...prev];
            updated[idx].text = action.action;
            updated[idx].action = action;
            updated[idx].stepType = "ACTION";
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
                setActiveInput({ stepIdx: idx, paramName: action.parameters?.[0]?.name });
            }, 0);
        } else {
            // Insert new step after action with no parameters
            insertNewStep(idx + 1, steps[idx].depth);
        }
    };

    const handleStatementSelect = (idx: number, statementType: StatementType) => {
        console.log('Statement selected:', statementType, 'at index:', idx);
        setActiveStatementConfig({ stepIdx: idx, statementType });
        const config = STATEMENT_CONFIGS[statementType];

        setShowSuggestions(false);
        setHighlightIndex(-1);

        if (config.requiresCondition) {
            setConditionBuilderOpen(true);
        } else if (config.requiresLoopConfig) {
            setStatementModalOpen(true);
        } else {
            // Simple statements like ELSE
            insertStatement(idx, statementType, null);
        }
    };

    const handleEditStatement = (idx: number, statementType: StatementType) => {
        const config = STATEMENT_CONFIGS[statementType];
        setActiveStatementConfig({ stepIdx: idx, statementType });

        if (config.requiresCondition) {
            setConditionBuilderOpen(true);
        } else if (config.requiresLoopConfig) {
            setStatementModalOpen(true);
        } else {
            toast.info('This statement type has no editable configuration.');
        }
    };

    const handleConditionSave = (condition: StatementCondition) => {
        if (activeStatementConfig) {
            const { stepIdx, statementType } = activeStatementConfig;

            // Check if we're editing or creating
            const existingStep = steps[stepIdx];
            if (existingStep.stepType === "STATEMENT") {
                // Editing existing statement
                setSteps(prev => {
                    const updated = [...prev];
                    updated[stepIdx].statement!.condition = condition;
                    return updated;
                });
            } else {
                // Creating new statement
                insertStatement(stepIdx, statementType, { condition });
            }
        }
        setConditionBuilderOpen(false);
    };

    const handleLoopConfigSave = (loopConfig: LoopConfig) => {
        if (activeStatementConfig) {
            const { stepIdx, statementType } = activeStatementConfig;

            // Check if we're editing or creating
            const existingStep = steps[stepIdx];
            if (existingStep.stepType === "STATEMENT") {
                // Editing existing statement
                setSteps(prev => {
                    const updated = [...prev];
                    updated[stepIdx].statement!.loopConfig = loopConfig;
                    return updated;
                });
            } else {
                // Creating new statement
                insertStatement(stepIdx, statementType, { loopConfig });
            }
        }
        setStatementModalOpen(false);
    };

    const insertStatement = (idx: number, statementType: StatementType, config: any) => {
        setSteps(prev => {
            const updated = [...prev];
            const currentDepth = updated[idx].depth || 0;

            updated[idx] = {
                id: updated[idx].id,
                number: updated[idx].number,
                stepType: "STATEMENT",
                depth: currentDepth,
                statement: {
                    statementType,
                    condition: config?.condition,
                    loopConfig: config?.loopConfig,
                    body: [],
                    expanded: true
                }
            };

            // Insert empty action step inside the statement body
            const newBodyStep: EditorStep = {
                id: crypto.randomUUID(),
                number: updated[idx].number + 1,
                stepType: "ACTION",
                depth: currentDepth + 1,
                text: "",
                completed: false,
                action: null,
                parameters: []
            };

            // Insert the body step after the statement
            updated.splice(idx + 1, 0, newBodyStep);

            // Re-number all steps
            return updated.map((step, i) => ({ ...step, number: i + 1 }));
        });

        setShowSuggestions(false);

        // Focus the new body step
        setTimeout(() => {
            const input = document.getElementById(`step-input-${idx + 1}`) as HTMLInputElement;
            input?.focus();
        }, 0);
    };

    const insertNewStep = (afterIdx: number, depth: number) => {
        setSteps(prev => {
            const newStep: EditorStep = {
                id: crypto.randomUUID(),
                number: 0,
                stepType: "ACTION",
                depth: depth,
                text: "",
                completed: false,
                action: null,
                parameters: []
            };

            const updated = [
                ...prev.slice(0, afterIdx),
                newStep,
                ...prev.slice(afterIdx)
            ].map((step, i) => ({ ...step, number: i + 1 }));

            return updated;
        });

        setTimeout(() => {
            const input = document.getElementById(`step-input-${afterIdx}`) as HTMLInputElement;
            input?.focus();
        }, 0);
    };

    const handleParamInput = useCallback((idx: number, paramName: string, value: string) => {
        setSteps(prev => {
            const updated = [...prev];
            const parameters = [...(updated[idx].parameters || [])];
            const paramIndex = parameters.findIndex(p => p.name === paramName);

            if (paramIndex === -1) {
                parameters.push({ name: paramName, type: "CUSTOM", value });
            } else {
                parameters[paramIndex] = { ...parameters[paramIndex], value, type: "CUSTOM" };
            }
            updated[idx] = { ...updated[idx], parameters };
            return updated;
        });

        setActiveInput({ stepIdx: idx, paramName });
         if (suggestionDebounceRef.current) {
            clearTimeout(suggestionDebounceRef.current);
        }

        suggestionDebounceRef.current = setTimeout(() => {
            // Get action from current steps
            setSteps(currentSteps => {
                const action = currentSteps[idx]?.action;
                const paramDef = action?.parameters?.find(p => p.name === paramName);

                if (paramDef?.name === "locator") {
                    const newSuggestions = getLocatorSuggestions(value);
                    setSuggestions(newSuggestions);
                    setShowSuggestions(newSuggestions.length > 0 && !!value.trim());
                } else if (action?.actionId === "API_001" && paramDef?.name === "apiName") {
                    const newSuggestions = getApiSuggestions(value);
                    setSuggestions(newSuggestions);
                    setShowSuggestions(newSuggestions.length > 0 && !!value.trim());
                } else {
                    setShowSuggestions(false);
                }
                setHighlightIndex(-1);
                
                return currentSteps;
            });
        }, 150);
    }, [getLocatorSuggestions, getApiSuggestions]);

    // Cleanup debounce on unmount
    useEffect(() => {
        return () => {
            if (suggestionDebounceRef.current) {
                clearTimeout(suggestionDebounceRef.current);
            }
        };
    }, []);

    const handleLocatorSelect = (idx: number, paramName: string, locator: string) => {
        setSteps(prev => {
            const updated = [...prev];
            const parameters = updated[idx].parameters || [];
            const paramIndex = parameters.findIndex(p => p.name === paramName);

            if (paramIndex === -1) {
                parameters.push({ name: paramName, type: "CUSTOM", value: locator });
            } else {
                parameters[paramIndex].value = locator;
                parameters[paramIndex].type = "CUSTOM";
            }
            updated[idx].parameters = parameters;
            return updated;
        });

        setShowSuggestions(false);
        setHighlightIndex(-1);
    };

    const handleApiSelect = (idx: number, paramName: string, apiName: string) => {
        setSteps(prev => {
            const updated = [...prev];
            const parameters = updated[idx].parameters || [];
            const paramIndex = parameters.findIndex(p => p.name === paramName);

            if (paramIndex === -1) {
                parameters.push({ name: paramName, type: "API", value: apiName });
            } else {
                parameters[paramIndex].value = apiName;
                parameters[paramIndex].type = "API";
            }
            updated[idx].parameters = parameters;
            return updated;
        });

        setShowSuggestions(false);
        setHighlightIndex(-1);
    };

    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLInputElement>,
        idx: number,
        paramName?: string
    ) => {
        if (!showSuggestions || suggestions.length === 0) {
            // Handle Enter on empty line to exit statement body
            if (e.key === "Enter" && !paramName) {
                const currentStep = steps[idx];
                if (!currentStep.text?.trim() && currentStep.depth > 0) {
                    e.preventDefault();
                    // Exit from statement body - create new step at parent level
                    insertNewStep(idx + 1, currentStep.depth - 1);
                    return;
                }
            }
            return;
        }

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
                const selected = suggestions[highlightIndex];
                if (!paramName) {
                    if (selected.isStatement) {
                        handleStatementSelect(idx, selected.type);
                    } else {
                        handleActionSelect(idx, selected);
                    }
                } else {
                    // Check if it's an API suggestion
                    if (selected.isApi) {
                        handleApiSelect(idx, paramName, selected.apiName);
                    } else {
                        handleLocatorSelect(idx, paramName, selected.locatorName);
                    }
                }
            }
        }
        if (e.key === "Escape") {
            setShowSuggestions(false);
            setHighlightIndex(-1);
        }
    };

    const handleParamEnter = (idx: number, paramIdx: number) => {
        const action = steps[idx].action;
        if (action && paramIdx === (action.parameters?.length || 1) - 1) {
            insertNewStep(idx + 1, steps[idx].depth);
        }
    };

    const toggleStatementBlock = useCallback((idx: number) => {
        setSteps(prev => {
            const updated = prev.map((step, i) => {
                if (i === idx && step.statement) {
                    return {
                        ...step,
                        statement: {
                            ...step.statement,
                            expanded: !step.statement.expanded
                        }
                    };
                }
                return step;
            });
            return updated;
        });
    }, []);

    const isStepVisible = (stepIdx: number): boolean => {
        const step = steps[stepIdx];
        if (!step) return false;
        if (step.depth === 0) return true;

        // Find parent statement by looking backwards for a statement at parent depth
        const parentDepth = step.depth - 1;

        for (let i = stepIdx - 1; i >= 0; i--) {
            const prevStep = steps[i];

            // Found a statement at the immediate parent depth
            if (prevStep.stepType === "STATEMENT" && prevStep.depth === parentDepth) {
                // Check if this parent is expanded
                if (!prevStep.statement?.expanded) {
                    return false;
                }
                // Parent is expanded, recursively check if parent is visible
                if (prevStep.depth > 0) {
                    return isStepVisible(i);
                }
                return true;
            }
        }

        // No parent statement found, should be visible
        return true;
    };

    const handleDeleteStep = (idx: number) => {
        if (steps.length === 1) {
            toast.error('Cannot delete the only step!');
            return;
        }
        setDeleteIdx(idx);
    }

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

    // Serialize steps for saving (nest statements properly)
    const serializeSteps = (steps: EditorStep[]): any[] => {
        const result: any[] = [];
        let i = 0;

        const serializeStep = (step: EditorStep, currentIndex: number): { serialized: any; nextIndex: number } => {
            if (step.stepType === "ACTION") {
                return {
                    serialized: {
                        stepOrder: step.number,
                        stepType: "ACTION",
                        action: step.action?.action || step.text?.trim(),
                        actionId: step.action?.actionId,
                        parameters: step.parameters || [],
                        timestamp: new Date().toISOString()
                    },
                    nextIndex: currentIndex + 1
                };
            } else if (step.stepType === "STATEMENT") {
                // Collect all body steps (children with depth = current depth + 1)
                const bodySteps: any[] = [];
                const currentDepth = step.depth;
                let j = currentIndex + 1;

                // Collect all steps that belong to this statement's body
                while (j < steps.length && steps[j].depth > currentDepth) {
                    if (steps[j].depth === currentDepth + 1) {
                        // Direct child of this statement
                        const { serialized, nextIndex } = serializeStep(steps[j], j);
                        bodySteps.push(serialized);
                        j = nextIndex;
                    } else {
                        // Nested deeper, will be handled recursively
                        j++;
                    }
                }

                return {
                    serialized: {
                        stepOrder: step.number,
                        stepType: "STATEMENT",
                        statementType: step.statement!.statementType,
                        condition: step.statement!.condition,
                        loopConfig: step.statement!.loopConfig,
                        body: bodySteps
                    },
                    nextIndex: j
                };
            }

            return { serialized: null, nextIndex: currentIndex + 1 };
        };

        while (i < steps.length) {
            if (steps[i].depth === 0) {
                const { serialized, nextIndex } = serializeStep(steps[i], i);
                if (serialized) {
                    result.push(serialized);
                }
                i = nextIndex;
            } else {
                // Skip nested steps as they will be handled by their parent
                i++;
            }
        }

        return result;
    };

    const saveAction = async () => {
        const allSteps = steps.filter(s => s.text?.trim() || s.stepType === "STATEMENT");
        if (allSteps.length === 0) {
            toast.error('No test steps to export!');
            return;
        }

        console.log('Saving action with steps:', allSteps);

        const testData = {
            id: actionId || undefined,
            actionName: actionNameValue,
            context: context,
            description: "",
            steps: serializeSteps(allSteps),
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
    };

    const formatStatementHeader = (statement: StatementBlock): string => {
        const config = STATEMENT_CONFIGS[statement.statementType];

        switch (statement.statementType) {
            case "IF":
                if (statement.condition) {
                    return `if (${formatCondition(statement.condition)})`;
                }
                return `${config.displayName} (condition)`;
            case "ELSE_IF":
                if (statement.condition) {
                    return `else if (${formatCondition(statement.condition)})`;
                }
                return `else if (condition)`;
            case "WHILE_LOOP":
                if (statement.condition) {
                    return `while (${formatCondition(statement.condition)})`;
                }
                return `while (condition)`;
            case "FOR_LOOP":
                if (statement.loopConfig) {
                    const lc = statement.loopConfig;
                    return `for ${lc.iterator} from ${lc.start} to ${lc.end}${lc.step !== 1 ? ` step ${lc.step}` : ''}`;
                }
                return `for i from 1 to 10`;
            case "FOR_EACH":
                if (statement.loopConfig) {
                    const itemVar = statement.loopConfig.itemVariable || "item";
                    let collectionDisplay = statement.loopConfig.collection || "collection";

                    // Show different display based on collection type
                    if (statement.loopConfig.collectionType === "CUSTOM_LIST" && statement.loopConfig.collection) {
                        collectionDisplay = `[${statement.loopConfig.collection}]`;
                    } else if (statement.loopConfig.collectionType === "PARAMETER" && statement.loopConfig.collection) {
                        collectionDisplay = `{{${statement.loopConfig.collection}}}`;
                    }

                    return `for each ${itemVar} in ${collectionDisplay}`;
                }
                return `for each item in collection`;
            default:
                return config.displayName;
        }
    };

    const formatCondition = (condition: StatementCondition): string => {
        if (condition.conditions.length === 1) {
            return formatConditionItem(condition.conditions[0]);
        }
        return condition.conditions
            .map(c => formatConditionItem(c))
            .join(` ${condition.operator} `);
    };

    const formatConditionItem = (item: any): string => {
        if (item.conditionType === "ACTION") {
            const params = item.parameters?.map((p: any) => p.value).join(", ") || "";
            return `${item.negate ? "NOT " : ""}${item.action}(${params})`;
        }
        // Expression type
        if (item.comparison === "exists" || item.comparison === "not_exists") {
            return `${item.leftOperand} ${item.comparison}`;
        }
        return `${item.leftOperand} ${item.comparison} ${item.rightOperand || ""}`;
    };

    const renderStep = (step: EditorStep, idx: number) => {
        if (step.stepType === "STATEMENT") {
            return renderStatementStep(step, idx);
        }
        return renderActionStep(step, idx);
    };

    const renderStatementStep = (step: EditorStep, idx: number) => {
        const config = STATEMENT_CONFIGS[step.statement!.statementType];
        const indentPx = step.depth * 24;
        const isRunning = runningStepId === step.id;
        const isStepExecuted = stepExecutionResult?.stepOrder === step.number;
        return (
            <Box
                key={`statement-${step.id}-${idx}`}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    p: 1,
                    position: "relative",
                    ml: `${indentPx}px`,
                    borderLeft: `3px solid ${config.color}`,
                    mt: "0.3rem",
                    "&:hover": {
                        backgroundColor: "#f5f5f5"
                    },
                    "& .play-icon": { display: "none" },
                    "&:hover .step-text": { display: "none" },
                    "&:hover .play-icon": { display: "block" },
                    "& .loading-icon": { display: isRunning ? "block" : "none" }
                }}
            >
                <Tooltip title={isStepExecuted ? (stepExecutionResult.success ? "Step passed" : `Step failed with error: ${JSON.stringify(stepExecutionResult.error)}`) : "Execute step"} arrow>
                    <Box className="step-number" sx={{ minWidth: 20, color: "#a5a5a5ff", fontSize: "13px", fontWeight: 500, pr: 1 }}>
                        <span
                            className="step-text"
                            style={{
                                backgroundColor: isStepExecuted ? (stepExecutionResult.success ? "#b2f3aeff" : "#f3b2b2ff") : "transparent",
                                borderRadius: isStepExecuted ? "40px" : "0px",
                                display: isStepExecuted ? "flex" : "revert-layer",
                                width: "20px",
                                height: "20px",
                                alignContent: "center",
                                flexDirection: "row",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            {step.number}.
                        </span>

                        <PlayCircleOutline
                            className="play-icon"
                            sx={{
                                fontSize: 16,
                                color: "#1976d2",
                                cursor: "pointer"
                            }}
                            onClick={sendStepToRunner(step)}
                        />

                        <CircularProgress
                            className="loading-icon"
                            size={16}
                            sx={{
                                color: "#1976d2",
                                display: isRunning ? "block" : "none"
                            }}
                        />
                    </Box>
                </Tooltip>

                <Typography
                    sx={{
                        flex: 1,
                        color: config.color,
                        fontWeight: 600,
                        fontSize: "13px",
                        fontFamily: "monospace",
                        cursor: "pointer",
                        "&:hover": {
                            textDecoration: "underline"
                        }
                    }}
                    onClick={() => {
                        handleEditStatement(idx, step.statement!.statementType);
                    }}
                >
                    {formatStatementHeader(step.statement!)}
                </Typography>

                <IconButton size="small" onClick={() => toggleStatementBlock(idx)}>
                    {step.statement!.expanded ? <ExpandLess sx={{ fontSize: 18 }} /> : <ExpandMore sx={{ fontSize: 18 }} />}
                </IconButton>

                {/* <IconButton size="small" color="error" onClick={() => handleDeleteStep(idx)}>
                    <DeleteIcon sx={{ fontSize: 18 }} />
                </IconButton> */}
            </Box>
        );
    };

    //Auto scroll highlighted suggestion into view
    useEffect(() => {
        if (showSuggestions && highlightIndex >= 0) {
            // Use the new class name for the suggestion box
            const suggestionBox = document.querySelector('.suggestion-box-overlay');

            if (suggestionBox) {
                // Get all suggestion items (direct children of the suggestion box)
                const suggestionItems = Array.from(suggestionBox.children);
                const highlightedItem = suggestionItems[highlightIndex] as HTMLElement;

                if (highlightedItem) {
                    const boxRect = suggestionBox.getBoundingClientRect();
                    const itemRect = highlightedItem.getBoundingClientRect();

                    // Check if item is outside visible area
                    if (itemRect.top < boxRect.top) {
                        // Item is above visible area
                        suggestionBox.scrollTo({
                            top: suggestionBox.scrollTop - (boxRect.top - itemRect.top),
                            behavior: 'smooth'
                        });
                    } else if (itemRect.bottom > boxRect.bottom) {
                        // Item is below visible area
                        suggestionBox.scrollTo({
                            top: suggestionBox.scrollTop + (itemRect.bottom - boxRect.bottom),
                            behavior: 'smooth'
                        });
                    }
                }
            }
        }
    }, [highlightIndex, showSuggestions]);

    const renderActionStep = (step: EditorStep, idx: number) => {
        const indentPx = step.depth * 24;
        const isRunning = runningStepId === step.id;
        const isStepExecuted = stepExecutionResult?.stepOrder === step.number;
        return (
            <Box
                key={`action-${step.id}-${idx}`}
                className={`test-step${step.completed ? " completed" : ""}`}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 1,
                    p: 1,
                    background: "transparent",
                    transition: "background 0.2s",
                    position: "relative",
                    flexWrap: "nowrap",
                    alignContent: "flex-start",
                    minHeight: "2rem",
                    mt: "0.3rem",
                    pb: "0.4rem",
                    ml: `${indentPx}px`,
                    borderLeft: step.depth > 0 ? "3px solid #e0e0e0" : "none",
                    overflow: "visible",
                    "& .play-icon": { display: "none" },
                    "&:hover .step-text": { display: "none" },
                    "&:hover .play-icon": { display: "block" },
                    "& .loading-icon": { display: isRunning ? "block" : "none" }
                }}
            >
                <Tooltip title={isStepExecuted ? (stepExecutionResult.success ? "Step passed" : `Step failed with error: ${JSON.stringify(stepExecutionResult.error)}`) : "Execute step"} arrow>
                    <Box
                        className="step-number"
                        sx={{
                            minWidth: 20,
                            color: "#a5a5a5ff",
                            fontSize: "13px",
                            fontWeight: 500,
                            pr: 1
                        }}
                    >
                        <span
                            className="step-text"
                            style={{
                                backgroundColor: isStepExecuted ? (stepExecutionResult.success ? "#b2f3aeff" : "#f3b2b2ff") : "transparent",
                                borderRadius: isStepExecuted ? "40px" : "0px",
                                display: isStepExecuted ? "flex" : "revert-layer",
                                width: "20px",
                                height: "20px",
                                alignContent: "center",
                                flexDirection: "row",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            {step.number}.
                        </span>

                        <PlayCircleOutline
                            className="play-icon"
                            sx={{
                                fontSize: 16,
                                color: "#1976d2",
                                cursor: "pointer"
                            }}
                            onClick={sendStepToRunner(step)}
                        />
                        <CircularProgress
                            className="loading-icon"
                            size={16}
                            sx={{
                                color: "#1976d2",
                                display: isRunning ? "block" : "none"
                            }}
                        />
                    </Box>
                </Tooltip >

                <Box
                    sx={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 0 }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "#c6e6f96c"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                    <input
                        id={`step-input-${idx}`}
                        className="step-input action-input"
                        style={{
                            background: "rgba(255, 255, 255, 0)",
                            border: "1px solid rgba(255, 255, 255, 0)",
                            color: "#000000ff",
                            fontSize: "13px",
                            outline: "none",
                            width: getTextWidth(step.text || ""),
                            fontFamily: "monospace",
                            minWidth: step.text ? getTextWidth(step.text) : "200px"
                        }}
                        value={step.text || ""}
                        placeholder="Start typing action or statement..."
                        onChange={e => handleStepInput(idx, e.target.value, step.depth)}
                        onFocus={() => setActiveInput({ stepIdx: idx })}
                        onKeyDown={e => handleKeyDown(e, idx)}
                        autoComplete="off"
                    />


                    {/* Parameter inputs */}
                    {step.action && step.action.parameters && (
                        <>
                            {step.action.parameters.map((param, pIdx) => {
                                const isLocator = param.name === "locator";
                                const value = step.parameters?.find(p => p.name === param.name)?.value || "";
                                const isCustom = step.parameters?.find(p => p.name === param.name)?.type === "CUSTOM";

                                return (
                                    <Box key={param.name} sx={{ display: "flex", alignItems: "center", gap: 0 }}>
                                        <AutoWidthInput
                                            id={`param-input-${idx}-${pIdx}`}
                                            className="step-input parameter-input"
                                            placeholder={param.description || param.name}
                                            value={value}
                                            onChange={(e) => handleParamInput(idx, param.name, e.target.value)}
                                            onFocus={() => {
                                                setActiveInput({ stepIdx: idx, paramName: param.name });
                                                if (isLocator) {
                                                    setSuggestions(getLocatorSuggestions(value));
                                                } else if (step.action?.actionId === "API_001" && param.name === "apiName") {
                                                    const apiSuggestions = testApis?.filter(api =>
                                                        api.apiName.toLowerCase().includes(value.toLowerCase())
                                                    ).map(api => ({ ...api, isApi: true })) || [];
                                                    setSuggestions(apiSuggestions);
                                                }
                                            }}
                                            onDoubleClick={() => {
                                                if (step.action?.actionId === "API_001" && param.name === "apiName") {
                                                    // Show API suggestions
                                                    const apiSuggestions = testApis?.map(api => ({ ...api, isApi: true })) || [];
                                                    setSuggestions(apiSuggestions);
                                                    setShowSuggestions(true);
                                                    setHighlightIndex(-1);
                                                } else if (!isLocator) {
                                                    setCurrentParamIdx({ stepIdx: idx, paramIdx: pIdx });
                                                    setCurrentParamName(param.name);
                                                    setCustomParamModalOpen(true);
                                                }
                                            }}
                                            style={{
                                                background: "rgba(255, 255, 255, 0)",
                                                border: "0px solid rgba(255, 255, 255, 0)",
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
                                    </Box>
                                );
                            })}
                        </>
                    )}
                </Box>

            </Box >
        );
    };

    const handleOnApiAdd = async (api: any) => {
        console.log('API add:', api);
        const response: ApiResponse<TestApiResponse> = await addTestApi(api, context);
        if (response.status === 200 || response.status === 201) {
            toast.success('API added successfully!');
            testApis.push(response.data);
            setAddApiModalOpen(false);
            // fetchApis();
        } else {
            toast.error('Failed to add API!\n' + response.statusText);
        }
    }

    return (
        <Paper elevation={3} sx={{ height: '100%', overflowY: 'auto', p: 2, pb: 0, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: "flex", mb: 0, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1, pb: 1 }}>
                <TextField
                    id="actionName"
                    label="Action Name"
                    variant="outlined"
                    size="small"
                    sx={{ width: "max-content", '& .MuiInputBase-root': { height: '32px', fontSize: '0.85rem' } }}
                    value={actionNameValue}
                    onChange={(e) => setActionNameValue(e.target.value)}
                />

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Button
                        variant="outlined"
                        startIcon={<Settings />}
                        sx={{
                            textTransform: "none",
                            color: "#c0c0c0ff",
                            "&:hover": { backgroundColor: "rgba(114, 114, 114, 0.1)", borderColor: "#c0c0c0ff" },
                            height: "32px",
                            borderColor: "#c0c0c0ff"
                        }}
                        onClick={() => setFileUploadModal(!fileUploadModal)}
                    >
                        Upload File
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<Settings />}
                        sx={{
                            textTransform: "none",
                            color: "#c0c0c0ff",
                            "&:hover": { backgroundColor: "rgba(114, 114, 114, 0.1)", borderColor: "#c0c0c0ff" },
                            height: "32px",
                            borderColor: "#c0c0c0ff"
                        }}
                        onClick={() => setAddApiModalOpen(!addApiModalOpen)}
                    >
                        Add API
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<Settings />}
                        sx={{
                            textTransform: "none",
                            color: "#7C3AED",
                            "&:hover": { backgroundColor: "rgba(124, 58, 237, 0.1)" },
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
                        <Typography sx={{ fontWeight: 600, fontSize: "13px", color: "#fff", textTransform: "none" }}>
                            Save Action
                        </Typography>
                    </Button>

                    <Button variant="contained" sx={{ backgroundColor: "#1bba5d" }} onClick={exportAction}>
                        <Typography sx={{ fontWeight: 600, fontSize: "13px", color: "#fff", textTransform: "none" }}>
                            Export
                        </Typography>
                    </Button>
                </Box>
            </Box>

            <Divider sx={{ border: "1px solid #eee" }} />

            <Box ref={containerRef} sx={{ mt: 2, mb: 2, flex: 1, overflowY: "auto", minHeight: 0 }}>
                <DndContext
                    collisionDetection={closestCenter}
                    measuring={{
                        droppable: {
                            strategy: MeasuringStrategy.BeforeDragging,
                        },
                    }}
                    onDragStart={(e) => setActiveId(e.active.id as string)}
                    onDragEnd={(e) => {
                        setActiveId(null);
                        handleDragEnd(e);
                    }}
                    onDragCancel={() => setActiveId(null)}
                >
                    <SortableContext
                        items={steps.map((s) => s.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {steps.map((step, idx) => (
                            // const visible = isStepVisible(idx);
                            // if (!visible) return null;
                            // return renderStep(step, idx);
                            <SortableStep
                                key={step.id}
                                step={step}
                                index={idx}
                                renderStep={renderStep}
                                handleDeleteStep={handleDeleteStep}
                                isStepVisible={isStepVisible(idx)}
                            />
                        ))}
                    </SortableContext>
                    <DragOverlay
                        adjustScale={false}
                        dropAnimation={{
                            sideEffects: defaultDropAnimationSideEffects({
                                styles: {
                                    active: {
                                        opacity: "0",
                                    },
                                },
                            }),
                        }}
                    >
                        {activeId ? (
                            <Box
                                sx={{
                                    background: "#fff",
                                    boxShadow: 3,
                                    borderRadius: 1,
                                    padding: 1,
                                    minWidth: 400,
                                }}
                            >
                                {renderStep(
                                    steps.find((s) => s.id === activeId)!,
                                    steps.findIndex((s) => s.id === activeId)
                                )}
                            </Box>
                        ) : null}
                    </DragOverlay>
                </DndContext>
                {showSuggestions && suggestions.length > 0 && (
                    <Box
                        sx={{
                            position: "fixed", // Use fixed positioning to escape all containers
                            top: 0,
                            left: 0,
                            width: "100vw",
                            height: "100vh",
                            pointerEvents: "none", // Allow clicks to pass through the overlay
                            zIndex: 99999,
                        }}
                    >
                        <Box
                            className="suggestion-box-overlay"
                            sx={{
                                position: "absolute",
                                top: suggestionPosition.top,
                                left: suggestionPosition.left,
                                backgroundColor: "#ffffff",
                                border: "1px solid #d1d5db",
                                borderRadius: "8px",
                                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15), 0 8px 16px rgba(0, 0, 0, 0.1)",
                                maxHeight: `${suggestionPosition.maxHeight}px`,
                                width: activeInput?.paramName === "apiName" ? "420px" : "350px",
                                overflowY: "auto",
                                pointerEvents: "auto",
                                isolation: "isolate",
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                        >
                            {/* Main action/statement suggestions */}
                            {!activeInput?.paramName && suggestions.map((s, i) => (
                                <Box
                                    key={s.isStatement ? s.type : s.action}
                                    sx={{
                                        px: 2,
                                        py: 1.5,
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        fontFamily: "monospace",
                                        backgroundColor: i === highlightIndex ? "#f3f4f6" : "transparent",
                                        borderLeft: s.isStatement ? `3px solid ${s.color}` : "none",
                                        "&:hover": {
                                            backgroundColor: "#f8fafc"
                                        },
                                        "&:first-of-type": {
                                            borderTopLeftRadius: "8px",
                                            borderTopRightRadius: "8px"
                                        },
                                        "&:last-of-type": {
                                            borderBottomLeftRadius: "8px",
                                            borderBottomRightRadius: "8px"
                                        },
                                        color: "#374151",
                                        transition: "background-color 0.15s ease",
                                    }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        console.log('Suggestion clicked:', s);
                                        if (s.isStatement) {
                                            handleStatementSelect(activeInput!.stepIdx, s.type);
                                        } else {
                                            handleActionSelect(activeInput!.stepIdx, s);
                                        }
                                    }}
                                    onMouseEnter={() => setHighlightIndex(i)}
                                >
                                    {s.isStatement ? (
                                        <>
                                            <strong style={{ color: s.color }}>{s.displayName}</strong>
                                            <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
                                                {s.description}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <strong style={{ color: "#1976d2" }}>{s.action}</strong>
                                            {s.description && (
                                                <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
                                                    {s.description}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </Box>
                            ))}

                            {/* Locator suggestions */}
                            {activeInput?.paramName === "locator" && suggestions.map((loc, i) => (
                                <Box
                                    key={loc.locatorName}
                                    sx={{
                                        px: 2,
                                        py: 1.5,
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        fontFamily: "monospace",
                                        backgroundColor: i === highlightIndex ? "#f3f4f6" : "transparent",
                                        "&:hover": {
                                            backgroundColor: "#f8fafc"
                                        },
                                        "&:first-of-type": {
                                            borderTopLeftRadius: "8px",
                                            borderTopRightRadius: "8px"
                                        },
                                        "&:last-of-type": {
                                            borderBottomLeftRadius: "8px",
                                            borderBottomRightRadius: "8px"
                                        },
                                        color: "#374151",
                                        transition: "background-color 0.15s ease",
                                        borderBottom: i < suggestions.length - 1 ? "1px solid #f3f4f6" : "none",
                                    }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleLocatorSelect(activeInput!.stepIdx, activeInput!.paramName!, loc.locatorName);
                                    }}
                                    onMouseEnter={() => setHighlightIndex(i)}
                                >
                                    <strong style={{ color: "#059669" }}>{loc.locatorName}</strong>
                                    {loc.locatorType && (
                                        <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
                                            Type: {loc.locatorType}
                                        </div>
                                    )}
                                </Box>
                            ))}

                            {/* API suggestions */}
                            {activeInput?.paramName === "apiName" && suggestions.map((api: any, i) => (
                                <Box
                                    key={api.apiName}
                                    sx={{
                                        px: 2,
                                        py: 2, // Increased padding for better spacing
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        fontFamily: "monospace",
                                        backgroundColor: i === highlightIndex ? "#f3f4f6" : "transparent",
                                        "&:hover": {
                                            backgroundColor: "#f8fafc"
                                        },
                                        "&:first-of-type": {
                                            borderTopLeftRadius: "8px",
                                            borderTopRightRadius: "8px"
                                        },
                                        "&:last-of-type": {
                                            borderBottomLeftRadius: "8px",
                                            borderBottomRightRadius: "8px"
                                        },
                                        color: "#374151",
                                        transition: "background-color 0.15s ease",
                                        borderBottom: i < suggestions.length - 1 ? "1px solid #e5e7eb" : "none",
                                    }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleApiSelect(activeInput!.stepIdx, activeInput!.paramName!, api.apiName);
                                    }}
                                    onMouseEnter={() => setHighlightIndex(i)}
                                >
                                    {/* API Name */}
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                                        <strong style={{ color: "#7c3aed", fontSize: "14px" }}>{api.apiName}</strong>
                                        {api.method && (
                                            <Box
                                                sx={{
                                                    ml: 1,
                                                    px: 1,
                                                    py: 0.25,
                                                    backgroundColor: getMethodColor(api.method),
                                                    borderRadius: "4px",
                                                    fontSize: "10px",
                                                    fontWeight: "bold",
                                                    color: "#fff",
                                                    textTransform: "uppercase",
                                                }}
                                            >
                                                {api.method}
                                            </Box>
                                        )}
                                    </Box>

                                    {/* API Description */}
                                    {api.description && (
                                        <Box sx={{ fontSize: "11px", color: "#6b7280", mb: 1, lineHeight: 1.3 }}>
                                            {api.description}
                                        </Box>
                                    )}

                                    {/* API URL */}
                                    {api.url && (
                                        <Box sx={{ fontSize: "10px", color: "#9ca3af", fontFamily: "monospace", mb: 0.5 }}>
                                            <strong>URL:</strong> {api.url.length > 40 ? api.url.substring(0, 40) + "..." : api.url}
                                        </Box>
                                    )}

                                    {/* API Headers count */}
                                    {api.headers && Object.keys(api.headers).length > 0 && (
                                        <Box sx={{ fontSize: "10px", color: "#9ca3af", mb: 0.5 }}>
                                            <strong>Headers:</strong> {Object.keys(api.headers).length} configured
                                        </Box>
                                    )}

                                    {/* API Parameters count */}
                                    {api.parameters && api.parameters.length > 0 && (
                                        <Box sx={{ fontSize: "10px", color: "#9ca3af", mb: 0.5 }}>
                                            <strong>Parameters:</strong> {api.parameters.length} defined
                                        </Box>
                                    )}

                                    {/* Response Type */}
                                    {api.responseType && (
                                        <Box sx={{ fontSize: "10px", color: "#9ca3af" }}>
                                            <strong>Response:</strong> {api.responseType}
                                        </Box>
                                    )}

                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}
            </Box>

            {/* Delete confirmation dialog */}
            <Dialog open={deleteIdx !== null} onClose={cancelDelete}>
                <DialogTitle>
                    {`Delete step #${deleteIdx !== null ? steps[deleteIdx]?.number : ""}?`}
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
                onAddNewParameter={() => console.log("Add new parameter")}
                existingParameters={actionParametersState || []}
                onParameterSave={updateParameters}
            />
            {/* Add API Modal */}
            <AddApiModal
                open={addApiModalOpen}
                onClose={() => setAddApiModalOpen(false)}
                ariaLabelledby="Add New API"
                ariaDescribedby="Add new api to the test action"
                parameters={actionParametersState || []}
                onApiAdd={handleOnApiAdd}
            />

            {/* Step parameter selector */}
            <Dialog open={customParamModalOpen} onClose={() => setCustomParamModalOpen(false)}>
                <DialogTitle sx={{ fontSize: 16, fontWeight: 600, pb: 1 }}>Select Parameter Value</DialogTitle>
                <Box sx={{ px: 3, py: 2 }}>
                    <Typography sx={{ fontSize: 13, mb: 1 }}>Choose an existing parameter:</Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {/* Loop iterator parameters first (if any) */}
                        {currentParamIdx && getLoopIteratorParameters(currentParamIdx.stepIdx).map((lp) => (
                            <Box key={`loop-${lp.name}`} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <input
                                    type="radio"
                                    id={`param-radio-${lp.name}`}
                                    name="paramChoice"
                                    checked={selectedActionParameterName === lp.name}
                                    onChange={() => setSelectedActionParameterName(lp.name)}
                                    style={{ accentColor: "#7b1fa2", width: 16, height: 16 }}
                                />
                                <label htmlFor={`param-radio-${lp.name}`} style={{ fontSize: 13, cursor: "pointer" }}>
                                    {lp.name} | <b style={{ color: "#7b1fa2" }}>LOOP</b>
                                </label>
                            </Box>
                        ))}
                        {/* Regular action parameters */}
                        {actionParametersState.map((ap) => {
                            if ((currentParamName === "variableName" && ap.paramType !== "input") || (currentParamName !== "variableName"))
                                return (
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
                        {/* Global Properties */}
                        {globalProperties.map((gp) => {
                            if ((currentParamName !== "variableName")) {
                                return (
                                    <Box key={gp.globalProperty} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <input
                                            type="radio"
                                            id={`param-radio-${gp.globalProperty}`}
                                            name="paramChoice"
                                            checked={selectedActionParameterName === gp.globalProperty}
                                            onChange={() => setSelectedActionParameterName(gp.globalProperty)}
                                            style={{ accentColor: "#7C3AED", width: 16, height: 16 }}
                                        />
                                        <label htmlFor={`param-radio-${gp.globalProperty}`} style={{ fontSize: 13, cursor: "pointer" }}>
                                            {gp.globalProperty} | <b>{'GLOBAL'}</b>
                                        </label>
                                    </Box>
                                )
                            }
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
                                    const paramArr = updated[currentParamIdx.stepIdx].parameters || [];
                                    const paramIdx = paramArr.findIndex(p => p.name === currentParamName);

                                    if (paramIdx !== -1) {
                                        paramArr[paramIdx].value = selectedActionParameterName;
                                        paramArr[paramIdx].type = "PARAMETER";
                                    } else {
                                        paramArr.push({
                                            name: currentParamName,
                                            value: selectedActionParameterName,
                                            type: "PARAMETER"
                                        });
                                    }
                                    updated[currentParamIdx.stepIdx].parameters = paramArr;
                                    return updated;
                                });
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

            {/* Condition Builder Modal */}
            {activeStatementConfig && (
                <ConditionBuilderModal
                    open={conditionBuilderOpen}
                    onClose={() => setConditionBuilderOpen(false)}
                    onSave={handleConditionSave}
                    statementType={activeStatementConfig.statementType}
                    existingCondition={steps[activeStatementConfig.stepIdx]?.statement?.condition}
                    parameters={[...actionParametersState, ...getLoopIteratorParameters(activeStatementConfig.stepIdx)]}
                    locators={locators}
                    conditionActions={conditionActions}
                    comparisonOperators={comparisonOperators}
                />
            )}

            {/* Loop Configuration Modal */}
            {activeStatementConfig && (
                <LoopConfigModal
                    open={statementModalOpen}
                    onClose={() => setStatementModalOpen(false)}
                    onSave={handleLoopConfigSave}
                    statementType={activeStatementConfig.statementType}
                    existingConfig={steps[activeStatementConfig.stepIdx]?.statement?.loopConfig}
                    availableParameters={[...actionParametersState, ...getLoopIteratorParameters(activeStatementConfig.stepIdx)]}
                />
            )}

            {/* Add the modal at the end before closing Paper */}
            <SetParameterModal
                open={addParameterModalOpen}
                onClose={() => setAddParameterModalOpen(false)}
                onSave={handleParameterAdd}
                title="Set Parameter Values"
                paramterData={actionParametersState.filter(param => param.paramType === "input")}
            />

            <FileUploadModal
                open={fileUploadModal}
                onClose={() => setFileUploadModal(false)}
                onSave={async (data: { name: string, file: File }) => {
                    await uploadFile(data.name, data.file, actionId)
                    setFileUploadModal(false)
                    console.log("FileUploaded successfully...")
                }
                }
            />
        </Paper>
    );
}

interface SortableStepProps {
    step: EditorStep;
    index: number;
    renderStep: (step: EditorStep, idx: number) => React.ReactNode;
    handleDeleteStep: (idx: number) => void;
    isStepVisible: boolean;
}
function SortableStep({ step, index, renderStep, handleDeleteStep, isStepVisible, }: SortableStepProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: step.id });

    if (!isStepVisible) return null;

    return (
        <Box
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                opacity: isDragging ? 0 : 1, // hide real row while dragging
                height: isDragging ? 36 : "auto",
                willChange: "transform",
            }}
            display="flex"
            alignItems="center"
            sx={{ minHeight: 36 }}
        >
            <span
                {...attributes}
                {...listeners}
                style={{
                    cursor: "grab",
                    display: "flex",
                    alignItems: "center",
                }}
            >
                <DragIndicator />
            </span>

            <Box sx={{ width: "90%" }}>
                {renderStep(step, index)}
            </Box>

            <IconButton
                size="small"
                color="error"
                onClick={() => handleDeleteStep(index)}
            >
                <DeleteIcon sx={{ fontSize: 18 }} />
            </IconButton>
        </Box>
    );
}
