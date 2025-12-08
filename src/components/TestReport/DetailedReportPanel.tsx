import { ErrorDetails, TestExecutionHistory } from "@/types/testReport.types";
import ReportHeader from "./ReportHeader";
import ReportBody from "./ReportBody";
import { useEffect, useState } from "react";
import { getErrorDetailsByTestExecutionId } from "@/api/testReport.api";
import { TestCaseData } from "@/types/testCase.types";
import { Box, Divider } from "@mui/material";

interface DetailedReportPanelProps {
    headerDetails?: TestExecutionHistory;
    testCaseData: TestCaseData;
}

export default function DetailedReportPanel({ headerDetails, testCaseData }: DetailedReportPanelProps) {
    const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
    useEffect(() => {
        const fetchErrorDetails = async () => {
            if (headerDetails && headerDetails.status === "FAILED") {
                const response = await getErrorDetailsByTestExecutionId(headerDetails.id);
                if (response.status === 200 || response.status === 304) {
                    setErrorDetails(response.data);
                    console.log("Fetched Error Details: ", response.data);
                }
            } else {
                setErrorDetails(null);
            }
        };
        fetchErrorDetails();
    }, [headerDetails]);
    return (
        <Box sx={{
            pl: 1,
            pr:1,
            fontWeight: "bold",
            fontSize: 16,
            background: "white",
            borderRight: "1px solid #E3E7EE",
            position: "static",
            height: "99vh",
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
            overflowY: "auto",
        }}
        >
            <ReportHeader headerDetails={headerDetails} totalActions={testCaseData ? testCaseData?.actions?.length : 0} errorDetails={errorDetails} />
            <Divider />
            <ReportBody testId={testCaseData ? testCaseData._id : ""} errorDetails={errorDetails} />
        </Box>
    )
}


