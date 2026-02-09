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

interface Props {
    testActions?: testAction[];
    onStepDataUpdate: (steps: StepItemType[]) => void;
    actionExecutionStatus: 'RUNNING' | 'SUCCESS' | 'FAILED' |  'NOT_STARTED';
    executionStatusId?: string;
    handleExecuteAction?: (action: string, testCaseParameters: ActionParameters[]) => void;
}

export default function TestCaseEditor({ testActions, onStepDataUpdate, actionExecutionStatus="NOT_STARTED", executionStatusId, handleExecuteAction }: Props) {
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
    }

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
                            id: `${crypto.randomUUID()}_${ta.actionId}_${index}`,
                            position: index + 1,
                            action: summary?.actionName || "",
                            parameters: ta.parameters || []
                        };
                    });

                    onStepDataUpdate(detailedSteps);
                    setSteps(detailedSteps);
                }
                else {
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
        <>
            <Stack spacing={2} ml={2} mt={2}>
                <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext
                        items={steps.map((s) => s.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {steps.map((step) => {
                            const executionStatus = executionStatusId === step.id.split('_')[1] ? actionExecutionStatus : 'NOT_STARTED';
                            return(
                                <StepItem key={step.id} step={step} handleDeleteAction={handleDeleteAction} onUpdateStepHandler={onUpdateStepHandler} actionExecutionStatus={executionStatus} handleExecuteAction={handleExecuteAction}/>
                            );
                        })}
                    </SortableContext>
                </DndContext>
            </Stack>
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={2} mb={2} ml={2} mr={2} sx={{ flexWrap: 'wrap', gap: 1 }}>
                <Button variant="contained" onClick={() => setOpen(true)} startIcon={<Add />} sx={{
                    backgroundColor: '#e8ebebff',
                    fontFamily: 'Segoe UI',
                    fontWeight: 'simple',
                    color: '#555555ff',

                }}>
                    Add Step
                </Button>

            </Box>

            <AddStepModal open={open} onClose={() => setOpen(false)} onAdd={addStep} allActions={allActions} existingSteps={steps} />
            <EditStepModal open={openUpdate} onClose={() => setOpenUpdate(false)} onUpdate={updateStep} allActions={allActions} selectedStep={selectedStep.current} existingSteps={steps} />
            <Dialog open={openWarningDialog} onClose={closeWarningDialog}>
                <DialogTitle>Invalid Move</DialogTitle>

                <DialogContent>
                    <DialogContentText>
                        This step depends on output that hasn’t been generated yet.
                    </DialogContentText>
                </DialogContent>

                <DialogActions>
                    <Button onClick={closeWarningDialog} color="warning" variant="contained">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

        </>
    );
}