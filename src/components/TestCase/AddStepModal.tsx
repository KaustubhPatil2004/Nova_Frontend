import React, { useState } from "react";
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
  onAdd: (data: { action: { _id: string, name: string }; parameters: ActionParameters[] }) => void;
  allActions: ActionSummary[];
}

const AddStepModal: React.FC<Props> = ({ open, onClose, onAdd, allActions }) => {
  const [action, setAction] = useState<{ _id: string, name: string }>({ _id: "", name: "" });
  const [parameters, setParameters] = useState<ActionParameters[]>([]);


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

  const updateParam = (index: number, field: keyof ActionParameters, value: string) => {
    const updatedParams = [...parameters];
    updatedParams[index] = {
      ...updatedParams[index],
      [field]: value,
    };
    setParameters(updatedParams);
  }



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
          Add Step
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddStepModal;
