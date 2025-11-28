import { TestExecutionHistory } from "@/types/testReport.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getExecutionHistoryByTestCaseId(testCaseId: string):Promise<ApiResponse<TestExecutionHistory[]>> {
    const reponse = await ApiClient.request({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-reports/execution-history/${testCaseId}`,
    });
    return reponse;
}   