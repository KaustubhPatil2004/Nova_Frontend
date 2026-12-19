import { ActionsData, actionSteps, StatementCondition } from "@/types/testAction.types";
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography, Modal, Chip } from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckIcon from '@mui/icons-material/Check';
import { ErrorDetails } from "@/types/testReport.types";
import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from "react";
import { getTestCaseActionSteps } from "@/api/testCase.api";
import { toast } from "react-toastify";
import { STATEMENT_CONFIGS } from "@/config/statementConfig";


interface ReportBodyProps {
    testId: string;
    errorDetails?: ErrorDetails | null;
}
export default function ReportBody({ testId, errorDetails }: ReportBodyProps) {
    const [actionData, setActionData] = useState<ActionsData[]>([]);
    let failedActionNo = actionData.length + 1;
    const setFailedActionNo = (stepNo: number) => {
        failedActionNo = stepNo;
    }
    useEffect(() => {
        async function fetchActionSteps() {
            if (!testId) return;
            const response = await getTestCaseActionSteps(testId);
            if (response.status === 200 || response.status === 304) {
                console.log("Fetched Action Steps: ", response.data);
                setActionData(response.data);
                setFailedActionNo(response.data.length + 1);
            }
            else {
                toast.error("Failed to fetch action steps. Please try again later.");
            }
        }
        fetchActionSteps();
    }, [testId]);

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    return (
        <Box sx={{
            p: 0.5,
            mb: 1,
        }}
            gap={2}
        >
            {actionData.map((action, index) => (
                action._id === errorDetails?.failedAction && (setFailedActionNo(index + 1)),
                <ActionAccordion
                    index={index}
                    actionData={action}
                    failedActionDetails={action._id === errorDetails?.failedAction ? errorDetails : undefined}
                    failedActionNo={failedActionNo}
                    onScreenshotOpen={handleOpen}
                />
            ))}
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
                sx={{
                    p: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',

                }}
            >
                {errorDetails?.screenshotBase64 ? (
                    <img
                        src={`data:image/png;base64,${errorDetails.screenshotBase64}`}
                        alt="Screenshot"
                        style={{
                            maxWidth: '80vw',
                        }}
                    />
                ) : (
                    <Box sx={{ p: 2, color: "#888" }}>No screenshot available</Box>
                )}
            </Modal>
        </Box>
    )
}

interface ActionAccordionProps {
    actionData: ActionsData;
    index: number;
    failedActionDetails?: ErrorDetails;
    failedActionNo: number;
    onScreenshotOpen?: () => void;
}
function ActionAccordion({ actionData, index, failedActionDetails, failedActionNo, onScreenshotOpen }: ActionAccordionProps) {
    return (
        <Accordion sx={{ mb: 1 }}>
            <AccordionSummary
                aria-controls="panel1-content"
                id="panel1-header"
                expandIcon={<ExpandMoreIcon />}
            >
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <div></div>
                    <Typography
                        component="span"
                        color={failedActionNo === index + 1 ? "error" : failedActionNo > index + 1 ? "success" : "gray"}
                        sx={{
                            fontWeight: 'bold',
                            borderRadius: "4px",
                            borderLeft: failedActionNo === index + 1 ? "3px solid red" : failedActionNo > index + 1 ? "3px solid green" : "3px solid gray",
                            paddingLeft: "6px"
                        }}
                    >
                        #{index + 1} {actionData.actionName}
                    </Typography>
                    <Box component="span" sx={{ ml: 2 }}>
                        {actionData.parameters.map(param => (
                            <Typography component="span" variant="caption" key={param.name} sx={{ mr: 1 }}>
                                {param.name}: {param.value}
                            </Typography>
                        ))}
                    </Box>
                </Box>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {actionData.steps && actionData.steps.map(step => (
                        <StepRenderer
                            key={step.stepOrder}
                            step={step}
                            depth={0}
                            failedActionDetails={failedActionDetails}
                            failedActionNo={failedActionNo}
                            index={index}
                            onScreenshotOpen={onScreenshotOpen}
                        />
                    ))}
                </Box>
            </AccordionDetails>
        </Accordion >
    )
}

interface StepRendererProps {
    step: actionSteps;
    depth: number;
    failedActionDetails?: ErrorDetails;
    failedActionNo: number;
    index: number;
    onScreenshotOpen?: () => void;
}

function StepRenderer({ step, depth, failedActionDetails, failedActionNo, index, onScreenshotOpen }: StepRendererProps) {
    const indentPx = depth * 20;
    
    // Determine step status
    const getStepStatus = () => {
        if (failedActionDetails?.failedStepNo) {
            if (step.stepOrder === failedActionDetails.failedStepNo) return "failed";
            if (Number(step.stepOrder) < Number(failedActionDetails.failedStepNo)) return "passed";
            return "pending";
        }
        return failedActionNo > index + 1 ? "passed" : "pending";
    };

    const stepStatus = getStepStatus();
    
    // Get background color based on status
    const getBackgroundColor = () => {
        switch (stepStatus) {
            case "failed": return "#FFF5F5";
            case "passed": return "#F6FFF8";
            default: return "#f3f3f3ff";
        }
    };

    if (step.stepType === "STATEMENT") {
        return renderStatementStep(step, depth, failedActionDetails, failedActionNo, index, onScreenshotOpen);
    }

    // Render action step
    return (
        <Box
            sx={{
                ml: `${indentPx}px`,
                mb: 1
            }}
        >
            <Box
                sx={{
                    p: 1,
                    border: '1px solid #ccc',
                    borderRadius: 1,
                    background: getBackgroundColor()
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", alignContent: "center", justifyContent: "space-between" }}>
                    <Typography variant="subtitle1" sx={{ fontStyle: "italic", fontWeight: "bold" }}>
                        Step {step.stepOrder}: {step.action}
                    </Typography>
                    <Typography>
                        {stepStatus === "failed" ? (
                            <CloseIcon color="error" />
                        ) : stepStatus === "passed" ? (
                            <CheckIcon color="success" />
                        ) : null}
                    </Typography>
                </Box>
                <Box sx={{ ml: 2 }} display={"flex"} flexDirection={"column"}>
                    {Array.isArray(step.parameters) && step.parameters.map(param => (
                        <Typography variant="subtitle2" key={param.name} sx={{ mr: 1 }}>
                            <Typography sx={{ display: "inline" }}>{param.name}</Typography> : {param.value}
                        </Typography>
                    ))}
                    {failedActionDetails?.errorMessage && step.stepOrder === failedActionDetails?.failedStepNo && (
                        <>
                            <Typography variant="body2" color="error" sx={{
                                mt: 1,
                                background: "#FFF5F5",
                                padding: "12px",
                                borderLeft: "4px solid red",
                                borderRadius: "6px",
                                whiteSpace: "pre-wrap",
                                fontSize: "14px",
                                color: "#b4231a"
                            }}>
                                {/* The header already shows errorMessage, which names the step,
                                    action and locator. Repeating it here says nothing new, so show
                                    the bare cause. Older records carry no errorReason. */}
                                <strong>Error:</strong> {failedActionDetails.errorReason || failedActionDetails.errorMessage}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "#1976d2",
                                    fontWeight: 500,
                                    cursor: "pointer",
                                    mt: 1,
                                    textAlign: "right",
                                    '&:hover': { textDecoration: 'underline' }
                                }}
                                onClick={onScreenshotOpen}
                            >
                                View Screenshot
                            </Typography>
                        </>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

function renderStatementStep(
    step: actionSteps, 
    depth: number, 
    failedActionDetails?: ErrorDetails, 
    failedActionNo?: number, 
    index?: number,
    onScreenshotOpen?: () => void
) {
    const config = STATEMENT_CONFIGS[step.statementType!];
    const indentPx = depth * 20;

    // Format statement header
    const formatStatementHeader = (step: actionSteps): string => {
        const statementType = step.statementType!;
        const config = STATEMENT_CONFIGS[statementType];

        switch (statementType) {
            case "IF":
                if (step.condition) {
                    return `if (${formatCondition(step.condition)})`;
                }
                return `if (condition)`;
            case "ELSE":
                return config.displayName;
            case "ELSE_IF":
                if (step.condition) {
                    return `else if (${formatCondition(step.condition)})`;
                }
                return `else if (condition)`;
            case "WHILE_LOOP":
                if (step.condition) {
                    return `while (${formatCondition(step.condition)})`;
                }
                return `while (condition)`;
            case "FOR_LOOP":
                if (step.loopConfig) {
                    const lc = step.loopConfig;
                    return `for ${lc.iterator} from ${lc.start} to ${lc.end}${lc.step !== 1 ? ` step ${lc.step}` : ''}`;
                }
                return `for i from 1 to 10`;
            case "FOR_EACH":
                if (step.loopConfig) {
                    const itemVar = step.loopConfig.itemVariable || "item";
                    let collectionDisplay = step.loopConfig.collection || "collection";

                    if (step.loopConfig.collectionType === "CUSTOM_LIST" && step.loopConfig.collection) {
                        collectionDisplay = `[${step.loopConfig.collection}]`;
                    } else if (step.loopConfig.collectionType === "PARAMETER" && step.loopConfig.collection) {
                        collectionDisplay = `{{${step.loopConfig.collection}}}`;
                    }

                    return `for each ${itemVar} in ${collectionDisplay}`;
                }
                return `for each item in collection`;
            default:
                return config.displayName;
        }
    };

    const formatCondition = (condition: StatementCondition): string => {
        if (condition.conditions.length === 1) {
            const c = condition.conditions[0];
            if (c.conditionType === "EXPRESSION") {
                return `${c.leftOperand} ${c.comparison} ${c.rightOperand}`;
            } else if (c.conditionType === "ACTION") {
                return `${c.action}(${c.parameters?.map(p => p.value).join(', ')})`;
            }
        }
        return condition.conditions.map(c => 
            c.conditionType === "EXPRESSION" 
                ? `${c.leftOperand} ${c.comparison} ${c.rightOperand}`
                : `${c.action}(...)`
        ).join(` ${condition.operator || 'AND'} `);
    };

    return (
        <Box key={`statement-${step.stepOrder}`} sx={{ ml: `${indentPx}px`, mb: 1 }}>
            {/* Statement Header */}
            <Box
                sx={{
                    p: 1,
                    borderLeft: `3px solid ${config.color}`,
                    backgroundColor: "#fafafa",
                    borderRadius: "4px 4px 0 0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between"
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="subtitle1" sx={{ 
                        fontWeight: "bold", 
                        color: config.color,
                        fontFamily: "monospace"
                    }}>
                        Step {step.stepOrder}: {formatStatementHeader(step)}
                    </Typography>
                    <Chip 
                        label={config.displayName} 
                        size="small" 
                        sx={{ 
                            backgroundColor: config.color,
                            color: "white",
                            fontSize: "10px",
                            height: "20px"
                        }} 
                    />
                </Box>
            </Box>

            {/* Statement Body */}
            <Box
                sx={{
                    borderLeft: `3px solid ${config.color}`,
                    borderRadius: "0 0 4px 4px",
                    pl: 2,
                    pt: 1,
                    pb: 1,
                    backgroundColor: "#f9f9f9"
                }}
            >
                {step.body && step.body.length > 0 ? (
                    step.body.map(bodyStep => (
                        <StepRenderer
                            key={bodyStep.stepOrder}
                            step={bodyStep}
                            depth={depth + 1}
                            failedActionDetails={failedActionDetails}
                            failedActionNo={failedActionNo || 0}
                            index={index || 0}
                            onScreenshotOpen={onScreenshotOpen}
                        />
                    ))
                ) : (
                    <Typography variant="body2" sx={{ color: "#666", fontStyle: "italic", p: 1 }}>
                        No steps in this block
                    </Typography>
                )}
            </Box>
        </Box>
    );
}
