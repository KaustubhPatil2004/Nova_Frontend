import {
    Box,
    Modal,
    Typography,
    Button,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    IconButton,
    Stack
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import { useState, useEffect } from "react";
import SearchableDropdown from "../common/SearchableDropdown";
import { Parameter } from "@/types/testAction.types";

interface CustomParameter {
    id: string;
    name: string;
    type: string;
    value: string;
    description: string;
    paramType: "input" | "output" | "inputoutput" | "local";
    isNew?: boolean;       // if created newly
    editing?: boolean;     // for edit mode
}

interface ActionParameterModalProps {
    open: boolean;
    onClose: () => void;
    ariaLabelledby: string;
    ariaDescribedby: string;
    onAddNewParameter: () => void;
    existingParameters: Parameter[];
    onParameterSave: (params: Parameter[]) => void;
}

const inputStyle = {
    width: "100%",
    border: "1px solid #ccc",
    borderRadius: "4px",
    padding: "6px 8px",
    fontSize: "14px",
    fontFamily: "roboto, sans-serif"
};

export default function ActionParameterModal({
    open,
    onClose,
    ariaLabelledby,
    ariaDescribedby,
    existingParameters,
    onParameterSave
}: ActionParameterModalProps) {
    const [rows, setRows] = useState<CustomParameter[]>([]);

    // Load existing parameters into local state
    useEffect(() => {
        setRows(existingParameters.map(p => ({ id: crypto.randomUUID(), name: p.name, type: p.type, value: p.value||"", description: p.description, paramType: p.paramType, isNew: false, editing: false })));
    }, [existingParameters]);

    // Add New Parameter
    const handleAddNew = () => {
        const newParam: CustomParameter = {
            id: crypto.randomUUID(),
            name: "",
            type: "",
            value: "",
            description: "",
            paramType: "input",
            isNew: true,
            editing: true
        };
        setRows(prev => [...prev, newParam]);
    };

    // Update A Field
    const handleFieldChange = (id: string, field: keyof Parameter, value: any) => {
        setRows(prev =>
            prev.map(p => (p.id === id ? { ...p, [field]: value } : p))
        );
    };

    // Enable editing
    const handleEdit = (id: string) => {
        setRows(prev => prev.map(p => (p.id === id ? { ...p, editing: true } : p)));
    };

    // Save a row
    const handleSaveRow = (id: string) => {
        setRows(prev =>
            prev.map(p => (p.id === id ? { ...p, editing: false, isNew: false } : p))
        );
    };

    // Delete row
    const handleDelete = (id: string) => {
        setRows(prev => prev.filter(p => p.id !== id));
    };

    // Save all parameters (final CTA)
    const handleFinalSave = () => {
        const formattedParams: Parameter[] = rows.map(r => ({
            name: r.name,
            type: r.type,
            value: r.value,
            description: r.description,
            paramType: r.paramType
        }));
        onParameterSave(formattedParams);
        onClose();
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
        >
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 650,
                    bgcolor: "background.paper",
                    boxShadow: 24,
                    p: 3,
                    borderRadius: 2,
                    maxHeight: "80vh",
                    overflowY: "auto"
                }}
            >
                {/* Header */}
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography id={ariaLabelledby} variant="h6" fontWeight={600}>
                        Custom Parameters
                    </Typography>

                    <Button variant="contained" color="primary" onClick={handleAddNew}>
                        + Add Parameter
                    </Button>
                </Stack>

                {/* Table */}
                <Box sx={{ width: "100%", overflowX: "auto" }}>

                    <Table sx={{ minWidth: 800 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Type</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Default Value</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Description</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Param Type</TableCell>
                                <TableCell align="center" sx={{ fontWeight: "bold" }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {rows.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 4, opacity: 0.6 }}>
                                        No parameters added yet.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                rows.map((param) => {
                                    const isEditing = param.editing;

                                    return (
                                        <TableRow key={param.id}>
                                            <TableCell>
                                                <input
                                                    style={inputStyle}
                                                    value={param.name}
                                                    onChange={(e) => handleFieldChange(param.id, "name", e.target.value)}
                                                    placeholder="Name"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <SearchableDropdown
                                                    data={[{ label: 'string', id: 'string' }, { label: 'number', id: 'number' }, { label: 'boolean', id: 'boolean', }, { label: 'any', id: 'any' }]}
                                                    selectedValue={{ label: param.type, id: param.type }}
                                                    onSelect={(value) => handleFieldChange(param.id, "type", value?.label)}
                                                    label="Select Type"
                                                    sx={{
                                                        width: '130px',
                                                        fontSize: "14px",
                                                        height: "30px",
                                                        // Keep the "Select Type" label fixed so it never jumps upward when the
                                                        // dropdown opens — pin it to the shrunk position across all states.
                                                        '& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused, & .MuiInputLabel-root.MuiFormLabel-filled': {
                                                            transform: 'translate(14px, -9px) scale(1) !important',
                                                            fontSize: '0.65rem !important',
                                                        },
                                                        // Keep the control visually stable while open: lighten it slightly,
                                                        // then restore to normal once focus leaves (a value is selected).
                                                        '& .MuiInputBase-root': { transition: 'opacity 0.2s ease-in-out' },
                                                        '&:focus-within .MuiInputBase-root': { opacity: 0.6 },
                                                    }}
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <input
                                                    style={inputStyle}
                                                    value={param.value}
                                                    onChange={(e) =>
                                                        handleFieldChange(param.id, "value", e.target.value)
                                                    }
                                                    placeholder="Default Value"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <input
                                                    style={inputStyle}
                                                    value={param.description}
                                                    onChange={(e) =>
                                                        handleFieldChange(param.id, "description", e.target.value)
                                                    }
                                                    placeholder="Description"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <select
                                                    style={inputStyle}
                                                    value={param.paramType}
                                                    onChange={(e) =>
                                                        handleFieldChange(param.id, "paramType", e.target.value)
                                                    }
                                                >
                                                    <option value="input">Input</option>
                                                    <option value="output">Output</option>
                                                    <option value="inputoutput">Input/Output</option>
                                                    <option value="local">Local</option>
                                                </select>
                                            </TableCell>

                                            <TableCell align="center">
                                                {isEditing ? (
                                                    <IconButton
                                                        color="success"
                                                        size="small"
                                                        onClick={() => handleSaveRow(param.id)}
                                                    >
                                                        <CheckIcon />
                                                    </IconButton>
                                                ) : (
                                                    <IconButton
                                                        color="primary"
                                                        size="small"
                                                        onClick={() => handleEdit(param.id)}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                )}

                                                <IconButton
                                                    color="error"
                                                    size="small"
                                                    onClick={() => handleDelete(param.id)}
                                                >
                                                    <DeleteIcon sx={{ fontSize: 18 }} />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </Box>

                {/* Footer */}
                <Box mt={3} textAlign="right">
                    <Button variant="contained" color="primary" onClick={handleFinalSave} sx={{ mr: 1 }}>
                        Save All
                    </Button>

                    <Button variant="outlined" onClick={onClose}>
                        Close
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
}
