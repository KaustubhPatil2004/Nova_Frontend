import { ErrorDetails, TestExecutionHistory } from "@/types/testReport.types";
import { Box, Chip, Typography } from "@mui/material";
import { useEffect, useState } from "react";

interface ReportHeaderProps {
    headerDetails?: TestExecutionHistory;
    totalActions?: number;
    errorDetails: ErrorDetails | null;
}
export default function ReportHeader({ headerDetails, totalActions,errorDetails }: ReportHeaderProps) {
    console.log("Error Details: ", errorDetails);
    function getChipColor(status?: string): "success" | "error" | "warning" | "default" | "primary" | "secondary" | "info" {
        switch (status) {
            case "PASSED":
                return "success";
            case "FAILED":
                return "error";
            case "SKIPPED":
                return "warning";
            default:
                return "default";
        }
    }
    const [statusChipColor, setStatusChipColor] = useState<"success" | "error" | "warning" | "default" | "primary" | "secondary" | "info">(getChipColor(headerDetails?.status));
    useEffect(() => {
        setStatusChipColor(getChipColor(headerDetails?.status));
    }, [headerDetails]);
    return (
        <Box sx={{
            p: 2,
            borderBottom: "1px solid #E5E7EB",
            background: "white",
            position: "sticky",
            top: 0,
            zIndex: 1
        }}
        >
            <Box sx={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                <Typography variant="h6" fontWeight="bold" sx={{ color: "#111827", fontSize: 20, fontWeight: 600 }}>
                    Test Case: {headerDetails ? headerDetails.testName : "Select a test execution to view details"}
                </Typography>
                <Chip label={headerDetails ? headerDetails.status : ""} color={statusChipColor} />
            </Box>
            <Box sx={{ mt: 1 }}>
                <Typography variant="body2" sx={{ color: "#6B7280", fontSize: 14 }}>
                    Executed on: {headerDetails ? new Date(headerDetails.executionStartedAt).toLocaleString() : ""}
                </Typography>
            </Box>
            <Box sx={{ mt: 0.5 }}>
                <Typography variant="body2" sx={{ color: "#6B7280", fontSize: 14 }}>
                    Total Actions: {totalActions} | Passed Actions: {headerDetails?.status==="FAILED" ? totalActions? totalActions - 1 : totalActions : totalActions} | Failed Actions: {headerDetails?.status==="FAILED" ? 1 : 0}
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B7280" }} style={{ fontWeight: "bold" }}>
                    {headerDetails?.status==="FAILED" ? `Error Message: ${errorDetails?.errorMessage}` : ""}
                </Typography>
            </Box>
        </Box>
    )
}
