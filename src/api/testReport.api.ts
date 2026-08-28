import { ErrorDetails, ExecutionTrendDay, TestExecutionHistory } from "@/types/testReport.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getExecutionTrend(days = 7):Promise<ApiResponse<ExecutionTrendDay[]>> {
    const response = await ApiClient.request({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-reports/execution-trend?days=${days}`,
    });
    return response;
}

export async function getExecutionHistoryByTestCaseId(testCaseId: string):Promise<ApiResponse<TestExecutionHistory[]>> {
    const reponse = await ApiClient.request({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-reports/execution-history/${testCaseId}`,
    });
    return reponse;
} 

export async function getErrorDetailsByTestExecutionId(executionId: string):Promise<ApiResponse<ErrorDetails>> {
    const reponse = await ApiClient.request({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-reports/error-details/${executionId}`,
    });
    return reponse;
}