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
} from '@mui/material';
import { useEffect, useState } from 'react';


interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: GlobalProperty, isEdit: boolean) => void;
    editData?: GlobalProperty | null;
}

export default function GlobalPropertyModal({
    open,
    onClose,
    onSave,
    editData
}: Props) {
    const [globalProperty, setGlobalProperty] = useState('');
    const [appEnvironment, setAppEnvironment] = useState('');
    const [value, setValue] = useState('');
    const [isProtected, setIsProtected] = useState(false);


    useEffect(() => {
        if (editData) {
            setGlobalProperty(editData.globalProperty);
            setAppEnvironment(editData.appEnvironment);
            setValue(editData.value);
            setIsProtected(editData.isProtected);
        } else {
            setGlobalProperty('');
            setAppEnvironment('');
            setValue('');
            setIsProtected(false);
        }
    }, [editData]);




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
                    <TextField
                        label="App Environment"
                        value={appEnvironment}
                        onChange={(e) => setAppEnvironment(e.target.value)}
                        required
                        fullWidth
                    />
                    <TextField
                        label="Value"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        required
                        fullWidth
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
