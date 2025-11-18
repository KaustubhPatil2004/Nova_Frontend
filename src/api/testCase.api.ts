import { CreateTestCaseRequestBody, executeTestCaseResponse, TestCaseData } from "@/types/testCase.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getAllTestCases():Promise<ApiResponse<TestCaseData[]>> {
    const response = await ApiClient.request<TestCaseData[]>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/all`,
    });
    return response;
}

export async function createTestCase(testCaseData: { testName: string; description: string; }):Promise<ApiResponse<TestCaseData>> {
    const requestBody: CreateTestCaseRequestBody = {...testCaseData,actions: []};
    const response = await ApiClient.request<TestCaseData>({
        method: 'POST',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/create`,
        body: requestBody,
    });
    return response;
}

export async function executeTestCase(testCaseId: string):Promise<ApiResponse<executeTestCaseResponse>> {
    const response = await ApiClient.request<executeTestCaseResponse>({
        method: 'POST',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/${testCaseId}/execute`,
    });
    return response;
}