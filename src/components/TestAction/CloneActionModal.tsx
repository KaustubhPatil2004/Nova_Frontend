import { cloneAction } from '@/api/testAction.api';
import { CloneActionRequest } from '@/types/testAction.types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box
} from '@mui/material';
import { useEffect, useState } from 'react';

interface CloneActionModalProps {
  open: boolean;
  onClose: () => void;
  actionData: {
    id: string,
    actionName: string;
    description: string;
    context: string;
  };
  onSave: (data: {
    actionId: string,
    actionName: string;
    description: string;
  }) => void;
}

export default function CloneActionModal({
  open,
  onClose,
  actionData,
  onSave
}: CloneActionModalProps) {
  const [actionName, setActionName] = useState('');
  const [description, setDescription] = useState('');
  const [context, setContext] = useState('');

  useEffect(() => {
    if (actionData) {
      setActionName(`${actionData.actionName}_Copy`);
      setDescription(actionData.description || '');
      setContext(actionData.context);
    }
  }, [actionData]);

  const handleSave = async () => {
    try {
      const cloneRequest: CloneActionRequest = {
        id: actionData?.id,
        description,
        actionName
      };
      const response = await cloneAction(cloneRequest);
      if (response.status === 200 || response.status === 201) {
        const actionId = response.data.id;
        onSave({
          actionId,
          actionName,
          description
        });
      }
    } catch (error) {
      console.error('Failed to clone test action', error);
    } finally {
      onClose();
    }
    };

    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Clone Test Action</DialogTitle>

        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Action Name"
              value={actionName}
              onChange={(e) => setActionName(e.target.value)}
              required
              fullWidth
            />

            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />

            <TextField
              label="Context"
              value={context}
              disabled
              fullWidth
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!actionName.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
