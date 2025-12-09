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

interface Props {
  open: boolean;
  onClose: () => void;
  selectedStep: { action: { _id: string; name: string }; parameters: ActionParameters[]; };
  onUpdate: (updated: { action: { _id: string; name: string }; parameters: ActionParameters[]; }) => void;
  allActions: ActionSummary[];
}

const EditStepModal: React.FC<Props> = ({
  open,
  onClose,
  selectedStep,
  onUpdate,
  allActions,
}) => {
  const [action, setAction] = useState<{ _id: string; name: string }>({
    _id: "",
    name: "",
  });

  const [parameters, setParameters] = useState<ActionParameters[]>([]);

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

  const updateParam = (index: number, field: keyof ActionParameters, value: string) => {
    const updated = [...parameters];
    updated[index] = { ...updated[index], [field]: value };
    setParameters(updated);
  };

  const handleSubmit = () => {
    onUpdate({ action, parameters });
    onClose();
  };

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
            if(p.paramType === "input" || p.paramType === "inputoutput")
            return (
              <Stack key={idx} direction="row" spacing={1}>
                <TextField label="Name" value={p.name} disabled fullWidth />
                <TextField
                  label="Value"
                  value={p.value}
                  onChange={(e) => updateParam(idx, "value", e.target.value)}
                  fullWidth
                />
              </Stack>
            )
          })}
        </Stack>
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
