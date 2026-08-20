import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { Paper, Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, TextField, Divider, Tooltip, RadioGroup, FormControlLabel, Radio, InputAdornment, Chip, Grow } from "@mui/material";
import { alpha } from "@mui/material/styles";
import DeleteIcon from "@mui/icons-material/Delete";
import { ExpandMore, ExpandLess, PlayCircleOutline, StopCircle, DragIndicator, UploadFile, AddCircleOutline, Settings, Search, Close } from "@mui/icons-material";
import { actionSteps, Locators, Parameter, TestCommands, EditorStep, StatementType, StatementBlock, StepParameter, StatementCondition, LoopConfig, ConditionAction, ComparisonOperator, StepExecutionResult } from "@/types/testAction.types";
import { AutoWidthInput } from "../common/AutoWidthInput";
import { exportActionApi, updateAction } from "@/api/testAction.api";
import { toast } from "react-toastify";
import { ReplayRounded } from "@mui/icons-material";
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
        case 'GET': return "#10b981";
        case 'POST': return "#3b82f6";
        case 'PUT': return "#f59e0b";
        case 'DELETE': return "#ef4444";
        case 'PATCH': return "#8b5cf6";
        case 'HEAD': return "#6b7280";
        case 'OPTIONS': return "#06b6d4";
        default: return "#6b7280";
    }
};

interface EditorProps {
    testCommands: TestCommands[];
    locators?: Locators;
    existingSteps?: actionSteps[];
    actionId?: string;
    context: string;
    reloadLocators: () => Promise<void>;
    reloadFiles?: () => Promise<void>;
    actionName: string;
    actionParameters?: Parameter[] | [];
    conditionActions: ConditionAction[];
    comparisonOperators: ComparisonOperator[];
    testApis: TestApiResponse[];
    runStep: (step: any, testActionParameter: any) => void;
    stepExecutionResult?: StepExecutionResult | null;
    newActionStep?: actionSteps;
}

export default function Editor({ testCommands, locators, existingSteps, actionId, context, reloadLocators, reloadFiles, actionName, actionParameters, conditionActions, comparisonOperators, testApis, runStep, stepExecutionResult, newActionStep }: EditorProps) {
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
    const [paramSearch, setParamSearch] = useState<string>("");
    const [addParameterModalOpen, setAddParameterModalOpen] = useState(false);
    const [runningStepId, setRunningStepId] = useState<string | null>(null);
    // Run All: sequentially drives the existing per-step runner across every recorded step.
    // 'idle' -> nothing running; 'running' -> stepping through.
    const [runAllStatus, setRunAllStatus] = useState<'idle' | 'running'>('idle');
    // Resolver for the in-flight step during Run All; settled by the stepExecutionResult effect below.
    const runAllResolverRef = useRef<((result: StepExecutionResult) => void) | null>(null);
    // Snapshot of the serialized steps for the active run, and the index of the next pending step.
    const runAllStepsRef = useRef<any[]>([]);
    const runAllIndexRef = useRef<number>(0);
    // Cancellation token: every Run All captures the current runId; Stop (or a new run) bumps it so the
    // now-stale loop bails at its next checkpoint and can never restart. This is the single source of
    // truth for "is my loop still the active one?" — avoids a boolean that could be reset mid-await.
    const runIdRef = useRef<number>(0);
    // The single active timer (inter-step delay or step-result timeout) so Stop can clear it.
    const runAllTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    // Wakes a loop currently awaiting the inter-step delay so it can bail immediately on Stop.
    const runAllWakeRef = useRef<(() => void) | null>(null);
    const [fileUploadModal, setFileUploadModal] = useState<boolean>(false);
    const [globalProperties, setGlobalProperties] = useState<GlobalProperty[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0, maxHeight: 200 });
    const suggestionDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const getParentStatementColor = (stepDepth: number, currentIdx: number): string => {
        if (stepDepth === 0) return "transparent";
        for (let i = currentIdx - 1; i >= 0; i--) {
            if (steps[i].stepType === "STATEMENT" && steps[i].depth === stepDepth - 1) {
                return STATEMENT_CONFIGS[steps[i].statement!.statementType]?.color || "#cbd5e1";
            }
        }
        return "#cbd5e1";
    };

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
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

        if (steps[oldIndex].stepType === "STATEMENT" && steps[oldIndex].statement?.expanded === false) {
            toast.warn("Cannot move a collapsed statement. Please expand the statement first.");
            return;
        }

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

        const reordered = arrayMove(steps, oldIndex, newIndex).map(
            (step, idx) => ({ ...step, position: idx + 1 })
        );

        const stepDiff = newIndex - oldIndex;
        let currentStepDepthAfterMovement;
        if (newIndex === 0) currentStepDepthAfterMovement = 0;
        else if (reordered[newIndex - 1].stepType === "STATEMENT" && reordered[newIndex - 1].statement?.expanded) {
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

        reordered.map((step => {
            if (stepDiff > 0 && step.number > oldIndex + 1 && step.number <= newIndex + 1) {
                step.number = step.number - 1;
            }
            else if (stepDiff < 0 && step.number < oldIndex + 1 && step.number >= newIndex + 1) {
                step.number = step.number + 1;
            }
            else if (step.number === oldIndex + 1) {
                step.number += stepDiff;
                step.depth = currentStepDepthAfterMovement;
            }
        }));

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
            setSteps(prev => {
                // If only one blank step exists (empty editor), replace it instead of appending
                if (prev.length === 1 && !prev[0].text?.trim() && prev[0].stepType === "ACTION") {
                    return [{ ...newEditorStep, number: 1 }];
                }
                return [...prev, { ...newEditorStep, number: prev.length + 1 }];
            });
        }
    }, [newActionStep]);

    useEffect(() => {
        if (stepExecutionResult) {
            setRunningStepId(null);
            setSteps(prev => prev.map(step => {
                if (step.number === stepExecutionResult.stepOrder) {
                    // success -> passed; failure WITH an error -> failed; failure WITHOUT an error is a
                    // conditional skip (IF/WHILE false), not a failure -> skipped.
                    const status: 'success' | 'error' | 'skipped' = stepExecutionResult.success
                        ? 'success'
                        : (stepExecutionResult.error ? 'error' : 'skipped');
                    return {
                        ...step,
                        executionStatus: status,
                        executionError: stepExecutionResult.error
                    };
                }
                return step;
            }));
            // Advance the Run All loop: settle the promise the runner is awaiting for this step.
            if (runAllResolverRef.current) {
                const resolve = runAllResolverRef.current;
                runAllResolverRef.current = null;
                resolve(stepExecutionResult);
            }
        }
    }, [stepExecutionResult]);

    useEffect(() => {
        const fetchGlobalPropertiesData = async () => {
            try {
                const response = await getGlobalProperties();
                if (response.data) setGlobalProperties(response.data.data);
            } catch (err) {
                toast.error('Failed to fetch Global Properties');
            }
        };
        fetchGlobalPropertiesData();
    }, []);

    const [statementModalOpen, setStatementModalOpen] = useState(false);
    const [conditionBuilderOpen, setConditionBuilderOpen] = useState(false);
    const [activeStatementConfig, setActiveStatementConfig] = useState<{ stepIdx: number; statementType: StatementType } | null>(null);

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
    };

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
    };

    const handleParameterAdd = (parameters: any[]) => {
        let actionParameterData: any[] = [];
        if (actionParameters && actionParameters.length > 0 && actionParameters.some(p => p.paramType === 'input')) {
            actionParameterData = actionParameters.filter(p => p.paramType === 'input').map(p => ({
                name: p.name,
                value: p.value || ''
            }));
        }
        parameters.forEach(parameter => {
            actionParameterData.push({ name: parameter.name, value: parameter.value });
        });
        setActionParamterForStepRunner([...parameters]);
    };

    const getStepFromSerializedSteps = (stepOrder: number, serializedSteps: any[]): any | null => {
        for (const serializedStep of serializedSteps) {
            if (serializedStep.stepOrder === stepOrder) return serializedStep;
            else if (serializedStep.stepType === "STATEMENT" && serializedStep.body) {
                const foundInBody = getStepFromSerializedSteps(stepOrder, serializedStep.body);
                if (foundInBody) return foundInBody;
            }
        }
        return null;
    };

    const sendStepToRunner = (step: EditorStep) => () => {
        if (runAllStatus !== 'idle') return; // ignore single-step clicks while a Run All is running/paused
        const serialisedSteps: any = serializeSteps(steps);
        setRunningStepId(step.id);
        const serialisedStep: any = getStepFromSerializedSteps(step.number, serialisedSteps);
        if (actionParamterForStepRunner.length === 0 && actionParameters && actionParameters.length > 0 && actionParameters.some(p => p.paramType === 'input')) {
            setAddParameterModalOpen(true);
            setRunningStepId(null);
            return;
        }
        if ((actionParameters && actionParameters.length > 0 && actionParamterForStepRunner.length > 0) || (actionParameters && actionParameters.filter(p => p.paramType === 'input').length === 0)) {
            runStep(serialisedStep, actionParamterForStepRunner);
        }
    };

    // Clears the single active Run All timer (if any). Called on Stop, on completion, and whenever a
    // new await is scheduled — so no stray timeout can fire against a cancelled execution.
    const clearRunAllTimer = () => {
        if (runAllTimerRef.current) {
            clearTimeout(runAllTimerRef.current);
            runAllTimerRef.current = null;
        }
    };

    // Awaits the next step-execution result (settled by the stepExecutionResult effect). A generous
    // timeout guards against a hang if the browser session isn't connected and no result arrives.
    const waitForStepResult = (): Promise<StepExecutionResult> =>
        new Promise((resolve) => {
            runAllTimerRef.current = setTimeout(() => {
                runAllTimerRef.current = null;
                if (runAllResolverRef.current) {
                    runAllResolverRef.current = null;
                    resolve({ stepOrder: -1, success: false, error: 'Timed out waiting for the step result. Is the browser session connected?' });
                }
            }, 300000);
            runAllResolverRef.current = (result: StepExecutionResult) => {
                clearRunAllTimer();
                resolve(result);
            };
        });

    // Delay between consecutive steps during Run All (500ms). Cancellable: Stop clears the timer and
    // calls the wake callback so the awaiting loop resumes immediately (and then bails on its runId).
    const runAllDelay = (ms: number): Promise<void> =>
        new Promise((resolve) => {
            runAllTimerRef.current = setTimeout(() => {
                runAllTimerRef.current = null;
                runAllWakeRef.current = null;
                resolve();
            }, ms);
            runAllWakeRef.current = () => {
                clearRunAllTimer();
                runAllWakeRef.current = null;
                resolve();
            };
        });

    // Resets all Run All bookkeeping back to the idle state (after completion, failure, or stop).
    // Does NOT change runIdRef — the token is only ever bumped forward (by Stop / a new run), never
    // reset, so a suspended stale loop can never observe a token that lets it continue.
    const finishRunAll = () => {
        clearRunAllTimer();
        runAllResolverRef.current = null;
        runAllWakeRef.current = null;
        runAllIndexRef.current = 0;
        runAllStepsRef.current = [];
        setRunningStepId(null);
        setRunAllStatus('idle');
    };

    // The sequential Run All loop. `runId` is captured once; if it ever stops matching the live
    // runIdRef the loop is stale (Stop was pressed, or a new run started) and returns immediately
    // WITHOUT touching shared state — so it can neither restart nor clobber a newer execution.
    const executeRunAllLoop = async (runId: number) => {
        const serialisedSteps = runAllStepsRef.current;
        while (runAllIndexRef.current < serialisedSteps.length) {
            if (runId !== runIdRef.current) return; // cancelled before starting the next step

            const idx = runAllIndexRef.current;
            const serialisedStep = serialisedSteps[idx];
            const editorStep = steps.find(s => s.number === serialisedStep.stepOrder);
            if (editorStep) setRunningStepId(editorStep.id);

            runStep(serialisedStep, actionParamterForStepRunner);
            const result = await waitForStepResult();

            if (runId !== runIdRef.current) return; // cancelled while the step was in flight

            // A conditional block (IF/WHILE) whose condition is FALSE reports success=false with NO
            // error — the executor skipped its body, it is NOT a failure. Mirror the backend guard
            // (`!success && (not a STATEMENT || has error)`): halt only on a real error, otherwise
            // continue with the next step after the block. This is what keeps steps 5, 6 running when
            // an IF is false, and handles nested/consecutive conditionals correctly.
            const isRealFailure = !result.success && !!result.error;
            if (isRealFailure) {
                const detail = result.error
                    ? `: ${typeof result.error === 'string' ? result.error : JSON.stringify(result.error)}`
                    : '';
                toast.error(`Run All stopped at step ${serialisedStep.stepOrder}${detail}`);
                finishRunAll();
                return;
            }

            // Step completed successfully -> advance the pending pointer so it never re-runs.
            runAllIndexRef.current = idx + 1;
            const hasMoreSteps = runAllIndexRef.current < serialisedSteps.length;

            // 500ms delay between consecutive steps only (not after the final step).
            if (hasMoreSteps) {
                await runAllDelay(500);
                if (runId !== runIdRef.current) return; // cancelled during the delay
            }
        }

        if (runId !== runIdRef.current) return;
        toast.success('All steps executed successfully!');
        finishRunAll();
    };

    // Run All: executes the entire Test Action from step 1 to the last recorded step, sequentially,
    // by reusing the existing per-step runner (runStep) and its WebSocket-driven result stream.
    const handleRunAll = () => {
        if (runAllStatus !== 'idle') return; // one execution instance at a time

        const serialisedSteps: any[] = serializeSteps(steps);
        if (!serialisedSteps || serialisedSteps.length === 0) {
            toast.error('No steps to run!');
            return;
        }

        // Same input-parameter gating used by single-step execution.
        if (actionParamterForStepRunner.length === 0 && actionParameters && actionParameters.length > 0 && actionParameters.some(p => p.paramType === 'input')) {
            toast.info('Please set the action parameters before running.');
            setAddParameterModalOpen(true);
            return;
        }

        // Fresh generation: invalidates any lingering loop and dispatches exactly one new execution.
        clearRunAllTimer();
        runAllResolverRef.current = null;
        runAllWakeRef.current = null;
        const runId = ++runIdRef.current;
        runAllStepsRef.current = serialisedSteps;
        runAllIndexRef.current = 0;
        setRunAllStatus('running');
        void executeRunAllLoop(runId);
    };

    // Stop: immediately terminates the run, cancels every pending step/timer/callback, resets to idle.
    // Bumping runIdRef invalidates the running loop; clearing the timer + waking the pending await make
    // the loop resume at once and return at its runId guard. No resume path exists, no auto-restart.
    const handleStopRunAll = () => {
        if (runAllStatus !== 'running') return;
        runIdRef.current++;      // invalidate the active loop's generation
        clearRunAllTimer();      // drop the pending step-timeout / inter-step delay timer
        // Wake whichever await is pending so the now-stale loop unblocks and bails immediately.
        if (runAllResolverRef.current) {
            const resolve = runAllResolverRef.current;
            runAllResolverRef.current = null;
            resolve({ stepOrder: -1, success: false, error: 'stopped' });
        }
        if (runAllWakeRef.current) {
            const wake = runAllWakeRef.current;
            runAllWakeRef.current = null;
            wake();
        }
        finishRunAll();          // reset UI + refs back to idle
    };

    const parseExistingSteps = (existingSteps: actionSteps[], testCommands: TestCommands[]): EditorStep[] => {
        const result: EditorStep[] = [];
        let stepCounter = 0;

        const parseStep = (step: any, depth: number = 0): EditorStep[] => {
            const parsed: EditorStep[] = [];
            stepCounter++;

            if (step.stepType === "STATEMENT") {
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

                if (step.body && Array.isArray(step.body)) {
                    step.body.forEach((bodyStep: any) => {
                        const bodyParsed = parseStep(bodyStep, depth + 1);
                        parsed.push(...bodyParsed);
                    });
                }
            } else {
                const actionCmd = testCommands.find(cmd => cmd.action === step.action);
                let parsedParameters: StepParameter[] = [];
                if (step.parameters && Array.isArray(step.parameters)) {
                    parsedParameters = step.parameters.map((p: any) => ({
                        name: p.name || "",
                        type: p.type || "CUSTOM",
                        value: typeof p.value === 'string' ? p.value : (p.value?.value || "")
                    })).filter((p: StepParameter) => p.name);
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
        return result.map((step, idx) => ({ ...step, number: idx + 1 }));
    };

    useLayoutEffect(() => {
        if (showSuggestions && activeInput) {
            const currentStep = steps[activeInput.stepIdx];
            const inputId = activeInput.paramName
                ? `param-input-${activeInput.stepIdx}-${currentStep?.action?.parameters?.findIndex(p => p.name === activeInput.paramName)}`
                : `step-input-${activeInput.stepIdx}`;
            const inputElem = document.getElementById(inputId);
            if (inputElem) {
                const rect = inputElem.getBoundingClientRect();
                const itemHeight = activeInput?.paramName === "apiName" ? 80 : 40;
                const estimatedBoxHeight = Math.min(200, suggestions.length * itemHeight);
                const spaceBelow = window.innerHeight - rect.bottom;
                const spaceAbove = rect.top;
                const showAbove = spaceBelow < estimatedBoxHeight && spaceAbove > spaceBelow;
                const availableSpace = showAbove ? spaceAbove : spaceBelow;
                const actualMaxHeight = Math.min(200, availableSpace - 10);

                if (showAbove) {
                    setSuggestionPosition({ top: rect.top - actualMaxHeight, left: rect.left, maxHeight: actualMaxHeight });
                } else {
                    setSuggestionPosition({ top: rect.bottom, left: rect.left, maxHeight: actualMaxHeight });
                }
            }
        }
    }, [showSuggestions, activeInput, suggestions.length, steps]);

    useEffect(() => {
        if (hasInitialized.current) return;
        if (!testCommands || testCommands.length === 0) return;
        hasInitialized.current = true;

        if (existingSteps && existingSteps.length > 0) {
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

    const getLoopIteratorParameters = useCallback((currentStepIdx: number): Parameter[] => {
        const iteratorParams: Parameter[] = [];
        const currentDepth = steps[currentStepIdx]?.depth || 0;
        const foundLoopDepths = new Set<number>();

        for (let i = currentStepIdx - 1; i >= 0; i--) {
            const step = steps[i];
            if (step.depth < currentDepth && step.statement && !foundLoopDepths.has(step.depth)) {
                const { statementType, loopConfig } = step.statement;
                const loopStatements = ['FOR_LOOP', 'WHILE_LOOP', 'FOR_EACH'];

                if (loopStatements.includes(statementType)) {
                    foundLoopDepths.add(step.depth);
                    if (statementType === 'FOR_LOOP' && loopConfig?.iterator) {
                        iteratorParams.push({ name: loopConfig.iterator, type: 'number', paramType: 'local', description: `FOR loop iterator variable` });
                    }
                    if (statementType === 'FOR_EACH' && loopConfig?.itemVariable) {
                        iteratorParams.push({ name: loopConfig.itemVariable, type: 'string', paramType: 'local', description: `FOR_EACH loop item variable` });
                    }
                    if (statementType === 'WHILE_LOOP' && loopConfig?.iterator) {
                        iteratorParams.push({ name: loopConfig.iterator, type: 'number', paramType: 'local', description: `WHILE loop iterator variable` });
                    }
                }
            }
        }
        return iteratorParams;
    }, [steps]);

    const getSuggestions = useCallback((query: string): any[] => {
        if (!query.trim()) return [];
        const lowerQuery = query.toLowerCase();
        const actionSuggestions = testCommands
            .filter(cmd => cmd.action.toLowerCase().includes(lowerQuery) || (cmd.description && cmd.description.toLowerCase().includes(lowerQuery)))
            .map(cmd => ({ ...cmd, isStatement: false }));

        const statementSuggestions = Object.values(STATEMENT_CONFIGS)
            .filter(stmt => stmt.displayName.toLowerCase().includes(lowerQuery) || stmt.description.toLowerCase().includes(lowerQuery))
            .map(stmt => ({ ...stmt, isStatement: true }));

        return [...statementSuggestions, ...actionSuggestions];
    }, [testCommands]);

    const getLocatorSuggestions = useCallback((query: string) => {
        if (!query.trim()) return [];
        const lowerQuery = query.toLowerCase();
        return locators?.locators?.filter(l => l.locatorName.toLowerCase().includes(lowerQuery)) || [];
    }, [locators]);

    const getApiSuggestions = useCallback((query: string) => {
        if (!query.trim()) return [];
        const lowerQuery = query.toLowerCase();
        return testApis?.filter(api => api.apiName.toLowerCase().includes(lowerQuery)).map(api => ({ ...api, isApi: true })) || [];
    }, [testApis]);

    const handleStepInput = useCallback((idx: number, value: string, _depth: number = 0) => {
        setSteps(prev => {
            const updated = [...prev];
            updated[idx] = { ...updated[idx], text: value, action: null, completed: false, parameters: [] };
            return updated;
        });
        setActiveInput({ stepIdx: idx });
        if (suggestionDebounceRef.current) clearTimeout(suggestionDebounceRef.current);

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

        if (action.parameters && action.parameters.length > 0) {
            setTimeout(() => {
                const paramInput = document.getElementById(`param-input-${idx}-0`) as HTMLInputElement;
                paramInput?.focus();
                setActiveInput({ stepIdx: idx, paramName: action.parameters?.[0]?.name });
            }, 0);
        } else {
            insertNewStep(idx + 1, steps[idx].depth);
        }
    };

    const handleStatementSelect = (idx: number, statementType: StatementType) => {
        setActiveStatementConfig({ stepIdx: idx, statementType });
        const config = STATEMENT_CONFIGS[statementType];
        setShowSuggestions(false);
        setHighlightIndex(-1);

        if (config.requiresCondition) setConditionBuilderOpen(true);
        else if (config.requiresLoopConfig) setStatementModalOpen(true);
        else insertStatement(idx, statementType, null);
    };

    const handleEditStatement = (idx: number, statementType: StatementType) => {
        const config = STATEMENT_CONFIGS[statementType];
        setActiveStatementConfig({ stepIdx: idx, statementType });

        if (config.requiresCondition) setConditionBuilderOpen(true);
        else if (config.requiresLoopConfig) setStatementModalOpen(true);
        else toast.info('This statement type has no editable configuration.');
    };

    const handleConditionSave = (condition: StatementCondition) => {
        if (activeStatementConfig) {
            const { stepIdx, statementType } = activeStatementConfig;
            const existingStep = steps[stepIdx];
            if (existingStep.stepType === "STATEMENT") {
                setSteps(prev => {
                    const updated = [...prev];
                    updated[stepIdx].statement!.condition = condition;
                    return updated;
                });
            } else {
                insertStatement(stepIdx, statementType, { condition });
            }
        }
        setConditionBuilderOpen(false);
    };

    const handleLoopConfigSave = (loopConfig: LoopConfig) => {
        if (activeStatementConfig) {
            const { stepIdx, statementType } = activeStatementConfig;
            const existingStep = steps[stepIdx];
            if (existingStep.stepType === "STATEMENT") {
                setSteps(prev => {
                    const updated = [...prev];
                    updated[stepIdx].statement!.loopConfig = loopConfig;
                    return updated;
                });
            } else {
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

            updated.splice(idx + 1, 0, newBodyStep);
            return updated.map((step, i) => ({ ...step, number: i + 1 }));
        });

        setShowSuggestions(false);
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

            return [
                ...prev.slice(0, afterIdx),
                newStep,
                ...prev.slice(afterIdx)
            ].map((step, i) => ({ ...step, number: i + 1 }));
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
        if (suggestionDebounceRef.current) clearTimeout(suggestionDebounceRef.current);

        suggestionDebounceRef.current = setTimeout(() => {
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

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number, paramName?: string) => {
        if (!showSuggestions || suggestions.length === 0) {
            if (e.key === "Enter" && !paramName) {
                const currentStep = steps[idx];
                if (!currentStep.text?.trim() && currentStep.depth > 0) {
                    e.preventDefault();
                    // Exit the conditional block by DEDENTING this empty step one level (out of the
                    // block) rather than inserting a new one. Previously this created a fresh parent
                    // step while the current empty step stayed, leaving a stray blank step to delete.
                    setSteps(prev => prev.map((s, i) => (i === idx ? { ...s, depth: Math.max(0, s.depth - 1) } : s)));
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
                    if (selected.isStatement) handleStatementSelect(idx, selected.type);
                    else handleActionSelect(idx, selected);
                } else {
                    if (selected.isApi) handleApiSelect(idx, paramName, selected.apiName);
                    else handleLocatorSelect(idx, paramName, selected.locatorName);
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
        setSteps(prev => prev.map((step, i) => {
            if (i === idx && step.statement) {
                return { ...step, statement: { ...step.statement, expanded: !step.statement.expanded } };
            }
            return step;
        }));
    }, []);

    const isStepVisible = (stepIdx: number): boolean => {
        const step = steps[stepIdx];
        if (!step) return false;
        if (step.depth === 0) return true;

        const parentDepth = step.depth - 1;
        for (let i = stepIdx - 1; i >= 0; i--) {
            const prevStep = steps[i];
            if (prevStep.stepType === "STATEMENT" && prevStep.depth === parentDepth) {
                if (!prevStep.statement?.expanded) return false;
                if (prevStep.depth > 0) return isStepVisible(i);
                return true;
            }
        }
        return true;
    };

    const handleDeleteStep = (idx: number) => {
        if (steps.length === 1) {
            toast.error('Cannot delete the only step!');
            return;
        }
        setDeleteIdx(idx);
    };

    const confirmDelete = () => {
        if (deleteIdx !== null) {
            setSteps(prev => prev.filter((_, i) => i !== deleteIdx).map((step, i) => ({ ...step, number: i + 1 })));
            setDeleteIdx(null);
        }
    };

    const cancelDelete = () => setDeleteIdx(null);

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
                const bodySteps: any[] = [];
                const currentDepth = step.depth;
                let j = currentIndex + 1;

                while (j < steps.length && steps[j].depth > currentDepth) {
                    if (steps[j].depth === currentDepth + 1) {
                        const { serialized, nextIndex } = serializeStep(steps[j], j);
                        bodySteps.push(serialized);
                        j = nextIndex;
                    } else {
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
                if (serialized) result.push(serialized);
                i = nextIndex;
            } else {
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

        const response = await updateAction(testData);
        if (response.status !== 200 && response.status !== 201) {
            toast.error('Failed to save action!');
        } else {
            toast.success('Action saved successfully!');
        }
    };

    const updateParameters = (newParams: Parameter[]) => {
        setActionParameters(newParams);
    };

    const formatStatementHeader = (statement: StatementBlock): string => {
        const config = STATEMENT_CONFIGS[statement.statementType];
        switch (statement.statementType) {
            case "IF":
                return statement.condition ? `if (${formatCondition(statement.condition)})` : `${config.displayName} (condition)`;
            case "ELSE_IF":
                return statement.condition ? `else if (${formatCondition(statement.condition)})` : `else if (condition)`;
            case "WHILE_LOOP":
                return statement.condition ? `while (${formatCondition(statement.condition)})` : `while (condition)`;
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
        if (condition.conditions.length === 1) return formatConditionItem(condition.conditions[0]);
        return condition.conditions.map(c => formatConditionItem(c)).join(` ${condition.operator} `);
    };

    const formatConditionItem = (item: any): string => {
        if (item.conditionType === "ACTION") {
            const params = item.parameters?.map((p: any) => p.value).join(", ") || "";
            return `${item.negate ? "NOT " : ""}${item.action}(${params})`;
        }
        if (item.comparison === "exists" || item.comparison === "not_exists") {
            return `${item.leftOperand} ${item.comparison}`;
        }
        return `${item.leftOperand} ${item.comparison} ${item.rightOperand || ""}`;
    };

    const renderStep = (step: EditorStep, idx: number) => {
        if (step.stepType === "STATEMENT") return renderStatementStep(step, idx);
        return renderActionStep(step, idx);
    };

    const renderStatementStep = (step: EditorStep, idx: number) => {
        const config = STATEMENT_CONFIGS[step.statement!.statementType];
        const indentPx = step.depth * 24;
        const isRunning = runningStepId === step.id;
        const isStepExecuted = stepExecutionResult?.stepOrder === step.number;
        const parentColor = getParentStatementColor(step.depth, idx);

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
                    backgroundColor: step.depth > 0 ? `${parentColor}05` : "transparent",
                    mt: "0.3rem",
                    "&:hover": { backgroundColor: "#f5f5f5" },
                    "& .play-icon": { display: "none" },
                    "&:hover .step-text": { display: "none" },
                    "&:hover .play-icon": { display: "block" },
                }}
            >
                <Tooltip title={isStepExecuted ? (stepExecutionResult.success ? "Step passed" : `Step failed with error: ${JSON.stringify(stepExecutionResult.error)}`) : "Execute step"} arrow>
                    <Box className="step-number" sx={{ minWidth: 20, color: "#a5a5a5ff", fontSize: "13px", fontWeight: 500, pr: 1 }}>
                        <span
                            className="step-text"
                            style={{
                                backgroundColor: "transparent",
                                borderRadius: "0px",
                                display: "revert-layer",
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
                            sx={{ fontSize: 16, color: "#1976d2", cursor: "pointer" }}
                            onClick={sendStepToRunner(step)}
                        />
                    </Box>
                </Tooltip>

                {renderStepStatusIndicator(step, isRunning)}

                <Typography
                    sx={{
                        flex: 1,
                        color: config.color,
                        fontWeight: 600,
                        fontSize: "13px",
                        fontFamily: "monospace",
                        cursor: "pointer",
                        "&:hover": { textDecoration: "underline" }
                    }}
                    onClick={() => { handleEditStatement(idx, step.statement!.statementType); }}
                >
                    {formatStatementHeader(step.statement!)}
                </Typography>

                <IconButton size="small" onClick={() => toggleStatementBlock(idx)}>
                    {step.statement!.expanded ? <ExpandLess sx={{ fontSize: 18 }} /> : <ExpandMore sx={{ fontSize: 18 }} />}
                </IconButton>
            </Box>
        );
    };

    useEffect(() => {
        if (showSuggestions && highlightIndex >= 0) {
            const suggestionBox = document.querySelector('.suggestion-box-overlay');
            if (suggestionBox) {
                const suggestionItems = Array.from(suggestionBox.children);
                const highlightedItem = suggestionItems[highlightIndex] as HTMLElement;

                if (highlightedItem) {
                    const boxRect = suggestionBox.getBoundingClientRect();
                    const itemRect = highlightedItem.getBoundingClientRect();

                    if (itemRect.top < boxRect.top) {
                        suggestionBox.scrollTo({ top: suggestionBox.scrollTop - (boxRect.top - itemRect.top), behavior: 'smooth' });
                    } else if (itemRect.bottom > boxRect.bottom) {
                        suggestionBox.scrollTo({ top: suggestionBox.scrollTop + (itemRect.bottom - boxRect.bottom), behavior: 'smooth' });
                    }
                }
            }
        }
    }, [highlightIndex, showSuggestions]);

    // Live per-step execution indicator shown beside the step number: ✅ passed / ❌ failed /
    // ⏭ skipped, from execution events. While a step is running, the step number stays visually
    // stable — no animated indicator here; execution progress is shown in the Execution Console.
    const renderStepStatusIndicator = (step: EditorStep, isRunning: boolean) => {
        if (isRunning) return null;
        const status = step.executionStatus;
        if (!status) return null;
        // Rounded green check (matches the requested icon) — crisp inline SVG, no external asset.
        const successCheck = (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                <path d="M5 12.5l4.2 4.2L19 7" stroke="#5FB84E" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
        // Bold red X (matches the requested icon) — crisp inline SVG, no external asset.
        const failureCross = (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                <path d="M6 6l12 12M18 6L6 18" stroke="#F51D1D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
        const config: { icon: React.ReactNode; title: string; sx: object } = {
            success: { icon: successCheck, title: 'Passed', sx: {} },
            error: { icon: failureCross, title: 'Failed', sx: {} },
            skipped: { icon: '⏭', title: 'Skipped', sx: { opacity: 0.55, filter: 'grayscale(1)' } },
        }[status];
        return (
            <Tooltip title={config.title} arrow>
                <Box component="span" sx={{ ml: 0.5, display: 'inline-flex', alignItems: 'center', fontSize: 13, lineHeight: 1, flexShrink: 0, ...config.sx }}>
                    {config.icon}
                </Box>
            </Tooltip>
        );
    };

    const renderActionStep = (step: EditorStep, idx: number) => {
        const indentPx = step.depth * 24;
        const isRunning = runningStepId === step.id;
        const isStepExecuted = stepExecutionResult?.stepOrder === step.number;
        const parentColor = getParentStatementColor(step.depth, idx);

        return (
            <Box
                key={`action-${step.id}-${idx}`}
                className={`test-step${step.completed ? " completed" : ""}`}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: step.depth > 0 ? "0 6px 6px 0" : 1,
                    p: 1,
                    background: step.depth > 0 ? "rgba(248, 250, 252, 0.6)" : "transparent",
                    borderLeft: step.depth > 0 ? `2px dashed ${parentColor}` : "none",
                    pl: step.depth > 0 ? 2 : 1,
                    transition: "background 0.2s",
                    position: "relative",
                    flexWrap: "nowrap",
                    alignContent: "flex-start",
                    minHeight: "2rem",
                    mt: "0.3rem",
                    pb: "0.4rem",
                    ml: `${indentPx}px`,
                    overflow: "visible",
                    "& .play-icon": { display: "none" },
                    "&:hover .step-text": { display: "none" },
                    "&:hover .play-icon": { display: "block" },
                }}
            >
                <Tooltip title={isStepExecuted ? (stepExecutionResult.success ? "Step passed" : `Step failed with error: ${JSON.stringify(stepExecutionResult.error)}`) : "Execute step"} arrow>
                    <Box className="step-number" sx={{ minWidth: 20, color: "#a5a5a5ff", fontSize: "13px", fontWeight: 500, pr: 1 }}>
                        <span
                            className="step-text"
                            style={{
                                backgroundColor: "transparent",
                                borderRadius: "0px",
                                display: "revert-layer",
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
                            sx={{ fontSize: 16, color: "#1976d2", cursor: "pointer" }}
                            onClick={sendStepToRunner(step)}
                        />
                    </Box>
                </Tooltip >

                {renderStepStatusIndicator(step, isRunning)}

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

                    {step.action && step.action.parameters && (
                        <>
                            {step.action.parameters.map((param, paramIdx) => {
                                const isLocator = param.name === "locator";
                                const value = step.parameters?.find(p => p.name === param.name)?.value || "";
                                const isCustom = step.parameters?.find(p => p.name === param.name)?.type === "CUSTOM";

                                return (
                                    <Box key={param.name} sx={{ display: "flex", alignItems: "center", gap: 0 }}>
                                        <AutoWidthInput
                                            id={`param-input-${idx}-${paramIdx}`}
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
                                                    const apiSuggestions = testApis?.map(api => ({ ...api, isApi: true })) || [];
                                                    setSuggestions(apiSuggestions);
                                                    setShowSuggestions(true);
                                                    setHighlightIndex(-1);
                                                } else if (!isLocator) {
                                                    setCurrentParamIdx({ stepIdx: idx, paramIdx: paramIdx });
                                                    setCurrentParamName(param.name);
                                                    setCustomParamModalOpen(true);
                                                }
                                            }}
                                            style={{
                                                background: "rgba(255, 255, 255, 0)",
                                                border: "0px solid rgba(255, 255, 255, 0)",
                                                borderRadius: "4px",
                                                color: isLocator ? "#1e6091" : isCustom ? "#2e7d32" : "#b71c1c",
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
                                                if (e.key === "Enter") handleParamEnter(idx, paramIdx);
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
        const response: ApiResponse<TestApiResponse> = await addTestApi(api, context);
        if (response.status === 200 || response.status === 201) {
            toast.success('API added successfully!');
            testApis.push(response.data);
            setAddApiModalOpen(false);
        } else {
            toast.error('Failed to add API!\n' + response.statusText);
        }
    };

    // One clickable 48px row in the "Select Parameter Value" list. Kept in one place so the row
    // styling isn't duplicated across the loop/action/global sources.
    const renderParamOption = (name: string, badge: string) => {
        const selected = selectedActionParameterName === name;
        return (
            <FormControlLabel
                key={`${badge}-${name}`}
                value={name}
                control={<Radio size="small" />}
                label={
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, width: "100%" }}>
                        <Typography sx={{ fontSize: 13, fontWeight: selected ? 600 : 400, minWidth: 0 }} noWrap>{name}</Typography>
                        <Chip label={badge} size="small" sx={{ height: 20, fontSize: 10, fontWeight: 600, bgcolor: "action.hover", color: "text.secondary", textTransform: "uppercase" }} />
                    </Box>
                }
                sx={{
                    m: 0,
                    width: "100%",
                    height: 48,
                    borderRadius: 1.5,
                    px: 1,
                    transition: "background-color 0.15s ease",
                    bgcolor: selected ? (t) => alpha(t.palette.primary.main, 0.1) : "transparent",
                    "&:hover": { bgcolor: selected ? (t) => alpha(t.palette.primary.main, 0.14) : "action.hover" },
                    "& .MuiFormControlLabel-label": { flex: 1, minWidth: 0 },
                }}
            />
        );
    };

    // Subtle section header (divider · label · divider) between parameter categories in the
    // "Select Parameter Value" list. Presentational only — not part of the RadioGroup selection.
    const renderParamSectionHeader = (title: string) => (
        <Box key={`section-${title}`} sx={{ display: "flex", alignItems: "center", gap: 1, px: 1, mt: 0.5, mb: 0.25 }}>
            <Divider sx={{ flex: 1 }} />
            <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "text.secondary", textTransform: "uppercase" }}>{title}</Typography>
            <Divider sx={{ flex: 1 }} />
        </Box>
    );

    return (
        <Paper elevation={3} sx={{ height: '100%', overflowY: 'auto', p: 2, pb: 0, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: "flex", mb: 0, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1, pb: 1, width: "100%" }}>
                {/* FIXED: Shifted rigid text form blocks into a premium inline visual label header */}
                <TextField
                    id="actionName"
                    variant="standard"
                    placeholder="Untitled Action"
                    value={actionNameValue}
                    onChange={(e) => setActionNameValue(e.target.value)}
                    InputProps={{
                        disableUnderline: true,
                        sx: {
                            fontSize: "1.05rem",
                            fontWeight: 700,
                            color: "#0f172a",
                            letterSpacing: "-0.3px",
                            padding: "4px 8px",
                            borderRadius: "6px",
                            backgroundColor: "transparent",
                            transition: "all 0.15s ease",
                            "&:hover": { backgroundColor: "#f1f5f9", cursor: "pointer" },
                            "&.Mui-focused": { backgroundColor: "#fff", boxShadow: "0 0 0 2px #2563eb", cursor: "text" }
                        }
                    }}
                    sx={{ width: "260px" }}
                />

                {/* FIXED: Grouped control arrays symmetrically using distributed spacing logic rules */}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex: 1, flexWrap: "wrap", gap: 2, ml: { xs: 0, sm: 2 } }}>
                    {/* Left Split Action Group: Injection Utilities */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Tooltip title={actionId?.trim() ? '' : 'Save the action first'}>
                            <span>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    disabled={!actionId?.trim()}
                                    startIcon={<UploadFile sx={{ fontSize: '1rem !important' }} />}
                                    sx={{ textTransform: "none", color: "#475569", borderColor: "#cbd5e1", height: "32px", fontSize: '0.8rem', '&:hover': { backgroundColor: '#f8fafc', borderColor: '#94a3b8' } }}
                                    onClick={() => setFileUploadModal(!fileUploadModal)}
                                >
                                    Upload File
                                </Button>
                            </span>
                        </Tooltip>
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<AddCircleOutline sx={{ fontSize: '1rem !important' }} />}
                            sx={{ textTransform: "none", color: "#475569", borderColor: "#cbd5e1", height: "32px", fontSize: '0.8rem', '&:hover': { backgroundColor: '#f8fafc', borderColor: '#94a3b8' } }}
                            onClick={() => setAddApiModalOpen(!addApiModalOpen)}
                        >
                            Add API
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            startIcon={<Settings sx={{ fontSize: '1rem !important' }} />}
                            sx={{ textTransform: "none", backgroundColor: "#7C3AED", color: "#fff", height: "32px", fontSize: '0.8rem', boxShadow: 'none', '&:hover': { backgroundColor: '#6d28d9', boxShadow: 'none' } }}
                            onClick={() => setActionParameterModalOpen(!actionParameterModalOpen)}
                        >
                            Parameters
                        </Button>
                    </Box>

                    {/* Right Split Action Group: Final State Actions */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Tooltip title="Reload Locators">
                            <IconButton size="small" onClick={async () => { await reloadLocators() }} sx={{ mr: 0.5 }}>
                                <ReplayRounded sx={{ color: "#475569", fontSize: '1.25rem' }} />
                            </IconButton>
                        </Tooltip>

                        <Button
                            variant="contained"
                            size="small"
                            sx={{ backgroundColor: "#1bba5d", height: "32px", px: 2, boxShadow: 'none', '&:hover': { backgroundColor: '#169d4e', boxShadow: 'none' } }}
                            onClick={saveAction}
                        >
                            <Typography sx={{ fontWeight: 600, fontSize: "13px", color: "#fff", textTransform: "none" }}>
                                Save Action
                            </Typography>
                        </Button>

                        {/* Single dynamic execution control: Run All (idle) <-> Stop (running).
                            Label, icon, click handler and colour are all derived from runAllStatus. */}
                        {(() => {
                            const running = runAllStatus === 'running';
                            const runControl = running
                                ? { label: 'Stop', icon: <StopCircle sx={{ fontSize: '1rem !important' }} />, onClick: handleStopRunAll, bg: '#dc2626', bgHover: '#b91c1c' }
                                : { label: 'Run All', icon: <PlayCircleOutline sx={{ fontSize: '1rem !important' }} />, onClick: handleRunAll, bg: '#2563eb', bgHover: '#1d4ed8' };
                            return (
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={runControl.icon}
                                    onClick={runControl.onClick}
                                    aria-label={runControl.label}
                                    sx={{ textTransform: "none", backgroundColor: runControl.bg, color: "#fff", height: "32px", minWidth: "104px", fontSize: '0.8rem', boxShadow: 'none', '&:hover': { backgroundColor: runControl.bgHover, boxShadow: 'none' } }}
                                >
                                    {runControl.label}
                                </Button>
                            );
                        })()}

                        <Button
                            variant="outlined"
                            size="small"
                            sx={{ color: "#1bba5d", borderColor: "#1bba5d", height: "32px", px: 2, '&:hover': { borderColor: '#169d4e', backgroundColor: 'rgba(27, 186, 93, 0.04)' } }}
                            onClick={exportAction}
                        >
                            <Typography sx={{ fontWeight: 600, fontSize: "13px", textTransform: "none" }}>
                                Export
                            </Typography>
                        </Button>
                    </Box>
                </Box>
            </Box>

            <Divider sx={{ border: "1px solid #eee" }} />

            <Box ref={containerRef} sx={{ mt: 2, mb: 2, flex: 1, overflowY: "auto", minHeight: 0 }}>
                <DndContext
                    collisionDetection={closestCenter}
                    measuring={{ droppable: { strategy: MeasuringStrategy.BeforeDragging } }}
                    onDragStart={(e) => setActiveId(e.active.id as string)}
                    onDragEnd={(e) => {
                        setActiveId(null);
                        handleDragEnd(e);
                    }}
                    onDragCancel={() => setActiveId(null)}
                >
                    <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                        {steps.map((step, idx) => (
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
                            sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0" } } })
                        }}
                    >
                        {activeId ? (
                            <Box sx={{ background: "#fff", boxShadow: 3, borderRadius: 1, padding: 1, minWidth: 400 }}>
                                {renderStep(steps.find((s) => s.id === activeId)!, steps.findIndex((s) => s.id === activeId))}
                            </Box>
                        ) : null}
                    </DragOverlay>
                </DndContext>

                {showSuggestions && suggestions.length > 0 && (
                    <Box sx={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 99999 }}>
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
                                        "&:hover": { backgroundColor: "#f8fafc" },
                                        "&:first-of-type": { borderTopLeftRadius: "8px", borderTopRightRadius: "8px" },
                                        "&:last-of-type": { borderBottomLeftRadius: "8px", borderBottomRightRadius: "8px" },
                                        color: "#374151",
                                        transition: "background-color 0.15s ease",
                                    }}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (s.isStatement) handleStatementSelect(activeInput!.stepIdx, s.type);
                                        else handleActionSelect(activeInput!.stepIdx, s);
                                    }}
                                    onMouseEnter={() => setHighlightIndex(i)}
                                >
                                    {s.isStatement ? (
                                        <>
                                            <strong style={{ color: s.color }}>{s.displayName}</strong>
                                            <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{s.description}</div>
                                        </>
                                    ) : (
                                        <>
                                            <strong style={{ color: "#1976d2" }}>{s.action}</strong>
                                            {s.description && <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{s.description}</div>}
                                        </>
                                    )}
                                </Box>
                            ))}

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
                                        "&:hover": { backgroundColor: "#f8fafc" },
                                        "&:first-of-type": { borderTopLeftRadius: "8px", borderTopRightRadius: "8px" },
                                        "&:last-of-type": { borderBottomLeftRadius: "8px", borderBottomRightRadius: "8px" },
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
                                    {loc.locatorType && <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>Type: {loc.locatorType}</div>}
                                </Box>
                            ))}

                            {activeInput?.paramName === "apiName" && suggestions.map((api: any, i) => (
                                <Box
                                    key={api.apiName}
                                    sx={{
                                        px: 2,
                                        py: 2,
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        fontFamily: "monospace",
                                        backgroundColor: i === highlightIndex ? "#f3f4f6" : "transparent",
                                        "&:hover": { backgroundColor: "#f8fafc" },
                                        "&:first-of-type": { borderTopLeftRadius: "8px", borderTopRightRadius: "8px" },
                                        "&:last-of-type": { borderBottomLeftRadius: "8px", borderBottomRightRadius: "8px" },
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
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                                        <strong style={{ color: "#7c3aed", fontSize: "14px" }}>{api.apiName}</strong>
                                        {api.method && (
                                            <Box sx={{ ml: 1, px: 1, py: 0.25, backgroundColor: getMethodColor(api.method), borderRadius: "4px", fontSize: "10px", fontWeight: "bold", color: "#fff", textTransform: "uppercase" }}>
                                                {api.method}
                                            </Box>
                                        )}
                                    </Box>
                                    {api.description && <Box sx={{ fontSize: "11px", color: "#6b7280", mb: 1, lineHeight: 1.3 }}>{api.description}</Box>}
                                    {api.url && <Box sx={{ fontSize: "10px", color: "#9ca3af", fontFamily: "monospace", mb: 0.5 }}><strong>URL:</strong> {api.url.length > 40 ? api.url.substring(0, 40) + "..." : api.url}</Box>}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}
            </Box>

            <Dialog open={deleteIdx !== null} onClose={cancelDelete}>
                <DialogTitle>{`Delete step #${deleteIdx !== null ? steps[deleteIdx]?.number : ""}?`}</DialogTitle>
                <DialogActions>
                    <Button onClick={cancelDelete}>No</Button>
                    <Button color="error" onClick={confirmDelete}>Yes</Button>
                </DialogActions>
            </Dialog>

            <ActionParameterModal open={actionParameterModalOpen} onClose={() => setActionParameterModalOpen(false)} ariaLabelledby="action-parameter-modal-title" ariaDescribedby="action-parameter-modal-description" onAddNewParameter={() => console.log("Add new param")} existingParameters={actionParametersState || []} onParameterSave={updateParameters} />
            <AddApiModal open={addApiModalOpen} onClose={() => setAddApiModalOpen(false)} ariaLabelledby="Add New API" ariaDescribedby="Add new api to the test action" parameters={actionParametersState || []} onApiAdd={handleOnApiAdd} />

            <Dialog
                open={customParamModalOpen}
                onClose={() => { setCustomParamModalOpen(false); setParamSearch(""); }}
                fullWidth
                maxWidth="xs"
                slots={{ transition: Grow }}
                aria-labelledby="select-parameter-title"
                slotProps={{
                    paper: { sx: { borderRadius: 3, boxShadow: "0 24px 60px rgba(15, 23, 42, 0.18)" } },
                    backdrop: { sx: { backdropFilter: "blur(3px)", backgroundColor: "rgba(15, 23, 42, 0.45)" } },
                }}
            >
                <DialogTitle id="select-parameter-title" sx={{ p: 2.5, pb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Select Parameter Value</Typography>
                            <Typography variant="body2" color="text.secondary">Choose an existing parameter</Typography>
                        </Box>
                        <IconButton aria-label="Close" size="small" onClick={() => { setCustomParamModalOpen(false); setParamSearch(""); }} sx={{ mt: -0.5, mr: -0.5 }}>
                            <Close fontSize="small" />
                        </IconButton>
                    </Box>
                </DialogTitle>

                <DialogContent dividers sx={{ p: 2.5 }}>
                    <TextField
                        fullWidth
                        size="small"
                        autoFocus
                        placeholder="Search parameters…"
                        value={paramSearch}
                        onChange={(e) => setParamSearch(e.target.value)}
                        slotProps={{ input: { startAdornment: (<InputAdornment position="start"><Search fontSize="small" /></InputAdornment>) } }}
                        sx={{ mb: 1.5 }}
                    />
                    <Box
                        sx={{
                            maxHeight: 260,
                            overflowY: "auto",
                            pr: 0.5,
                            scrollbarWidth: "thin",
                            "&::-webkit-scrollbar": { width: 6 },
                            "&::-webkit-scrollbar-thumb": { backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 3 },
                        }}
                    >
                        {(() => {
                            const q = paramSearch.trim().toLowerCase();
                            const matches = (s: string) => s.toLowerCase().includes(q);
                            // Bucket options into their categories, preserving the existing filter rules and
                            // order (Local -> Input -> Output -> Global). Grouping is presentation only.
                            const local: { name: string; badge: string }[] = [];
                            const input: { name: string; badge: string }[] = [];
                            const output: { name: string; badge: string }[] = [];
                            const global: { name: string; badge: string }[] = [];
                            // Local — loop iterators (local scope) first.
                            if (currentParamIdx) {
                                getLoopIteratorParameters(currentParamIdx.stepIdx).forEach((lp) => {
                                    if (matches(lp.name)) local.push({ name: lp.name, badge: "LOOP" });
                                });
                            }
                            // Action parameters -> Local / Input (incl. input/output hybrid) / Output.
                            actionParametersState.forEach((ap) => {
                                if (!(((currentParamName === "variableName" && ap.paramType !== "input") || (currentParamName !== "variableName")) && matches(ap.name))) return;
                                const entry = { name: ap.name, badge: ap.paramType };
                                if (ap.paramType === "local") local.push(entry);
                                else if (ap.paramType === "output") output.push(entry);
                                else input.push(entry); // input + inputoutput
                            });
                            // Global — last.
                            globalProperties.forEach((gp) => {
                                if (currentParamName !== "variableName" && matches(gp.globalProperty))
                                    global.push({ name: gp.globalProperty, badge: "GLOBAL" });
                            });

                            const sections = [
                                { title: "Local", items: local },
                                { title: "Input", items: input },
                                { title: "Output", items: output },
                                { title: "Global", items: global },
                            ].filter((s) => s.items.length > 0);

                            if (!sections.length)
                                return <Typography sx={{ fontSize: 13, color: "text.secondary", textAlign: "center", py: 3 }}>No parameters found.</Typography>;
                            return (
                                <RadioGroup value={selectedActionParameterName} onChange={(e) => setSelectedActionParameterName(e.target.value)}>
                                    {sections.map((section) => (
                                        <Box key={section.title}>
                                            {renderParamSectionHeader(section.title)}
                                            {section.items.map((it) => renderParamOption(it.name, it.badge))}
                                        </Box>
                                    ))}
                                </RadioGroup>
                            );
                        })()}
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 2.5, py: 1.5 }}>
                    <Button variant="text" size="small" sx={{ textTransform: "none", minWidth: 72 }} onClick={() => { setCustomParamModalOpen(false); setSelectedActionParameterName(""); setParamSearch(""); }}>Cancel</Button>
                    <Button variant="contained" size="small" sx={{ textTransform: "none", minWidth: 88 }} onClick={() => {
                        if (currentParamIdx && currentParamName) {
                            setSteps(prev => {
                                const updated = [...prev];
                                const paramArr = updated[currentParamIdx.stepIdx].parameters || [];
                                const paramIdx = paramArr.findIndex(p => p.name === currentParamName);

                                if (paramIdx !== -1) {
                                    paramArr[paramIdx].value = selectedActionParameterName;
                                    paramArr[paramIdx].type = "PARAMETER";
                                } else {
                                    paramArr.push({ name: currentParamName, value: selectedActionParameterName, type: "PARAMETER" });
                                }
                                updated[currentParamIdx.stepIdx].parameters = paramArr;
                                return updated;
                            });
                        }
                        setCustomParamModalOpen(false);
                        setSelectedActionParameterName("");
                        setParamSearch("");
                    }}>Save</Button>
                </DialogActions>
            </Dialog>

            {activeStatementConfig && (
                <ConditionBuilderModal open={conditionBuilderOpen} onClose={() => setConditionBuilderOpen(false)} onSave={handleConditionSave} statementType={activeStatementConfig.statementType} existingCondition={steps[activeStatementConfig.stepIdx]?.statement?.condition} parameters={[...actionParametersState, ...getLoopIteratorParameters(activeStatementConfig.stepIdx)]} locators={locators} conditionActions={conditionActions} comparisonOperators={comparisonOperators} />
            )}

            {activeStatementConfig && (
                <LoopConfigModal open={statementModalOpen} onClose={() => setStatementModalOpen(false)} onSave={handleLoopConfigSave} statementType={activeStatementConfig.statementType} existingConfig={steps[activeStatementConfig.stepIdx]?.statement?.loopConfig} availableParameters={[...actionParametersState, ...getLoopIteratorParameters(activeStatementConfig.stepIdx)]} />
            )}

            <SetParameterModal open={addParameterModalOpen} onClose={() => setAddParameterModalOpen(false)} onSave={handleParameterAdd} title="Set Parameter Values" paramterData={actionParametersState.filter(param => param.paramType === "input")} />
            <FileUploadModal open={fileUploadModal} onClose={() => setFileUploadModal(false)} onSave={async (data: { name: string, file: File }) => {
                const response = await uploadFile(data.name, data.file, actionId);
                if (response.status >= 400) {
                    toast.error(response.data?.message || 'Failed to upload file.');
                    return;
                }
                await reloadFiles?.();
                setFileUploadModal(false);
            }} />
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
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: step.id });
    if (!isStepVisible) return null;

    return (
        <Box
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                opacity: isDragging ? 0 : 1,
                height: isDragging ? 36 : "auto",
                willChange: "transform",
            }}
            display="flex"
            alignItems="center"
            sx={{ minHeight: 36 }}
        >
            <span {...attributes} {...listeners} style={{ cursor: "grab", display: "flex", alignItems: "center" }}>
                <DragIndicator />
            </span>
            <Box sx={{ width: "90%" }}>{renderStep(step, index)}</Box>
            <IconButton size="small" color="error" onClick={() => handleDeleteStep(index)}>
                <DeleteIcon sx={{ fontSize: 18 }} />
            </IconButton>
        </Box>
    );
}