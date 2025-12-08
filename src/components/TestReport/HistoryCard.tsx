import { TestExecutionHistory } from "@/types/testReport.types";
import { Box, Chip, Typography } from "@mui/material";

interface HistoryCardProps {
    isSelected: boolean;
    history: TestExecutionHistory;
    onClick?: () => void;
}

export default function HistoryCard({ isSelected, history, onClick }: HistoryCardProps) {
    const borderColor = history.status === "PASSED" ? "#22C55E" :
        history.status === "FAILED" ? "#EF4444" :
            history.status === "SKIPPED" ? "#FACC15" :
                "#757575";
    const browser = history.browser ? history.browser : "Chrome";
    const trigger = history.trigger ? history.trigger : "Manual";
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                paddingTop: 0.5,
                paddingLeft: 2,
                height: "max-content",
                // width: "calc-size(max-content, size + 70px)",
                mr:2,
                border: isSelected ? "1px solid #A8C5FF" : "1px solid #E5E7EB",
                mt: 1,
                ml: 1,
                borderRadius: "4px 10px 10px 4px",
                background: isSelected ? "#EEF4FF" : "#FFFFFF", //Selected: #f5f5f5, #e6f4ea, #fdecea, Unselected: #f5f5f5
                ":hover": {
                    background: "#F9FAFB",
                    borderColor: "#D1D5DB",
                    transform: "translateY(-2px)",
                    cursor: "pointer",
                },
                justifyContent: "space-between",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                transition: "0.15s ease",
                borderLeft: `4px solid ${borderColor}`,//Blue: #1976d2, Green: #19d276, Red: #e02731ff, Gray #757575, skipped: #FFC107
            }}
            onClick={onClick}
        >
            <Box sx={{ display: "flex", flexDirection: "row", justifyContent: "space-between", gap: 0.5, mb: -1.5, pr: 1 }}>
                {/* Timestamp */}
                <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    sx={{
                        color: "#111827",
                        fontSize: 15,
                        fontWeight: 600,
                        mb:"3px"
                    }}
                >
                    {new Date(history.executionStartedAt).toLocaleString()}
                </Typography>
                {/* Duration */}
                <Chip 
                    label={`${((new Date(history.executionCompletedAt).getTime() - new Date(history.executionStartedAt).getTime()) / 60000).toFixed(2)} min`} 
                    variant="outlined"
                    sx={{
                        background: "#F3F4F6",
                        padding:"3px 8px",
                        borderRadius:"8px",
                        fontSize: 12,
                        fontWeight: 500,
                        color: "#374151",
                    }}
                />
                {/* <Typography variant="body2" color="textSecondary">
                    {((new Date(history.executionCompletedAt).getTime() - new Date(history.executionStartedAt).getTime()) / 60000).toFixed(2)} min
                </Typography> */}

            </Box>
            <Box sx={{ display: "flex", flexDirection: "row", gap: 0.5, fontSize: 13, color:"#6B7280" }}>
                {/* Browser */}
                <Typography variant="body2" color="textSecondary"> {browser}</Typography>
                {/* Trigger */}
                <Typography variant="body2" color="textSecondary"> | {trigger}</Typography>
            </Box>
        </Box >
    )
}
