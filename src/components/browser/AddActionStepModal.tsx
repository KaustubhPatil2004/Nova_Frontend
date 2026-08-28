import { useEffect, useMemo, useRef, useState } from "react";
import {
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    Stack,
    TextField,
    Typography,
    InputAdornment
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { BrowserStepData, LocatorFingerprint, TestCommands } from "@/types/testAction.types";

type LocatorItem = {
    type: string;
    locator: string;
};

type Props = {
    open: boolean;
    onClose: () => void;
    onAdd: (data: BrowserStepData) => void;
    data: {
        locatorName: string;
        locators: LocatorItem[];
        isSavedLocator: boolean;
    };
    actions: TestCommands[];
    errorMessage: string;
    locatorFingerprint?: LocatorFingerprint;
    showReplaceOption?: boolean;
    onReplace?: (data: BrowserStepData) => void;
    isSaving?: boolean;
};

export function AddActionStepModal({
    open,
    onClose,
    onAdd,
    data,
    actions,
    errorMessage,
    locatorFingerprint,
    showReplaceOption = false,
    onReplace,
    isSaving = false
}: Props) {
    const { locatorName = "", locators = [], isSavedLocator = false } = data || {};

    const [name, setName] = useState("");
    const [selectedAction, setSelectedAction] = useState<TestCommands | null>(null);
    const [selectedLocators, setSelectedLocators] = useState<string[]>([]);
    const [stepQuery, setStepQuery] = useState("");

    const actionRefs = useRef<(HTMLDivElement | null)[]>([]);

    const getRecommendedAction = (locatorFingerprint?: LocatorFingerprint): TestCommands => {
        console.log('Determining recommended action for locator fingerprint:', locatorFingerprint);
        let finalAction = actions[0];
        if (!locatorFingerprint) return finalAction;
        const inputType = locatorFingerprint.type;
        const tagName = locatorFingerprint.tagName;
        const role = locatorFingerprint.role;
        const elementIdentifier = role || inputType || tagName;
        console.log('Element identifier determined as:', elementIdentifier);
        switch (elementIdentifier?.toLowerCase()) {
            case 'input':
            case 'textarea':
            case 'text':
            case 'number':
            case 'tel':
            case 'email':
            case 'password':
                finalAction = actions.find(a => a.actionId === "FOR_001") || finalAction;
                break;
            case 'select':
            case 'combobox':
                finalAction = actions.find(a => a.actionId === "FOR_007") || finalAction;
                break;
            case 'file':
                finalAction = actions.find(a => a.actionId === "FOR_006") || finalAction;
                break;
            default:
                finalAction = actions.find(a => a.actionId === "MOU_001") || finalAction;
        }

        return finalAction;
    }

    useEffect(() => {
        if (open) {
            setName(locatorName);
            setSelectedLocators(locators.map(l => l.locator));
            const defaultAction = getRecommendedAction(locatorFingerprint);
            setTimeout(() => {
                actionRefs.current[actions.findIndex(a => a.actionId === defaultAction?.actionId)]?.scrollIntoView({
                    block: "nearest",
                    behavior: "smooth"
                });
            }, 0);
            setSelectedAction(defaultAction ?? actions[0] ?? null);
            setStepQuery("");
        }
    }, [open, locatorName, locators, actions, locatorFingerprint]);
    const filteredActions = useMemo(() => {
        return actions.filter(a =>
            a.action.toLowerCase().includes(stepQuery.toLowerCase())
        );
    }, [actions, stepQuery]);

    const toggleLocator = (locator: string) => {
        setSelectedLocators(prev =>
            prev.includes(locator)
                ? prev.filter(l => l !== locator)
                : [...prev, locator]
        );
    };

    const handleSearchStepKeyDown = (e: React.KeyboardEvent) => {
        console.log(e.key);
        const selectedActionIndex = filteredActions.findIndex(a => a === selectedAction);
        if (selectedActionIndex === -1) {
            setSelectedAction(filteredActions[0] || null);
            return;
        }
        let nextIndex = selectedActionIndex;
        switch (e.key) {
            case 'ArrowDown':
                nextIndex = (selectedActionIndex + 1) % filteredActions.length;
                setSelectedAction(filteredActions[nextIndex]);
                break;
            case 'ArrowUp':
                nextIndex = (selectedActionIndex - 1 + filteredActions.length) % filteredActions.length;
                setSelectedAction(filteredActions[nextIndex]);
                break;
            default:
                return;
        }
        setTimeout(() => {
            actionRefs.current[nextIndex]?.scrollIntoView({
                block: "nearest",
                behavior: "smooth"
            });
        }, 0);
    }

    return (
        <Dialog open={open} maxWidth="sm" fullWidth transitionDuration={0}>
            <DialogContent sx={{ pt: 2 }}>
                <Stack spacing={2}>
                    {/* Locator name */}
                    <Box>
                        <Typography fontSize={13} fontWeight={600}>
                            Locator
                        </Typography>
                        <Typography fontSize={11} color="text.secondary" sx={{ mb: 0.5 }}>
                            Used to identify this element in future steps
                        </Typography>
                        <TextField
                            size="small"
                            fullWidth
                            value={name}
                            disabled={isSavedLocator}
                            onChange={(e) => setName(e.target.value)}
                            InputProps={{
                                sx: { fontSize: 15, fontWeight: 600, caretColor: '#1a202c' }
                            }}
                        />
                        <Typography fontSize={11} color="error.main" sx={{ mt: 0.5 }}>
                            {errorMessage}
                        </Typography>
                    </Box>

                    {/* Locators */}
                    {!isSavedLocator && (
                        <Box>
                            <Typography fontSize={13} fontWeight={600}>
                                Locators
                            </Typography>
                            <Typography fontSize={11} color="text.secondary" sx={{ mb: 0.5 }}>
                                Select preferred ways to locate this element
                            </Typography>

                            <Box
                                sx={{
                                    height: 160,
                                    overflowY: "auto",
                                    bgcolor: "grey.50",
                                    borderRadius: 1,
                                    px: 1,
                                    py: 0.5,
                                    border: "1px solid",
                                    borderColor: "divider"
                                }}
                            >
                                {locators.map((l, i) => (
                                    <Box
                                        key={i}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1,
                                            py: 0.5
                                        }}
                                    >
                                        <Checkbox
                                            size="small"
                                            checked={selectedLocators.includes(l.locator)}
                                            onChange={() => toggleLocator(l.locator)}
                                        />
                                        <Typography
                                            sx={{
                                                fontSize: 12,
                                                fontFamily: "monospace",
                                                color: "text.secondary"
                                            }}
                                            noWrap
                                        >
                                            {l.locator}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    )}

                    {/* Step */}
                    <Box>
                        <Typography fontSize={13} fontWeight={600}>
                            Step
                        </Typography>
                        <Typography fontSize={11} color="text.secondary" sx={{ mb: 0.5 }}>
                            Choose what you want to do with this element
                        </Typography>

                        {/* Step search */}
                        <TextField
                            size="small"
                            placeholder="Search step…"
                            value={stepQuery}
                            onChange={(e) => setStepQuery(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                ),
                                sx: { fontSize: 13 }
                            }}
                            sx={{ mb: 1 }}
                            fullWidth
                            onKeyDown={handleSearchStepKeyDown}
                        />

                        {/* Step list */}
                        <Box
                            sx={{
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 1,
                                height: filteredActions.length < 4 ? filteredActions.length * 40 : 160,
                                overflowY: "auto",
                                bgcolor: "grey.50",
                            }}
                        >
                            {filteredActions.map((action, idx) => {
                                const selected = selectedAction === action;

                                return (
                                    <Box
                                        key={action.actionId}
                                        ref={(el: HTMLDivElement | null) => { actionRefs.current[idx] = el; }}
                                        onClick={() => setSelectedAction(action)}
                                        sx={{
                                            px: 1.25,
                                            py: 1,
                                            fontSize: 14,
                                            cursor: "pointer",
                                            bgcolor: selected ? "#d7eeffff" : "rgba(255, 255, 255, 1)",
                                            fontWeight: selected ? 500 : 400,
                                            "&:hover": { bgcolor: "action.hover" },
                                            "&:not(:last-child)": {
                                                borderBottom: "1px solid",
                                                borderColor: "divider"
                                            }
                                        }}
                                    >
                                        {action.action}
                                    </Box>
                                );
                            })}

                            {filteredActions.length === 0 && (
                                <Box
                                    sx={{
                                        px: 1.25,
                                        py: 1,
                                        fontSize: 12,
                                        color: "text.secondary"
                                    }}
                                >
                                    No matching steps
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button size="small" onClick={onClose}>
                    Cancel
                </Button>
                {showReplaceOption && (
                    <Button
                        size="small"
                        variant="outlined"
                        color="warning"
                        disabled={isSaving}
                        onClick={() =>
                            onReplace?.({
                                name,
                                action: selectedAction,
                                locators: selectedLocators,
                                isSavedLocator: isSavedLocator
                            })
                        }
                    >
                        Replace Existing
                    </Button>
                )}
                <Button
                    size="small"
                    variant="contained"
                    disabled={!selectedAction || isSaving}
                    onClick={() =>
                        onAdd({
                            name,
                            action: selectedAction,
                            locators: selectedLocators,
                            isSavedLocator: isSavedLocator
                        })
                    }
                >
                    Add
                </Button>
            </DialogActions>
        </Dialog>
    );
}
