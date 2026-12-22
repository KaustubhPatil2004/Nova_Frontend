import { GlobalProperty } from '@/types/globalProperty';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Checkbox,
    FormControlLabel,
    Autocomplete,
} from '@mui/material';
import { useEffect, useState } from 'react';


interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: GlobalProperty, isEdit: boolean) => void;
    editData?: GlobalProperty | null;
    // When set (and editData is null), the dialog opens pre-filled for CLONE — save creates a NEW record.
    cloneData?: GlobalProperty | null;
    // Existing App Environments (from already-loaded global properties) offered as suggestions.
    environmentOptions?: string[];
}

export default function GlobalPropertyModal({
    open,
    onClose,
    onSave,
    editData,
    cloneData,
    environmentOptions = []
}: Props) {
    const [globalProperty, setGlobalProperty] = useState('');
    const [appEnvironment, setAppEnvironment] = useState('');
    const [value, setValue] = useState('');
    const [isProtected, setIsProtected] = useState(false);


    useEffect(() => {
        // The dialog stays mounted while closed, so reset on every open. Otherwise a second "Add" in a
        // row (editData and cloneData both still null) would show the previously typed values.
        if (!open) return;
        // Pre-fill from editData (edit) or cloneData (clone). Clone keeps create semantics (no id).
        const source = editData ?? cloneData;
        if (source) {
            setGlobalProperty(source.globalProperty);
            setAppEnvironment(source.appEnvironment);
            // The list endpoint never sends a protected property's real value, only the display
            // mask '••••••' — editing relies on that mask meaning "leave the stored secret
            // unchanged" (see GlobalProperties.handleSave), but a clone creates a brand-new record
            // with nothing to fall back to, so carrying the mask forward here would save it as the
            // clone's literal (blank, after that same handleSave strips it) secret. Force the user
            // to supply a real value for a protected clone instead.
            const isProtectedClone = !editData && !!cloneData && source.isProtected;
            setValue(isProtectedClone ? '' : source.value);
            setIsProtected(source.isProtected);
        } else {
            setGlobalProperty('');
            setAppEnvironment('');
            setValue('');
            setIsProtected(false);
        }
    }, [open, editData, cloneData]);




    const handleSave = () => {
        onSave({
            id: editData?.id || Date.now().toString(),
            globalProperty,
            appEnvironment,
            value,
            isProtected
        }, !!editData);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {editData ? 'Edit Global Property' : 'Add Global Property'}
            </DialogTitle>

            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                    <TextField
                        label="Global Property"
                        value={globalProperty}
                        onChange={(e) => setGlobalProperty(e.target.value)}
                        required
                        fullWidth
                    />
                    <Autocomplete
                        freeSolo
                        options={environmentOptions}
                        value={appEnvironment}
                        onChange={(_, newValue) => setAppEnvironment(newValue ?? '')}
                        onInputChange={(_, newInputValue) => setAppEnvironment(newInputValue)}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="App Environment"
                                required
                                fullWidth
                            />
                        )}
                    />
                    <TextField
                        label="Value"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        required
                        fullWidth
                        helperText={
                            !editData && !!cloneData && isProtected
                                ? "This property is protected — its value isn't copied. Enter a new one."
                                : undefined
                        }
                    />
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={isProtected}
                                onChange={(e) => setIsProtected(e.target.checked)}
                            />
                        }
                        label="Mark as Protected (Sensitive)"
                    />


                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={!globalProperty || !appEnvironment || !value}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}
