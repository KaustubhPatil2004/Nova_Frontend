import { ErrorDetails, TestExecutionHistory } from "@/types/testReport.types";
import ReportHeader from "./ReportHeader";
import { useEffect, useState } from "react";
import { getErrorDetailsByTestExecutionId } from "@/api/testReport.api";
import { TestCaseData } from "@/types/testCase.types";

interface DetailedReportPanelProps {
    headerDetails?: TestExecutionHistory;
    testCaseData:TestCaseData;
}

export default function DetailedReportPanel({ headerDetails, testCaseData }: DetailedReportPanelProps) {
    const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
    console.log("Test case data:    ", testCaseData);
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
    },[headerDetails]);
    return (
        <div>
            <ReportHeader headerDetails={headerDetails} totalActions={testCaseData ? testCaseData?.actions?.length : 0} errorDetails={errorDetails}/>
        </div>
    )
}
 

