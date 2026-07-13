import { Box, Typography, IconButton } from "@mui/material";
import { DeleteOutline, EditOutlined, PlayArrowRounded, DragIndicatorRounded } from "@mui/icons-material";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { StepItemType } from "@/types/testCase.types";

interface StepItemProps {
  step: StepItemType;
  handleDeleteAction: (step: StepItemType) => void;
  onUpdateStepHandler: (step: StepItemType) => void;
  actionExecutionStatus: "RUNNING" | "SUCCESS" | "FAILED" | "NOT_STARTED";
  handleExecuteAction?: (actionId: string, parameters: any[]) => void;
  onActionRedirect?: (actionId: string) => void;
}

export default function StepItem({
  step,
  handleDeleteAction,
  onUpdateStepHandler,
  actionExecutionStatus,
  handleExecuteAction,
  onActionRedirect,
}: StepItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: step.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const activeParameters = step.parameters?.filter(
    (param) => param.paramType === "output" || (param.value && param.value.trim() !== "" && param.value !== "—")
  ) || [];

  const getStatusConfig = () => {
    switch (actionExecutionStatus) {
      case "RUNNING":
        return { color: "#3b82f6", labelColor: "#3b82f6", labelBg: "rgba(59, 130, 246, 0.08)", border: "1px solid #3b82f6" };
      case "SUCCESS":
        return { color: "#10b981", labelColor: "#10b981", labelBg: "rgba(16, 185, 129, 0.08)", border: "1px solid #10b981" };
      case "FAILED":
        return { color: "#ef4444", labelColor: "#ef4444", labelBg: "rgba(239, 68, 68, 0.08)", border: "1px solid #ef4444" };
      default:
        return { color: "transparent", labelColor: "#64748b", labelBg: "#f1f5f9", border: "1px solid #e2e8f0" };
    }
  };

  const status = getStatusConfig();

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 2,
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        border: status.border,
        mb: 1.5,
        position: "relative",
        overflow: "hidden",
        transition: "all 0.2s ease-in-out",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          width: "4px",
          backgroundColor: status.color,
        },
        "&:hover": {
          borderColor: status.color,
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          "& .step-actions-panel": { opacity: 1 },
        },
      }}
    >
      <Box {...attributes} {...listeners} sx={{ cursor: "grab", display: "flex", alignItems: "center", mt: 0.25, color: "#cbd5e1", "&:hover": { color: "#94a3b8" } }}>
        <DragIndicatorRounded sx={{ fontSize: "1.15rem" }} />
      </Box>

      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Typography sx={{ fontFamily: "Segoe UI", fontSize: "0.75rem", fontWeight: 700, color: status.labelColor, backgroundColor: status.labelBg, borderRadius: "4px", px: 0.75, py: 0.25, minWidth: "22px", textAlign: "center" }}>
              {step.position}
            </Typography>

            {/* ✅ FIXED: Interactive Typography action link with hover styles */}
            <Typography
              onClick={() => {
                const actionId = step.id.split('_')[1];
                if (actionId && onActionRedirect) {
                  onActionRedirect(actionId);
                }
              }}
              sx={{
                fontFamily: "Segoe UI",
                fontWeight: 600,
                color: "#0f172a", // Back to original dark charcoal color
                fontSize: "0.875rem",
                cursor: "pointer",
                "&:hover": {
                  textDecoration: "underline" // Subtle indicator that it's clickable
                }
              }}
            >
              {step.action}
            </Typography>
          </Box>

          <Box className="step-actions-panel" sx={{ display: "flex", alignItems: "center", gap: 0.5, opacity: 0, transition: "opacity 0.15s ease-in-out" }}>
            {handleExecuteAction && (
              <IconButton size="small" onClick={() => handleExecuteAction(step.id.split("_")[1], step.parameters)} sx={{ color: "#10b981", p: "4px", "&:hover": { backgroundColor: "rgba(16, 185, 129, 0.06)" } }}>
                <PlayArrowRounded sx={{ fontSize: "1.2rem" }} />
              </IconButton>
            )}
            <IconButton size="small" onClick={() => onUpdateStepHandler(step)} sx={{ color: "#475569", p: "4px", "&:hover": { backgroundColor: "#e2e8f0" } }}>
              <EditOutlined sx={{ fontSize: "1.05rem" }} />
            </IconButton>
            <IconButton size="small" onClick={() => handleDeleteAction(step)} sx={{ color: "#ef4444", p: "4px", "&:hover": { backgroundColor: "rgba(239, 68, 68, 0.06)" } }}>
              <DeleteOutline sx={{ fontSize: "1.05rem" }} />
            </IconButton>
          </Box>
        </Box>

        {activeParameters.length > 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, pl: 4.25, mt: 0.25 }}>
            {activeParameters.map((param, index) => {
              const isOutput = param.paramType === "output";
              return (
                <Box key={index} display="flex" alignItems="center" sx={{ minHeight: "20px" }}>
                  <Typography sx={{ fontFamily: "Segoe UI", fontSize: "0.725rem", fontWeight: 700, color: isOutput ? "#10b981" : "#2563eb", width: "36px", flexShrink: 0 }}>
                    {isOutput ? "[OUT]" : "[IN]"}
                  </Typography>
                  <Typography sx={{ fontFamily: "Segoe UI", fontSize: "0.8rem", fontWeight: 500, color: "#475569", width: "120px", flexShrink: 0, textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                    {param.name}
                  </Typography>
                  <Typography sx={{ fontFamily: "Segoe UI", fontSize: "0.8rem", fontWeight: 500, color: isOutput ? "#059669" : "#1e293b", fontStyle: isOutput && !param.value ? "italic" : "normal" }}>
                    {param.value || "[Captured Runtime Attribute Output]"}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
}