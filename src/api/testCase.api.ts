import { ActionsData } from "@/types/testAction.types";
import { CreateTestCaseRequestBody, CreateTestcaseResponse, ExecutedTestCases, executeTestCaseResponse, TestCaseData, UpdatedTestCaseData } from "@/types/testCase.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getTestCaseById(testCaseId: string):Promise<ApiResponse<TestCaseData>> {
    const response = await ApiClient.request<TestCaseData>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/${testCaseId}`,
    });
    return response;
}

export async function getAllTestCases():Promise<ApiResponse<TestCaseData[]>> {
    const response = await ApiClient.request<TestCaseData[]>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/all`,
    });
    return response;
}

export async function createTestCase(testCaseData: { testName: string; workflowId?: string; description: string; }):Promise<ApiResponse<CreateTestcaseResponse>> {
    const requestBody: CreateTestCaseRequestBody = {...testCaseData,actions: []};
    const response = await ApiClient.request<CreateTestcaseResponse>({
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

export async function updateTestCase(testCaseId: string, updatedTestCaseData: UpdatedTestCaseData):Promise<ApiResponse<TestCaseData>> {
    const response = await ApiClient.request<TestCaseData>({
        method: 'PUT',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/${testCaseId}`,
        body: updatedTestCaseData,
    });
    return response;
}

export async function getExecutedTestCases():Promise<ApiResponse<ExecutedTestCases[]>> {
    const response = await ApiClient.request<ExecutedTestCases[]>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/executed`,
    });
    return response;
}

export async function getTestCaseActionSteps(testCaseId: string):Promise<ApiResponse<ActionsData[]>> {
    const response = await ApiClient.request<ActionsData[]>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/${testCaseId}/actions/steps`,
    });
    return response;
}

export const checkActionUsage = async (actionId: string) => {
    return ApiClient.request({
    url: `${import.meta.env.VITE_BASE_URL}/test-cases/check-usage/${actionId}`,
    method: 'POST',
    body: { id: actionId }
  });
};

export async function cloneTestCase(cloneData: { id: string; testCaseName: string; workflowId?: string; description?: string }) {
    const response = await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/clone`,
        method: 'POST',
        body: cloneData
    });
    return response;
}

export async function deleteTestCase(testCaseId: string) {
    const response = await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/delete`,
        method: 'POST',
        body: { id: testCaseId }
    });
    return response;
}

export async function checkTestCaseUsage(testCaseId: string) {
    const response = await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/check-usage/${testCaseId}`,
        method: 'POST'
    });
    return response;
}

export const getTestCaseSummary = async () => {
    return ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/summary`,
        method: 'GET',
    });
}

export const abortTestCaseExecution = async (testCaseId: string): Promise<ApiResponse<void>> => {
    return await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/test-cases/${testCaseId}/abort`,
        method: 'POST',
    });
}