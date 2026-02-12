import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge, Box, Typography, IconButton } from "@mui/material";
import { StepItemType } from "@/types/testCase.types";
import { Delete, PlayArrow } from "@mui/icons-material";
import { ActionParameters } from "@/types/testAction.types";

interface Props {
    step: StepItemType;
    handleDeleteAction: (step: StepItemType) => void;
    onUpdateStepHandler: (step: StepItemType) => void;
    handleExecuteAction?: (action: string, testCaseParameters: ActionParameters[]) => void;
    actionExecutionStatus?: 'RUNNING' | 'SUCCESS' | 'FAILED' |  'NOT_STARTED';
}

const StepItem: React.FC<Props> = ({ step, handleDeleteAction, onUpdateStepHandler, actionExecutionStatus="NOT_STARTED", handleExecuteAction }) => {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: step.id });
    const [isDeleteIconVisible, setIsDeleteIconVisible] = React.useState(false);

    const style: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        cursor: "grab",
        marginBottom: "8px",
    };

    const deleteAction = () => {
        console.log("Delete action for step:", step);
        handleDeleteAction(step);
    }

    const openActionsPage = () => {
        const actionId = step.id.split("_")[1];
        const actionPageUrl = `/test-actions/${actionId}`;
        window.open(actionPageUrl, "_blank");
    }

    return (
        <Box ref={setNodeRef}
            style={style} {...attributes} {...listeners}
            sx={{
                "&:hover": {
                    backgroundColor: "#cee7f5ff",
                },
                pt: 1.4
            }}
        >
            <Badge
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                badgeContent={step.position}
                sx={{
                    "& .MuiBadge-badge": {
                        backgroundColor: actionExecutionStatus === 'RUNNING' ? "#4ee8f0ff" : actionExecutionStatus === 'SUCCESS' ? "#5cb85c" : actionExecutionStatus === 'FAILED' ? "#d9534f" : "#e4e4e4ff", // colors for different statuses
                        color: "#333",              // dark text for contrast
                    }
                }}
            >
                <Box
                    sx={{
                        width: "max-content",
                        borderLeft: "1px solid grey",
                        p: 1
                    }}
                >
                    <Box
                        display={"flex"}
                        flexDirection={"row"}
                        alignItems={"center"}
                        sx={{
                            ml: 1,
                            mt: -2.8,
                            alignContent: "center",
                            alignItems: "center",
                            justifyContent: "flex-start"
                        }}
                        onMouseEnter={() => setIsDeleteIconVisible(true)}
                        onMouseLeave={() => setIsDeleteIconVisible(false)}
                    >
                        <Typography
                            tabIndex={0}
                            sx={{
                                fontFamily: 'Segoe UI',
                                fontWeight: 'normal',
                                fontSize: "18px",
                                color: '#2a2a2aff',
                                "&:hover": {
                                    textDecoration: 'underline',
                                }
                            }}
                            onPointerDown={(e) => e.stopPropagation()}   // IMPORTANT
                            onClick={(e) => {
                                e.stopPropagation();
                                openActionsPage();
                            }}
                        >
                            {step.action}
                        </Typography>
                        <IconButton
                            sx={{
                                ml: 1,
                                color: 'red',
                                fontSize: '16px',
                                zIndex: 9999,
                                border: 'none',
                                "&:focus": {
                                    outline: "none",
                                    boxShadow: "none",
                                    border: "none"
                                },
                                visibility: isDeleteIconVisible ? 'visible' : 'hidden',
                            }}
                            onPointerDown={(e) => e.stopPropagation()}   // IMPORTANT
                            onClick={(e) => {
                                e.stopPropagation();       // optional but safe
                                deleteAction();
                            }}
                        >
                            <Delete />
                        </IconButton>

                        <IconButton sx={{
                                ml: 1,
                                color: '#22dd4bff',
                                fontSize: '16px',
                                zIndex: 9999,
                                border: 'none',
                                "&:focus": {
                                    outline: "none",
                                    boxShadow: "none",
                                    border: "none"
                                },
                                visibility: isDeleteIconVisible ? 'visible' : 'hidden',
                            }}
                            onPointerDown={(e) => e.stopPropagation()}   // IMPORTANT
                            onClick={(e) => {
                                e.stopPropagation();       // optional but safe
                                handleExecuteAction && handleExecuteAction(step.id.split("_")[1], step.parameters);
                            }}
                            >
                                <PlayArrow/>
                            </IconButton>
                    </Box>
                    {step.parameters.length > 0 && (
                        <div
                            style={{
                                marginLeft: 8
                            }}
                        >
                            {step.parameters.map((p, idx) => {
                                if (p.paramType === "input" || p.paramType === "inputoutput") {
                                    const abbrevation = p.paramType === "input" ? "in" : "in/out";
                                    return (
                                        <Box
                                            key={idx}
                                            sx={{
                                                fontFamily: 'Segoe UI',
                                                fontSize: "14px",
                                                backgroundColor: "#f5f5f5ff",
                                                pt: "1px",
                                                pl: "4px",
                                                pr: "4px",
                                                pb: "1px",
                                                mt: 1,
                                                borderRadius: "4px",
                                                "&:hover": {
                                                    backgroundColor: "rgba(206, 206, 206, 1)",
                                                }
                                            }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onUpdateStepHandler(step);
                                            }}
                                            display={"flex"}
                                            flexDirection={"row"}
                                            gap={1}
                                        >
                                            <Typography
                                                component="span"
                                                sx={{
                                                    fontStyle: 'simple',
                                                    marginRight: 1,
                                                    color: '#0f0bddff',
                                                    fontSize: "14px",
                                                    fontFamily: 'Segoe UI',

                                                }}
                                            >
                                                {`<${abbrevation}> `}{p.name}
                                            </Typography>
                                            <Typography
                                                component="span"
                                                sx={{
                                                    fontStyle: 'italic',
                                                    fontSize: "14px",
                                                    fontFamily: 'Segoe UI',
                                                    color: '#434343ff',
                                                }}
                                            >
                                                {p.value?.toString()}
                                            </Typography>
                                        </Box>
                                    )
                                }else if(p.paramType === "output") {
                                    return (
                                        <Box
                                            key={idx}
                                            sx={{
                                                fontFamily: 'Segoe UI',
                                                fontSize: "14px",
                                                backgroundColor: "#f5f5f5ff",
                                                pt: "1px",
                                                pl: "4px",
                                                pr: "4px",
                                                pb: "1px",
                                                mt: 1,
                                                borderRadius: "4px",
                                                "&:hover": {
                                                    backgroundColor: "rgba(206, 206, 206, 1)",
                                                }
                                            }}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onUpdateStepHandler(step);
                                            }}
                                            display={"flex"}
                                            flexDirection={"row"}
                                            gap={1}
                                        >
                                            <Typography
                                                component="span"
                                                sx={{
                                                    fontStyle: 'simple',
                                                    marginRight: 1,
                                                    color: '#0f0bddff',
                                                    fontSize: "14px",
                                                    fontFamily: 'Segoe UI',

                                                }}
                                            >
                                                {`<out> `}{p.name}
                                            </Typography>
                                        </Box>
                                    )
                                }
                                            
                            })}
                        </div>
                    )}
                </Box>
            </Badge >
        </Box >
    );
};

export default StepItem;
