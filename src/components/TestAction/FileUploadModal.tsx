import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
} from '@mui/material';

interface FileUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    file: File;
  }) => void;
}

const MAX_FILE_SIZE_MB = 10;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/jpg',
  'image/*',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

export default function FileUploadModal({
  open,
  onClose,
  onSave,
}: FileUploadModalProps) {
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');

  const resetState = () => {
    setName('');
    setFile(null);
    setError('');
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return 'File size must be less than 10 MB';
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Unsupported file type';
    }

    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }

    setError('');
    setFile(selectedFile);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    if (!file) {
      setError('Please select a file');
      return;
    }

    onSave({ name, file });
    console.log("file uploaded successfully...");
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Upload File</DialogTitle>

      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="File Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter a name for this file"
            fullWidth
            required
          />

          <Button variant="outlined" component="label">
            Select File
            <input
              type="file"
              hidden
              onChange={handleFileChange}
              accept=".jpg,.jpeg,.png,.img,.doc,.docx,.xls,.xlsx,.txt,.pdf"
            />
          </Button>

          {file && (
            <Typography variant="body2" color="text.secondary">
              Selected File: <strong>{file.name}</strong> ({(file.size / (1024 * 1024)).toFixed(2)} MB)
            </Typography>
          )}

          <Typography variant="caption" color="text.secondary">
            Allowed types: JPG, PNG, DOC, DOCX, XLS, XLSX, TXT, PDF (Max 10MB)
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!name.trim() || !file}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
