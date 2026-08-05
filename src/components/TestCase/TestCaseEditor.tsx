import { useEffect, useRef, useState } from "react";
import { DndContext, closestCenter, DragEndEvent } from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
    arrayMove,
} from "@dnd-kit/sortable";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack } from "@mui/material";
import AddStepModal from "./AddStepModal";
import StepItem from "./StepItem";
import { StepItemType, testAction } from "@/types/testCase.types";
import { getActionDetailsFromActionIds, getAllActionDetails } from "@/api/testAction.api";
import { ActionParameters, ActionSummary } from "@/types/testAction.types";
import { Add } from "@mui/icons-material";
import EditStepModal from "./EditStepModal";
import { useNavigate } from "react-router-dom";

interface Props {
    testActions?: testAction[];
    onStepDataUpdate: (steps: StepItemType[]) => void;
    actionExecutionStatus: 'RUNNING' | 'SUCCESS' | 'FAILED' | 'NOT_STARTED';
    executionStatusId?: string;
    handleExecuteAction?: (action: string, testCaseParameters: ActionParameters[]) => void;
}

export default function TestCaseEditor({ testActions, onStepDataUpdate, actionExecutionStatus = "NOT_STARTED", executionStatusId, handleExecuteAction }: Props) {
    const navigate = useNavigate();
    const [steps, setSteps] = useState<StepItemType[]>([]);
    const [open, setOpen] = useState(false);
    const [openUpdate, setOpenUpdate] = useState(false);
    const [allActions, setAllActions] = useState<ActionSummary[]>([]);
    const updateStepIndex = useRef<number>(-1);
    const selectedStep = useRef<{ action: { _id: string; name: string }; parameters: ActionParameters[] }>({ action: { _id: "", name: "" }, parameters: [] });
    const [openWarningDialog, setOpenWarningDialog] = useState(false);

    const closeWarningDialog = () => {
        setOpenWarningDialog(false);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = steps.findIndex((s) => s.id === active.id);
        const newIndex = steps.findIndex((s) => s.id === over.id);

        const reordered = arrayMove(steps, oldIndex, newIndex).map(
            (step, idx) => ({
                ...step,
                position: idx + 1,
            })
        );
        let isOutputVariablePositionCorrect = true;
        for (let i = 0; i < reordered.length; i++) {
            const step = reordered[i];
            step.parameters.forEach((param) => {
                if (param.outputParameterActionId) {
                    const referencedStepIndex = reordered.findIndex(s => s.id.includes(`_${param.outputParameterActionId}`));
                    if (referencedStepIndex >= i) {
                        isOutputVariablePositionCorrect = false;
                    }
                }
            });
        }
        if (!isOutputVariablePositionCorrect) {
            setOpenWarningDialog(true);
            return;
        } else {
            onStepDataUpdate(reordered);
            setSteps(reordered);
        }
    };

    const handleDeleteAction = (step: StepItemType) => {
        const updatedSteps = steps.filter(s => s.id !== step.id)
            .map((step, index) => ({
                ...step,
                position: index + 1,
            }));
        onStepDataUpdate(updatedSteps);
        setSteps(updatedSteps);
    };

    const onUpdateStepHandler = (step: StepItemType) => {
        selectedStep.current = {
            action: { _id: step.id.split('_')[1], name: step.action },
            parameters: step.parameters
        };
        updateStepIndex.current = step.position;
        setOpenUpdate(true);
    };

    const updateStep = (updated: { action: { _id: string; name: string }; parameters: ActionParameters[]; }) => {
        const updatedSteps = steps.map(step => {
            if (step.action === updated.action.name && step.position === updateStepIndex.current) {
                return {
                    ...step,
                    position: updateStepIndex.current,
                    parameters: updated.parameters,
                };
            }
            return step;
        });
        onStepDataUpdate(updatedSteps);
        setSteps(updatedSteps);
        return;
    };

    const addStep = (data: { action: { _id: string, name: string }; parameters: any[] }) => {
        const newStep: StepItemType = {
            id: `${crypto.randomUUID()}_${data.action._id}`,
            position: steps.length + 1,
            action: data.action.name,
            parameters: data.parameters,
        };

        onStepDataUpdate([...steps, newStep]);
        setSteps((prev) => [...prev, newStep]);
    };

    useEffect(() => {
        async function fetchActionDetails() {
            if (testActions) {
                const actionIds = testActions.map(t => t.actionId);
                const actionDetails = await getActionDetailsFromActionIds(actionIds);

                if (actionDetails.status === 200 || actionDetails.status === 304) {
                    const actionSummaryMap = new Map(
                        actionDetails.data.data.map(summary => [summary._id, summary])
                    );

                    const detailedSteps: StepItemType[] = testActions.map((ta, index) => {
                        const summary = actionSummaryMap.get(ta.actionId);
                        return {
                            // FIXED: Added index suffix to ensure unique tracking ID constraints are preserved
                            id: `${crypto.randomUUID()}_${ta.actionId}_${index}`,
                            position: index + 1,
                            action: summary?.actionName || "",
                            parameters: ta.parameters || []
                        };
                    });

                    onStepDataUpdate(detailedSteps);
                    setSteps(detailedSteps);
                } else {
                    setSteps([]);
                }
            }
        }

        async function fetchAllActions() {
            const actionDetails = await getAllActionDetails();
            setAllActions(actionDetails.data.data);
        }
        fetchActionDetails();
        fetchAllActions();
    }, [testActions, allActions.length]);

    return (
        <Box sx={{ width: "100%", p: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    maxHeight: 'calc(98vh - 120px)',
                    pr: 0.5,
                    '&::-webkit-scrollbar': { width: '4px' },
                    '&::-webkit-scrollbar-thumb': { backgroundColor: '#cbd5e1', borderRadius: '4px' }
                }}
            >
                <Stack spacing={0.5} sx={{ width: "100%" }}>
                    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                        <SortableContext
                            items={steps.map((s) => s.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            {steps.map((step) => {
                                // FIXED: Matches step execution dynamically across unique IDs or matching action patterns safely
                                const executionStatus = (executionStatusId === step.id || executionStatusId === step.id.split('_')[1])
                                    ? actionExecutionStatus
                                    : 'NOT_STARTED';
                                return (
                                    // ✅ Updated Mapping Layout:
                                    <StepItem
                                        key={step.id}
                                        step={step}
                                        handleDeleteAction={handleDeleteAction}
                                        onUpdateStepHandler={onUpdateStepHandler}
                                        actionExecutionStatus={executionStatus}
                                        handleExecuteAction={handleExecuteAction}
                                        // Disable every row's Run All while any action is executing (shared browser session).
                                        isExecutionActive={actionExecutionStatus === 'RUNNING'}
                                        // Add this line to pass down the navigation callback:
                                        onActionRedirect={(actionId) => navigate(`/test-actions/${actionId}`)}
                                    />
                                );
                            })}
                        </SortableContext>
                    </DndContext>
                </Stack>
            </Box>

            <Box display="flex" justifyContent="flex-start" alignItems="center" mt={2} mb={1}>
                <Button
                    variant="contained"
                    onClick={() => setOpen(true)}
                    startIcon={<Add />}
                    sx={{
                        backgroundColor: '#2563eb',
                        color: '#fff',
                        
                        fontWeight: 600,
                        fontSize: '0.825rem',
                        textTransform: 'none',
                        borderRadius: '6px',
                        boxShadow: 'none',
                        px: 2.5,
                        py: 0.75,
                        '&:hover': { backgroundColor: '#1d4ed8', boxShadow: 'none' }
                    }}
                >
                    Add Step
                </Button>
            </Box>

            <AddStepModal open={open} onClose={() => setOpen(false)} onAdd={addStep} allActions={allActions} existingSteps={steps} />
            <EditStepModal open={openUpdate} onClose={() => setOpenUpdate(false)} onUpdate={updateStep} allActions={allActions} selectedStep={selectedStep.current} existingSteps={steps} />

            <Dialog open={openWarningDialog} onClose={closeWarningDialog} PaperProps={{ sx: { borderRadius: "10px" } }}>
                <DialogTitle sx={{ fontWeight: 700, fontSize: "1.05rem" }}>Invalid Move</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ fontSize: "0.875rem", color: "#475569" }}>
                        This step depends on output that hasn’t been generated yet. Please correct your action parameter tree index order.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={closeWarningDialog} color="warning" variant="contained" sx={{ textTransform: "none", boxShadow: "none" }}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}