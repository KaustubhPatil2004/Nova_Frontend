import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    TextField,
    Typography,
    Divider,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    Autocomplete,
    Chip
} from "@mui/material";
import { LoopConfig, StatementType, StatementCondition, Parameter } from "@/types/testAction.types";

interface LoopConfigModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (config: LoopConfig) => void;
    statementType: StatementType;
    existingConfig?: LoopConfig;
    availableParameters?: Parameter[];
}

export default function LoopConfigModal({
    open,
    onClose,
    onSave,
    statementType,
    existingConfig,
    availableParameters = []
}: LoopConfigModalProps) {
    const [loopType, setLoopType] = useState<"FOR" | "WHILE" | "FOR_EACH">("FOR");
    const [iterator, setIterator] = useState<string>("i");
    const [start, setStart] = useState<number>(1);
    const [end, setEnd] = useState<number>(10);
    const [step, setStep] = useState<number>(1);
    const [collection, setCollection] = useState<string>("");
    const [collectionType, setCollectionType] = useState<"PARAMETER" | "CUSTOM_LIST">("PARAMETER");
    const [customListItems, setCustomListItems] = useState<string[]>([]);
    const [itemVariable, setItemVariable] = useState<string>("item");
    const [condition, setCondition] = useState<StatementCondition | undefined>(undefined);

    // Filter parameters that could be collections (arrays, lists, etc.)
    const collectionParameters = availableParameters.filter(param => 
        param.type.toLowerCase().includes('array') || 
        param.type.toLowerCase().includes('list') ||
        param.type.toLowerCase().includes('collection') ||
        param.paramType === 'input' || 
        param.paramType === 'inputoutput' ||
        param.paramType === 'local'
    );

    useEffect(() => {
        if (existingConfig) {
            setLoopType(existingConfig.loopType);
            setIterator(existingConfig.iterator || "i");
            setStart(existingConfig.start || 1);
            setEnd(existingConfig.end || 10);
            setStep(existingConfig.step || 1);
            setCollection(existingConfig.collection || "");
            setCollectionType(existingConfig.collectionType || "PARAMETER");
            setItemVariable(existingConfig.itemVariable || "item");
            setCondition(existingConfig.condition);
            
            // Parse custom list if it exists and is comma-separated
            if (existingConfig.collectionType === "CUSTOM_LIST" && existingConfig.collection) {
                setCustomListItems(existingConfig.collection.split(',').map(item => item.trim()));
            }
        } else {
            // Set defaults based on statement type
            if (statementType === "FOR_LOOP") {
                setLoopType("FOR");
                setIterator("i");
                setStart(1);
                setEnd(10);
                setStep(1);
            } else if (statementType === "WHILE_LOOP") {
                setLoopType("WHILE");
            } else if (statementType === "FOR_EACH") {
                setLoopType("FOR_EACH");
                setCollection("");
                setCollectionType("PARAMETER");
                setItemVariable("item");
                setCustomListItems([]);
            }
        }
    }, [existingConfig, statementType, open]);

    const handleSave = () => {
        let finalCollection = collection;
        
        // If custom list, join the items with commas
        if (collectionType === "CUSTOM_LIST" && customListItems.length > 0) {
            finalCollection = customListItems.join(', ');
        }

        const config: LoopConfig = {
            loopType,
            iterator: loopType === "FOR" ? iterator : undefined,
            start: loopType === "FOR" ? start : undefined,
            end: loopType === "FOR" ? end : undefined,
            step: loopType === "FOR" ? step : undefined,
            condition: loopType === "WHILE" ? condition : undefined,
            collection: loopType === "FOR_EACH" ? finalCollection : undefined,
            collectionType: loopType === "FOR_EACH" ? collectionType : undefined,
            itemVariable: loopType === "FOR_EACH" ? itemVariable : undefined
        };
        onSave(config);
        onClose();
    };

    const isValid = () => {
        if (loopType === "FOR") {
            return iterator.trim() !== "";
        } else if (loopType === "FOR_EACH") {
            if (collectionType === "PARAMETER") {
                return collection.trim() !== "" && itemVariable.trim() !== "";
            } else {
                return customListItems.length > 0 && itemVariable.trim() !== "";
            }
        } else if (loopType === "WHILE") {
            return condition !== undefined;
        }
        return true;
    };

    // Handle adding custom list items
    const addCustomListItem = (value: string) => {
        if (value.trim() && !customListItems.includes(value.trim())) {
            setCustomListItems([...customListItems, value.trim()]);
        }
    };

    const removeCustomListItem = (index: number) => {
        setCustomListItems(customListItems.filter((_, i) => i !== index));
    };

    const getTitle = () => {
        switch (statementType) {
            case "FOR_LOOP":
                return "Configure FOR Loop";
            case "WHILE_LOOP":
                return "Configure WHILE Loop";
            case "FOR_EACH":
                return "Configure FOR EACH Loop";
            default:
                return "Configure Loop";
        }
    };

    const getPreview = () => {
        if (loopType === "FOR") {
            return `for ${iterator} from ${start} to ${end}${step !== 1 ? ` step ${step}` : ''}`;
        } else if (loopType === "FOR_EACH") {
            let collectionDisplay = "collection";
            if (collectionType === "CUSTOM_LIST" && customListItems.length > 0) {
                collectionDisplay = `[${customListItems.join(', ')}]`;
            } else if (collectionType === "PARAMETER" && collection) {
                collectionDisplay = `{{${collection}}}`;
            } else if (collectionType === "PARAMETER") {
                collectionDisplay = "parameter";
            }
            return `for each ${itemVariable} in ${collectionDisplay}`;
        } else if (loopType === "WHILE") {
            if (condition) {
                const cond = condition.conditions[0];
                return `while (${cond.leftOperand} ${cond.comparison} ${cond.rightOperand || ""})`;
            }
            return "while (condition)";
        }
        return "";
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 600, fontSize: 18, pb: 1 }}>
                {getTitle()}
            </DialogTitle>
            
            <DialogContent>
                {/* FOR Loop Configuration */}
                {statementType === "FOR_LOOP" && (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField
                            label="Iterator Variable"
                            size="small"
                            value={iterator}
                            onChange={(e) => setIterator(e.target.value)}
                            placeholder="e.g., i, index, counter"
                            fullWidth
                            sx={{
                                mt:1
                            }}
                        />
                        
                        <Box sx={{ display: "flex", gap: 2 }}>
                            <TextField
                                label="Start Value"
                                type="number"
                                size="small"
                                value={start}
                                onChange={(e) => setStart(Number(e.target.value))}
                                sx={{ flex: 1 }}
                            />
                            
                            <TextField
                                label="End Value"
                                type="number"
                                size="small"
                                value={end}
                                onChange={(e) => setEnd(Number(e.target.value))}
                                sx={{ flex: 1 }}
                            />
                            
                            <TextField
                                label="Step"
                                type="number"
                                size="small"
                                value={step}
                                onChange={(e) => setStep(Number(e.target.value))}
                                sx={{ flex: 1 }}
                            />
                        </Box>

                        <Typography sx={{ fontSize: 12, color: "#666", mt: 1 }}>
                            The loop will iterate from <strong>{start}</strong> to <strong>{end}</strong> with a step of <strong>{step}</strong>.
                        </Typography>
                    </Box>
                )}

                {/* FOR EACH Configuration */}
                {statementType === "FOR_EACH" && (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField
                            label="Item Variable"
                            size="small"
                            value={itemVariable}
                            onChange={(e) => setItemVariable(e.target.value)}
                            placeholder="e.g., item, element, row"
                            fullWidth
                            sx={{ mt: 1 }}
                        />

                        <FormControl>
                            <FormLabel sx={{ fontSize: 14, fontWeight: 600, mb: 1 }}>
                                Collection Source
                            </FormLabel>
                            <RadioGroup
                                row
                                value={collectionType}
                                onChange={(e) => setCollectionType(e.target.value as "PARAMETER" | "CUSTOM_LIST")}
                            >
                                <FormControlLabel 
                                    value="PARAMETER" 
                                    control={<Radio size="small" />} 
                                    label="Parameter" 
                                />
                                <FormControlLabel 
                                    value="CUSTOM_LIST" 
                                    control={<Radio size="small" />} 
                                    label="Custom List" 
                                />
                            </RadioGroup>
                        </FormControl>

                        {collectionType === "PARAMETER" ? (
                            <Autocomplete
                                size="small"
                                options={collectionParameters}
                                getOptionLabel={(option) => option.name}
                                value={collectionParameters.find(p => p.name === collection) || null}
                                onChange={(_, value) => setCollection(value?.name || "")}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Select Parameter"
                                        placeholder="Choose a parameter that contains a collection"
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props}>
                                        <Box>
                                            <Typography sx={{ fontSize: 13, fontWeight: 500 }}>
                                                {option.name}
                                            </Typography>
                                            <Typography sx={{ fontSize: 11, color: "#666" }}>
                                                {option.type} • {option.paramType}
                                            </Typography>
                                        </Box>
                                    </Box>
                                )}
                            />
                        ) : (
                            <Box>
                                <TextField
                                    size="small"
                                    label="Add Items"
                                    placeholder="Type items separated by commas or press Enter"
                                    fullWidth
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            const target = e.target as HTMLInputElement;
                                            const value = target.value.trim();
                                            if (value) {
                                                addCustomListItem(value);
                                                target.value = '';
                                            }
                                        }
                                    }}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value.includes(',')) {
                                            const items = value.split(',').map(item => item.trim()).filter(Boolean);
                                            items.forEach(addCustomListItem);
                                            e.target.value = '';
                                        }
                                    }}
                                />
                                
                                {customListItems.length > 0 && (
                                    <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {customListItems.map((item, index) => (
                                            <Chip
                                                key={index}
                                                label={item}
                                                size="small"
                                                onDelete={() => removeCustomListItem(index)}
                                                sx={{ fontSize: 12 }}
                                            />
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        )}

                        <Typography sx={{ fontSize: 12, color: "#666", mt: 1 }}>
                            {collectionType === "PARAMETER" ? (
                                <>The loop will iterate over each <strong>{itemVariable || "item"}</strong> in parameter <strong>{collection || "[select parameter]"}</strong>.</>
                            ) : (
                                <>The loop will iterate over each <strong>{itemVariable || "item"}</strong> in the custom list: <strong>[{customListItems.length > 0 ? customListItems.join(', ') : 'add items above'}]</strong>.</>
                            )}
                        </Typography>
                    </Box>
                )}

                {/* WHILE Loop Configuration */}
                {statementType === "WHILE_LOOP" && (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <Typography sx={{ fontSize: 13, color: "#666", mb: 1 }}>
                            WHILE loops require a condition. The condition will be evaluated before each iteration.
                        </Typography>
                        
                        {condition ? (
                            <Box sx={{ 
                                p: 2, 
                                border: "1px solid #e0e0e0", 
                                borderRadius: 1,
                                backgroundColor: "#fafafa"
                            }}>
                                <Typography sx={{ fontSize: 13, fontFamily: "monospace", mb: 1 }}>
                                    {condition.conditions.map((c, i) => 
                                        `${i > 0 ? ` ${condition.operator} ` : ""}${c.leftOperand} ${c.comparison} ${c.rightOperand || ""}`
                                    ).join("")}
                                </Typography>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => {
                                        // TODO: Open condition builder
                                        console.log("Edit condition");
                                    }}
                                    sx={{ textTransform: "none", mt: 1 }}
                                >
                                    Edit Condition
                                </Button>
                            </Box>
                        ) : (
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    // For now, set a dummy condition
                                    setCondition({
                                        type: "SIMPLE",
                                        conditions: [{
                                            leftOperand: "counter",
                                            comparison: "<",
                                            rightOperand: "10",
                                            conditionType: "EXPRESSION"
                                        }]
                                    });
                                }}
                                sx={{ textTransform: "none" }}
                            >
                                Add Condition
                            </Button>
                        )}

                        <Typography sx={{ fontSize: 12, color: "#ff9800", mt: 1 }}>
                            ⚠️ Make sure your WHILE condition will eventually become false to avoid infinite loops.
                        </Typography>
                    </Box>
                )}

                {/* Preview */}
                <Box sx={{ mt: 3 }}>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ p: 2, backgroundColor: "#f5f5f5", borderRadius: 1 }}>
                        <Typography sx={{ fontSize: 12, fontWeight: 600, mb: 1, color: "#666" }}>
                            Preview:
                        </Typography>
                        <Typography sx={{ fontSize: 13, fontFamily: "monospace", color: "#333" }}>
                            {getPreview()}
                        </Typography>
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button
                    variant="text"
                    onClick={onClose}
                    sx={{ textTransform: "none", minWidth: 80 }}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={!isValid()}
                    sx={{
                        textTransform: "none",
                        minWidth: 80,
                        backgroundColor: "#7C3AED",
                        "&:hover": { backgroundColor: "#6D28D9" }
                    }}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}
