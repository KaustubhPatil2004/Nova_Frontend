import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Stack, Typography } from "@mui/material";
import SearchableDropdown from "../common/SearchableDropdown";
import { ActionParameters, ActionSummary } from "@/types/testAction.types";
import { contextOption } from "@/types/context.types";
import { StepItemType } from "@/types/testCase.types";
import { getGlobalProperties } from "@/api/globalProperties.api";  
import { GlobalProperty } from "@/types/globalProperty";           

interface Props {
  open: boolean;
  onClose: () => void;
  selectedStep: { action: { _id: string; name: string }; parameters: ActionParameters[]; };
  onUpdate: (updated: { action: { _id: string; name: string }; parameters: ActionParameters[]; }) => void;
  allActions: ActionSummary[];
  existingSteps: StepItemType[];
}

const EditStepModal: React.FC<Props> = ({ open, onClose, selectedStep, onUpdate, allActions, existingSteps }) => {
  const [action, setAction] = useState<{ _id: string; name: string }>({ _id: "", name: "" });
  const [parameters, setParameters] = useState<ActionParameters[]>([]);
  const [exisitngOutputParams, setExistingOutputParams] = useState<{ label: string; id: string }[]>([]);
  const [globalProperties, setGlobalProperties] = useState<GlobalProperty[]>([]);  

  useEffect(() => {
    const fetchGlobalProperties = async () => {
      const response = await getGlobalProperties();
      if (response.data?.data) { setGlobalProperties(response.data.data); }
    };
    fetchGlobalProperties();
  }, []);

  useEffect(() => {
    if (selectedStep) {
      setAction(selectedStep.action);
      setParameters(selectedStep.parameters || []);
    }
  }, [selectedStep, open]);

  const onActionSelect = (option: contextOption | null) => {
    if (option) {
      setAction({ _id: option.id, name: option.label });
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
      const outputParameterActionId = isGlobal ? undefined : option.id.split('__')[0].split('_')[1];
      const value = isGlobal ? option.id.replace('global__', '') : `${option.label}`;
      updateParam(option.extraInfo as number, "value", value, outputParameterActionId);
    }
  };

  useEffect(() => {
    const selectedStepIndex = existingSteps.findIndex(step => step.id.includes(selectedStep.action._id));
    const outputParams = existingSteps
      .filter((_step, index) => index < selectedStepIndex)
      .flatMap(step =>
        step.parameters
          .filter(p => p.paramType === "output" || p.paramType === "inputoutput")
          .map(p => ({ label: `${step.action}->${p.name}`, id: `${step.id}__${p.name}` }))
      );
    const globalParams = globalProperties.map(gp => ({ label: `${gp.globalProperty} | GLOBAL`, id: `global__${gp.globalProperty}` }));
    setExistingOutputParams([...outputParams, ...globalParams]);
  }, [existingSteps, selectedStep, globalProperties]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '10px' } }}>
      <DialogTitle sx={{ fontFamily: 'Segoe UI', fontWeight: 700 }}>Edit Step</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <SearchableDropdown
            label="Action Name"
            data={allActions.map((a) => ({ label: a.actionName, id: a._id }))}
            onSelect={onActionSelect}
            selectedValue={{ label: action.name, id: action._id }}
          />
          <Typography variant="subtitle2" sx={{ fontFamily: 'Segoe UI', fontWeight: 600, color: '#475569' }}>Parameters:</Typography>
          {parameters.map((p, idx) => {
            if (p.paramType === "input" || p.paramType === "inputoutput")
              return (
                <Stack key={idx} direction="row" spacing={1} alignItems="center">
                  <TextField label="Name" value={p.name} disabled fullWidth size="small" InputProps={{ sx: { fontFamily: 'Segoe UI', backgroundColor: '#f8fafc' } }} />
                  <SearchableDropdown
                    label="Value"
                    data={exisitngOutputParams}
                    onSelect={onOutputParameterSelect}
                    allowCustomValue={true}
                    extraProps={idx}
                    selectedValue={p.value ? { label: p.value, id: p.value, extraInfo: idx } : null}
                  />
                </Stack>
              )
          })}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2, pt: 0 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', fontFamily: 'Segoe UI', color: '#64748b' }}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} sx={{ textTransform: 'none', fontFamily: 'Segoe UI', backgroundColor: '#2563eb', boxShadow: 'none' }}>Update</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditStepModal;