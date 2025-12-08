import { ActionsData } from "@/types/testAction.types";
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography, Modal } from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckIcon from '@mui/icons-material/Check';
import { ErrorDetails } from "@/types/testReport.types";
import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from "react";
import { getTestCaseActionSteps } from "@/api/testCase.api";
import { toast } from "react-toastify";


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
                        console.log("Rendering step: ", step),
                        <Box
                            key={step.stepOrder}
                            sx={{
                                p: 1,
                                border: '1px solid #ccc',
                                borderRadius: 1,
                                background: failedActionDetails?.failedStepNo ? (step.stepOrder === failedActionDetails?.failedStepNo ? "#FFF5F5" : Number(step.stepOrder) < Number(failedActionDetails?.failedStepNo) ? "#F6FFF8" : "#f3f3f3ff") : failedActionNo > index + 1 ? "#F6FFF8" : "#f3f3f3ff"
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", alignContent: "center", justifyContent: "space-between" }}>
                                <Typography variant="subtitle1" sx={{ fontStyle: "italic", fontWeight: "bold" }}>Step {step.stepOrder}: {step.action} </Typography>
                                <Typography>
                                    {failedActionDetails?.failedStepNo ? (step.stepOrder === failedActionDetails?.failedStepNo ? <CloseIcon color="error" /> : Number(step.stepOrder) < Number(failedActionDetails?.failedStepNo) ? <CheckIcon color="success" /> : null) : failedActionNo > index + 1 ? <CheckIcon color="success" /> : null}
                                </Typography>
                            </Box>
                            <Box sx={{ ml: 2 }} display={"flex"} flexDirection={"column"}>
                                {Array.isArray(step.parameters) && step?.parameters?.map(param => (
                                    <Typography variant="subtitle2" key={param.name} sx={{ mr: 1 }}>
                                        <Typography sx={{ display: "inline" }}>{param.name}</Typography> : {param.value}
                                    </Typography>
                                ))}
                                {failedActionDetails?.errorMessage && step.stepOrder === failedActionDetails?.failedStepNo &&
                                    <><Typography variant="body2" color="error" sx={{
                                        mt: 1,
                                        background: "#FFF5F5",
                                        padding: "12px",
                                        borderLeft: "4px solid red",
                                        borderRadius: "6px",
                                        whiteSpace: "pre-wrap",
                                        fontSize: "14px",
                                        color: "#b4231a"
                                    }}>
                                        <strong>Error:</strong> {failedActionDetails.errorMessage}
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
                                }

                            </Box>
                        </Box>
                    ))}
                </Box>
            </AccordionDetails>
        </Accordion >
    )
}
