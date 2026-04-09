import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Typography,
} from "@mui/material";
import SearchableDropdown from "../common/SearchableDropdown";
import { ActionParameters, ActionSummary } from "@/types/testAction.types";
import { contextOption } from "@/types/context.types";
import { StepItemType } from "@/types/testCase.types";
import { getGlobalProperties } from "@/api/globalProperties.api";  // ADD THIS
import { GlobalProperty } from "@/types/globalProperty";           // ADD THIS


interface Props {
  open: boolean;
  onClose: () => void;
  selectedStep: { action: { _id: string; name: string }; parameters: ActionParameters[]; };
  onUpdate: (updated: { action: { _id: string; name: string }; parameters: ActionParameters[]; }) => void;
  allActions: ActionSummary[];
  existingSteps: StepItemType[];
}

const EditStepModal: React.FC<Props> = ({
  open,
  onClose,
  selectedStep,
  onUpdate,
  allActions,
  existingSteps,
}) => {
  const [action, setAction] = useState<{ _id: string; name: string }>({
    _id: "",
    name: "",
  });

  const [parameters, setParameters] = useState<ActionParameters[]>([]);
  const [exisitngOutputParams, setExistingOutputParams] = useState<{ label: string; id: string }[]>([]);
    const [globalProperties, setGlobalProperties] = useState<GlobalProperty[]>([]);  // ADD THIS

    useEffect(() => {
    const fetchGlobalProperties = async () => {
      const response = await getGlobalProperties();
      if (response.data?.data) {
        setGlobalProperties(response.data.data);
      }
    };
    fetchGlobalProperties();
  }, []);

  // Pre-fill values when modal opens
  useEffect(() => {
    if (selectedStep) {
      setAction(selectedStep.action);
      setParameters(selectedStep.parameters || []);
    }
  }, [selectedStep, open]);

  const onActionSelect = (option: contextOption | null) => {
    if (option) {
      setAction({ _id: option.id, name: option.label });

      // Load default parameters for selected action
      const params = allActions.find((a) => a._id === option.id)?.parameters || [];
      setParameters(params);
    }
  };

  const updateParam = (index: number, field: keyof ActionParameters, value: string, outputParameterActionId?: string) => {
    const updated = [...parameters];
    updated[index] = { ...updated[index], [field]: value, outputParameterActionId: outputParameterActionId };
    setParameters(updated);
  };

  const handleSubmit = () => {
    onUpdate({ action, parameters });
    onClose();
  };

  const onOutputParameterSelect = (option: contextOption | null) => {
    if (option) {
      const isGlobal = option.id.startsWith('global__');
      const outputParameterActionId = isGlobal
        ? undefined
        : option.id.split('__')[0].split('_')[1];
      const value = isGlobal
        ? option.id.replace('global__', '')   // save plain name e.g. "BASE_URL"
        : `${option.label}`;
      updateParam(option.extraInfo as number, "value", value, outputParameterActionId);
      console.log("Selected output parameter:", option);
    }
  }


  useEffect(() => {
    const selectedStepIndex = existingSteps.findIndex(step => step.id.includes(selectedStep.action._id));
    console.log("Selected Step Index:", selectedStep);
    console.log("Existing Steps:", existingSteps);
    const outputParams = existingSteps
      .filter((_step, index) => index < selectedStepIndex)
      .flatMap(step =>
        step.parameters
          .filter(p => p.paramType === "output" || p.paramType === "inputoutput")
          .map(p => ({ label: `${step.action}->${p.name}`, id: `${step.id}__${p.name}` }))
      );
    console.log("Output Params:", outputParams);
    const globalParams = globalProperties.map(gp => ({
      label: `${gp.globalProperty} | GLOBAL`,
      id: `global__${gp.globalProperty}`,
    }));

    setExistingOutputParams([...outputParams, ...globalParams]);
  }, [existingSteps, selectedStep, globalProperties]);


  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Step</DialogTitle>

      <DialogContent>
        <Stack spacing={2} mt={1}>
          {/* Action dropdown does NOT need pre-selected value inside SearchableDropdown */}
          <SearchableDropdown
            label="Action Name"
            data={allActions.map((a) => ({
              label: a.actionName,
              id: a._id,
            }))}
            onSelect={onActionSelect}
            selectedValue={{ label: action.name, id: action._id }}
          />

          <Typography variant="subtitle2">Parameters:</Typography>

          {parameters.map((p, idx) => {
            if (p.paramType === "input" || p.paramType === "inputoutput")
              return (
                <Stack key={idx} direction="row" spacing={1}>
                  <TextField label="Name" value={p.name} disabled fullWidth />
                  {/* <TextField
                  label="Value"
                  value={p.value}
                  onChange={(e) => updateParam(idx, "value", e.target.value)}
                  fullWidth
                /> */}
                  <SearchableDropdown
                    label="Value"
                    data={exisitngOutputParams}
                    onSelect={onOutputParameterSelect}
                    allowCustomValue={true}
                    extraProps={idx}
                    selectedValue={p.value ? { label: p.value, id: p.value, extraInfo: idx } : null}
                    sx={{
                      width: '100%',
                      '& .MuiOutlinedInput-root': {
                        height: "9.5vh"
                      }
                    }}
                  />
                </Stack>
              )
          })}
        </Stack>
        <Typography variant="caption" color="text.secondary">
          * Hit Enter after entering a custom value
        </Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditStepModal;
