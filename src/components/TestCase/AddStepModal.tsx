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
  onAdd: (data: { action: { _id: string, name: string }; parameters: ActionParameters[] }) => void;
  allActions: ActionSummary[];
  existingSteps: StepItemType[];
}

const AddStepModal: React.FC<Props> = ({ open, onClose, onAdd, allActions, existingSteps }) => {
  const [action, setAction] = useState<{ _id: string, name: string }>({ _id: "", name: "" });
  const [parameters, setParameters] = useState<ActionParameters[]>([]);
  const [exisitngOutputParams, setExistingOutputParams] = useState<{ label: string; id: string }[]>([]);
  const [globalProperties, setGlobalProperties] = useState<GlobalProperty[]>([]);  // ADD THIS


  const handleSubmit = () => {
    onAdd({ action, parameters });
    setAction({ _id: "", name: "" });
    setParameters([]);
    onClose();
  };

  const onActionSelect = (option: contextOption | null) => {
    if (option) {
      setAction({ _id: option.id, name: option.label });
      setParameters(allActions.find((action) => action._id === option.id)?.parameters || []);
    }
  }

  const updateParam = (index: number, field: keyof ActionParameters, value: string, outputParameterActionId?: string) => {
    const updatedParams = [...parameters];
    updatedParams[index] = {
      ...updatedParams[index],
      [field]: value,
      outputParameterActionId: outputParameterActionId
    };
    console.log("Updated Parameters:", updatedParams);
    setParameters(updatedParams);
  }

  const onOutputParameterSelect = (option: contextOption | null) => {
    if(option){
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
    const fetchGlobalProperties = async () => {
      const response = await getGlobalProperties();
      if (response.data?.data) {
        setGlobalProperties(response.data.data);
      }
    };
    fetchGlobalProperties();
  }, []);


  useEffect(()=>{
    const outputParams = existingSteps.flatMap(step => 
      step.parameters
        .filter(p => p.paramType === "output" || p.paramType === "inputoutput")
        .map(p => ({ label: `${step.action}->${p.name}`, id: `${step.id}__${p.name}`}))
    );
    const globalParams = globalProperties.map(gp => ({
      label: `${gp.globalProperty} | GLOBAL`,
      id: `global__${gp.globalProperty}`,
    }));
    setExistingOutputParams([...outputParams, ...globalParams]);
  },[existingSteps, globalProperties]); 



  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Add Step</DialogTitle>

      <DialogContent>
        <Stack spacing={2} mt={1}>
          <SearchableDropdown
            label="Action Name"
            data={allActions.map((action) => ({
              label: action.actionName,
              id: action._id,
            }))}
            onSelect={onActionSelect}
          />

          <Typography variant="subtitle2">Parameters:</Typography>

          {parameters.map((p, idx) => {
            if (p.paramType === "input" || p.paramType === "inputoutput")
              return (
                <Stack direction="row" spacing={1} key={idx}>
                  <TextField
                    label="Name"
                    value={p.name}
                    disabled
                    fullWidth
                  />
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
                        height:"9.5vh"
                      }
                    }}
                  />
                </Stack>
              )
          })}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Add Step
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddStepModal;
