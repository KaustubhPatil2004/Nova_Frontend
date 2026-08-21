import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    TextField,
    Select,
    MenuItem,
    FormControl,
    IconButton,
    Typography,
    ToggleButtonGroup,
    ToggleButton,
    Divider,
    Checkbox,
    FormControlLabel,
    Autocomplete,
    Chip
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { StatementCondition, StatementType, ConditionItem, Parameter, Locators, ComparisonOperator, ConditionAction } from "@/types/testAction.types";

interface ConditionBuilderModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (condition: StatementCondition) => void;
    statementType: StatementType;
    existingCondition?: StatementCondition;
    parameters?: Parameter[];
    locators?: Locators;
    comparisonOperators?: ComparisonOperator[];
    conditionActions?: ConditionAction[];
}

const COMPARISON_OPERATORS = [
    { value: "==", label: "equals (==)" },
    { value: "!=", label: "not equals (!=)" },
    { value: ">", label: "greater than (>)" },
    { value: "<", label: "less than (<)" },
    { value: ">=", label: "greater or equal (>=)" },
    { value: "<=", label: "less or equal (<=)" },
    { value: "contains", label: "contains" },
    { value: "exists", label: "exists" },
    { value: "not_exists", label: "not exists" }
];

const CONDITION_ACTIONS = [
    { action: "isVisible", label: "is visible", hasLocator: true },
    { action: "isEnabled", label: "is enabled", hasLocator: true },
    { action: "isSelected", label: "is selected", hasLocator: true },
    { action: "textEquals", label: "text equals", hasLocator: true, hasValue: true },
    { action: "textContains", label: "text contains", hasLocator: true, hasValue: true },
    { action: "attributeEquals", label: "attribute equals", hasLocator: true, hasValue: true }
];

export default function ConditionBuilderModal({
    open,
    onClose,
    onSave,
    statementType,
    existingCondition,
    parameters = [],
    locators,
    comparisonOperators = COMPARISON_OPERATORS,
    conditionActions = CONDITION_ACTIONS
}: ConditionBuilderModalProps) {
    const [conditionType, setConditionType] = useState<"SIMPLE" | "COMPOUND">("SIMPLE");
    const [operator, setOperator] = useState<"AND" | "OR">("AND");
    const [conditions, setConditions] = useState<ConditionItem[]>([{
        conditionType: "EXPRESSION",
        leftOperand: "",
        leftOperandType: "CONSTANT",
        comparison: "==",
        rightOperand: "",
        rightOperandType: "CONSTANT"
    }]);
    
    // Get suggestions for autocomplete
    const parameterNames = parameters.map(p => p.name);
    const locatorNames = locators?.locators?.map(l => l.locatorName) || [];
    
    // Separate loop iterator parameters from regular parameters
    const loopIteratorParams = parameters.filter(p => p.paramType === 'local');

    useEffect(() => {
        if (existingCondition && open) {
            setConditionType(existingCondition.type);
            setOperator(existingCondition.operator || "AND");
            setConditions(existingCondition.conditions.length > 0 ? existingCondition.conditions : [{
                conditionType: "EXPRESSION",
                leftOperand: "",
                comparison: "==",
                rightOperand: ""
            }]);
        } else if (open) {
            // Reset to defaults
            setConditionType("SIMPLE");
            setOperator("AND");
            setConditions([{
                conditionType: "EXPRESSION",
                leftOperand: "",
                leftOperandType: "CONSTANT",
                comparison: "==",
                rightOperand: "",
                rightOperandType: "CONSTANT"
            }]);
        }
    }, [existingCondition, open]);

    const handleAddCondition = () => {
        setConditions([...conditions, {
            conditionType: "EXPRESSION",
            leftOperand: "",
            leftOperandType: "CONSTANT",
            comparison: "==",
            rightOperand: "",
            rightOperandType: "CONSTANT"
        }]);
    };

    const handleRemoveCondition = (index: number) => {
        if (conditions.length > 1) {
            setConditions(conditions.filter((_, i) => i !== index));
        }
    };

    const handleConditionTypeChange = (index: number, type: "EXPRESSION" | "ACTION") => {
        const updated = [...conditions];
        if (type === "EXPRESSION") {
            updated[index] = {
                conditionType: "EXPRESSION",
                leftOperand: "",
                leftOperandType: "CONSTANT",
                comparison: "==",
                rightOperand: "",
                rightOperandType: "CONSTANT"
            };
        } else {
            updated[index] = {
                conditionType: "ACTION",
                action: "isVisible",
                parameters: [{ name: "locator", value: "" }],
                negate: false
            };
        }
        setConditions(updated);
    };

    const handleExpressionChange = (
        index: number,
        field: "leftOperand" | "comparison" | "rightOperand",
        value: string
    ) => {
        const updated = [...conditions];
        const condition = updated[index];
        if (condition.conditionType === "EXPRESSION") {
            if (field === "comparison") {
                condition.comparison = value as any;
            } else if (field === "leftOperand") {
                condition.leftOperand = value;
                // Auto-detect operand type: PARAMETER if matches parameter name, otherwise CONSTANT
                condition.leftOperandType = parameterNames.includes(value) ? "PARAMETER" : "CONSTANT";
            } else {
                condition.rightOperand = value;
                // Auto-detect operand type: PARAMETER if matches parameter name, otherwise CONSTANT
                condition.rightOperandType = parameterNames.includes(value) ? "PARAMETER" : "CONSTANT";
            }
        }
        setConditions(updated);
    };

    const handleActionChange = (
        index: number,
        field: "action" | "locator" | "value" | "negate",
        value: string | boolean
    ) => {
        const updated = [...conditions];
        const condition = updated[index];
        if (condition.conditionType === "ACTION") {
            if (field === "action") {
                const actionDef = conditionActions.find(a => a.action === value);
                condition.action = value as string;
                condition.parameters = [{ name: "locator", value: "", type: "CONSTANT" }];
                if (actionDef?.hasValue) {
                    condition.parameters.push({ name: "value", value: "", type: "CONSTANT" });
                }
            } else if (field === "locator") {
                const locatorParam = condition.parameters?.find(p => p.name === "locator");
                if (locatorParam) {
                    locatorParam.value = value as string;
                    // Locators are always constants (locator names)
                    locatorParam.type = "CONSTANT";
                }
            } else if (field === "value") {
                const valueParam = condition.parameters?.find(p => p.name === "value");
                if (valueParam) {
                    valueParam.value = value as string;
                    // Auto-detect if value is a parameter or constant
                    valueParam.type = parameterNames.includes(value as string) ? "PARAMETER" : "CONSTANT";
                }
            } else if (field === "negate") {
                condition.negate = value as boolean;
            }
        }
        setConditions(updated);
    };

    const handleSave = () => {
        const condition: StatementCondition = {
            type: conditionType,
            operator: conditionType === "COMPOUND" ? operator : undefined,
            conditions: conditions
        };
        onSave(condition);
        onClose();
    };

    const isValid = () => {
        return conditions.every(c => {
            if (c.conditionType === "EXPRESSION") {
                return c.leftOperand?.trim() !== "" && 
                    (c.comparison === "exists" || c.comparison === "not_exists" || c.rightOperand?.trim() !== "");
            } else {
                // ACTION type
                return c.action && c.parameters?.some(p => p.name === "locator" && p.value.trim() !== "");
            }
        });
    };

    const getTitle = () => {
        switch (statementType) {
            case "IF":
                return "Build IF Condition";
            case "ELSE_IF":
                return "Build ELSE IF Condition";
            case "WHILE_LOOP":
                return "Build WHILE Condition";
            default:
                return "Build Condition";
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ fontWeight: 600, fontSize: 18, pb: 1 }}>
                {getTitle()}
            </DialogTitle>
            
            <DialogContent>
                {/* Condition Type Toggle */}
                <Box sx={{ mb: 3 }}>
                    <Typography sx={{ fontSize: 13, mb: 1, fontWeight: 500 }}>
                        Condition Type
                    </Typography>
                    <ToggleButtonGroup
                        value={conditionType}
                        exclusive
                        onChange={(_, value) => {
                            if (value !== null) {
                                setConditionType(value);
                                if (value === "SIMPLE" && conditions.length > 1) {
                                    setConditions([conditions[0]]);
                                }
                            }
                        }}
                        size="small"
                    >
                        <ToggleButton value="SIMPLE" sx={{ textTransform: "none", px: 3 }}>
                            Simple
                        </ToggleButton>
                        <ToggleButton value="COMPOUND" sx={{ textTransform: "none", px: 3 }}>
                            Compound
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Box>

                {/* Compound Operator Selection */}
                {conditionType === "COMPOUND" && (
                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{ fontSize: 13, mb: 1, fontWeight: 500 }}>
                            Logical Operator
                        </Typography>
                        <ToggleButtonGroup
                            value={operator}
                            exclusive
                            onChange={(_, value) => value && setOperator(value)}
                            size="small"
                        >
                            <ToggleButton value="AND" sx={{ textTransform: "none", px: 4 }}>
                                AND
                            </ToggleButton>
                            <ToggleButton value="OR" sx={{ textTransform: "none", px: 4 }}>
                                OR
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Box>
                )}

                <Divider sx={{ mb: 2 }} />

                {/* Conditions List */}
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {conditions.map((condition, index) => (
                        <Box
                            key={index}
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 1,
                                p: 2,
                                border: "1px solid #e0e0e0",
                                borderRadius: 1,
                                backgroundColor: "#fafafa"
                            }}
                        >
                            {/* Header Row */}
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <Typography sx={{ fontSize: 13, fontWeight: 600, minWidth: 80 }}>
                                    {index === 0 ? "Condition" : operator}
                                </Typography>

                                <ToggleButtonGroup
                                    value={condition.conditionType}
                                    exclusive
                                    onChange={(_, value) => value && handleConditionTypeChange(index, value)}
                                    size="small"
                                >
                                    <ToggleButton value="EXPRESSION" sx={{ textTransform: "none", fontSize: 12, py: 0.5 }}>
                                        Expression
                                    </ToggleButton>
                                    <ToggleButton value="ACTION" sx={{ textTransform: "none", fontSize: 12, py: 0.5 }}>
                                        Action
                                    </ToggleButton>
                                </ToggleButtonGroup>

                                {conditionType === "COMPOUND" && conditions.length > 1 && (
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleRemoveCondition(index)}
                                        sx={{ ml: "auto" }}
                                    >
                                        <DeleteIcon sx={{ fontSize: 18 }} />
                                    </IconButton>
                                )}
                            </Box>

                            {/* Expression Type */}
                            {condition.conditionType === "EXPRESSION" && (
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>  
                                        <Box sx={{ flex: 1 }}>
                                            <Autocomplete
                                                freeSolo
                                                size="small"
                                                options={parameterNames}
                                                value={condition.leftOperand || ""}
                                                onInputChange={(_, newValue) => handleExpressionChange(index, "leftOperand", newValue)}
                                                renderOption={(props, option) => {
                                                    const isLoopIterator = loopIteratorParams.some(p => p.name === option);
                                                    return (
                                                        <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <span>{option}</span>
                                                            {isLoopIterator && (
                                                                <Chip 
                                                                    size="small" 
                                                                    label="LOOP" 
                                                                    sx={{ 
                                                                        fontSize: 10, 
                                                                        height: 18,
                                                                        backgroundColor: '#f3e5f5',
                                                                        color: '#7b1fa2'
                                                                    }} 
                                                                />
                                                            )}
                                                        </Box>
                                                    );
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        placeholder="Left operand (e.g., element, variable)"
                                                    />
                                                )}
                                            />
                                            {condition.leftOperand && (
                                                <Typography
                                                    sx={{
                                                        fontSize: 10,
                                                        mt: 0.5,
                                                        px: 1,
                                                        py: 0.25,
                                                        borderRadius: 0.5,
                                                        display: "inline-block",
                                                        fontWeight: 600,
                                                        backgroundColor: condition.leftOperandType === "PARAMETER" ? "#e3f2fd" : "#fff3e0",
                                                        color: condition.leftOperandType === "PARAMETER" ? "#1976d2" : "#f57c00"
                                                    }}
                                                >
                                                    {condition.leftOperandType === "PARAMETER" ? "📊 PARAMETER" : "📝 CONSTANT"}
                                                </Typography>
                                            )}
                                        </Box>

                                        <FormControl size="small" sx={{ minWidth: 180 }}>
                                            <Select
                                                value={condition.comparison || "=="}
                                                onChange={(e) => handleExpressionChange(index, "comparison", e.target.value)}
                                            >
                                                {comparisonOperators.map(op => (
                                                    <MenuItem key={op.value} value={op.value}>
                                                        {op.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>

                                        {condition.comparison !== "exists" && condition.comparison !== "not_exists" && (
                                            <Box sx={{ flex: 1 }}>
                                                <Autocomplete
                                                    freeSolo
                                                    size="small"
                                                    options={parameterNames}
                                                    value={condition.rightOperand || ""}
                                                    onInputChange={(_, newValue) => handleExpressionChange(index, "rightOperand", newValue)}
                                                    renderOption={(props, option) => {
                                                        const isLoopIterator = loopIteratorParams.some(p => p.name === option);
                                                        return (
                                                            <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <span>{option}</span>
                                                                {isLoopIterator && (
                                                                    <Chip 
                                                                        size="small" 
                                                                        label="LOOP" 
                                                                        sx={{ 
                                                                            fontSize: 10, 
                                                                            height: 18,
                                                                            backgroundColor: '#f3e5f5',
                                                                            color: '#7b1fa2'
                                                                        }} 
                                                                    />
                                                                )}
                                                            </Box>
                                                        );
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            placeholder="Right operand (e.g., value)"
                                                        />
                                                    )}
                                                />
                                                {condition.rightOperand && (
                                                    <Typography
                                                        sx={{
                                                            fontSize: 10,
                                                            mt: 0.5,
                                                            px: 1,
                                                            py: 0.25,
                                                            borderRadius: 0.5,
                                                            display: "inline-block",
                                                            fontWeight: 600,
                                                            backgroundColor: condition.rightOperandType === "PARAMETER" ? "#e3f2fd" : "#fff3e0",
                                                            color: condition.rightOperandType === "PARAMETER" ? "#1976d2" : "#f57c00"
                                                        }}
                                                    >
                                                        {condition.rightOperandType === "PARAMETER" ? "📊 PARAMETER" : "📝 CONSTANT"}
                                                    </Typography>
                                                )}
                                            </Box>
                                        )}
                                    </Box>
                                </Box>
                            )}

                            {/* Action Type */}
                            {condition.conditionType === "ACTION" && (
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <FormControl size="small" sx={{ minWidth: 200 }}>
                                            <Select
                                                value={condition.action || "isVisible"}
                                                onChange={(e) => handleActionChange(index, "action", e.target.value)}
                                            >
                                                {conditionActions.map(act => (
                                                    <MenuItem key={act.action} value={act.action}>
                                                        {act.label}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>

                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={condition.negate || false}
                                                    onChange={(e) => handleActionChange(index, "negate", e.target.checked)}
                                                    size="small"
                                                />
                                            }
                                            label={<Typography sx={{ fontSize: 12 }}>Negate (NOT)</Typography>}
                                        />
                                    </Box>

                                    <Autocomplete
                                        freeSolo
                                        size="small"
                                        options={locatorNames}
                                        value={condition.parameters?.find(p => p.name === "locator")?.value || ""}
                                        onInputChange={(_, newValue) => handleActionChange(index, "locator", newValue)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                placeholder="Locator name"
                                                label="Locator"
                                            />
                                        )}
                                        sx={{ width: "100%" }}
                                    />

                                    {conditionActions.find(a => a.action === condition.action)?.hasValue && (
                                        <Box sx={{ width: "100%" }}>
                                            <Autocomplete
                                                freeSolo
                                                size="small"
                                                options={parameterNames}
                                                value={condition.parameters?.find(p => p.name === "value")?.value || ""}
                                                onInputChange={(_, newValue) => handleActionChange(index, "value", newValue)}
                                                renderOption={(props, option) => {
                                                    const isLoopIterator = loopIteratorParams.some(p => p.name === option);
                                                    return (
                                                        <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <span>{option}</span>
                                                            {isLoopIterator && (
                                                                <Chip 
                                                                    size="small" 
                                                                    label="LOOP" 
                                                                    sx={{ 
                                                                        fontSize: 10, 
                                                                        height: 18,
                                                                        backgroundColor: '#f3e5f5',
                                                                        color: '#7b1fa2'
                                                                    }} 
                                                                />
                                                            )}
                                                        </Box>
                                                    );
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        placeholder="Expected value (parameter or constant)"
                                                        label="Value"
                                                    />
                                                )}
                                            />
                                            {condition.parameters?.find(p => p.name === "value")?.value && (
                                                <Typography
                                                    sx={{
                                                        fontSize: 10,
                                                        mt: 0.5,
                                                        px: 1,
                                                        py: 0.25,
                                                        borderRadius: 0.5,
                                                        display: "inline-block",
                                                        fontWeight: 600,
                                                        backgroundColor: condition.parameters?.find(p => p.name === "value")?.type === "PARAMETER" ? "#e3f2fd" : "#fff3e0",
                                                        color: condition.parameters?.find(p => p.name === "value")?.type === "PARAMETER" ? "#1976d2" : "#f57c00"
                                                    }}
                                                >
                                                    {condition.parameters?.find(p => p.name === "value")?.type === "PARAMETER" ? "📊 PARAMETER" : "📝 CONSTANT"}
                                                </Typography>
                                            )}
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </Box>
                    ))}
                </Box>

                {/* Add Condition Button */}
                {conditionType === "COMPOUND" && (
                    <Box sx={{ mt: 2 }}>
                        <Button
                            startIcon={<AddIcon />}
                            onClick={handleAddCondition}
                            variant="outlined"
                            size="small"
                            sx={{ textTransform: "none" }}
                        >
                            Add Condition
                        </Button>
                    </Box>
                )}

                {/* Preview */}
                <Box sx={{ mt: 3, p: 2, backgroundColor: "#f5f5f5", borderRadius: 1 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, mb: 1, color: "#666" }}>
                        Preview:
                    </Typography>
                    <Typography sx={{ fontSize: 13, fontFamily: "monospace", color: "#333", wordBreak: "break-word" }}>
                        {conditions.map((c, i) => {
                            let condStr = "";
                            if (i > 0) condStr += ` ${operator} `;
                            
                            if (c.conditionType === "ACTION") {
                                const locator = c.parameters?.find(p => p.name === "locator")?.value || "?";
                                const value = c.parameters?.find(p => p.name === "value")?.value;
                                condStr += c.negate ? "NOT " : "";
                                condStr += `${c.action}(${locator}${value ? `, ${value}` : ""})`;
                            } else {
                                condStr += `${c.leftOperand || "?"} ${c.comparison} `;
                                if (c.comparison !== "exists" && c.comparison !== "not_exists") {
                                    condStr += c.rightOperand || "?";
                                }
                            }
                            return condStr;
                        }).join("")}
                    </Typography>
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