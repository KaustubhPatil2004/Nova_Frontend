import { CreateTestSuiteRequest, CreateTestSuiteResponse, GetAllTestSuitesResponse, SuiteExecutionHistoryType, TestSuiteData } from "@/types/testSuite.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getAllTestSuites(): Promise<ApiResponse<GetAllTestSuitesResponse>> {
    const response = await ApiClient.request<GetAllTestSuitesResponse>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites`,
    });
    return response;
}

export async function getTestSuiteById(suiteId: string): Promise<ApiResponse<CreateTestSuiteResponse>> {
    const response = await ApiClient.request<CreateTestSuiteResponse>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}`,
    });
    return response;
}

export async function createTestSuite(testSuiteData: CreateTestSuiteRequest): Promise<ApiResponse<CreateTestSuiteResponse>> {
    testSuiteData.testCases = testSuiteData.testCases || [];
    const response = await ApiClient.request<CreateTestSuiteResponse>({
        method: 'POST',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites`,
        body: testSuiteData,
    });
    return response;
}

export async function updateTestSuite(suiteId: string, updatedData: Partial<TestSuiteData>): Promise<ApiResponse<TestSuiteData>> {
    const response = await ApiClient.request<TestSuiteData>({
        method: 'PUT',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}`,
        body: updatedData,
    });
    return response;
}

export async function deleteTestSuite(suiteId: string): Promise<ApiResponse<{ success: boolean; message: string }>> {
    const response = await ApiClient.request<{ success: boolean; message: string }>({
        method: 'DELETE',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}`,
    });
    return response;
}

export interface ExecuteTestSuiteResponse {
    success: boolean;
    message: string;
    executionId?: string;
}

export async function executeTestSuite(suiteId: string): Promise<ApiResponse<ExecuteTestSuiteResponse>> {
    const response = await ApiClient.request<ExecuteTestSuiteResponse>({
        method: 'POST',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}/run`,
    });
    return response;
}

export async function getSuiteExecutionHistory(suiteId: string): Promise<ApiResponse<{ success: boolean; data: SuiteExecutionHistoryType[]; message?: string; buildUrl: string; }>> {
    const response = await ApiClient.request<{ success: boolean; data: SuiteExecutionHistoryType[]; message?: string; buildUrl: string }>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}/runs`,
    });
    return response;
}

export async function addRecipientsToSuite(suiteId: string, emails: string[]): Promise<ApiResponse<{ success: boolean; message: string }>> {
    const response = await ApiClient.request<{ success: boolean; message: string }>({
        method: 'POST',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}/recipients`,
        body: { emails },
    });
    return response;
}

export async function removeRecipientFromSuite(suiteId: string, emails: string[]): Promise<ApiResponse<{ success: boolean; message: string }>> {
    const response = await ApiClient.request<{ success: boolean; message: string }>({
        method: 'DELETE',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}/recipients`,
        body: { emails },
    });
    return response;
}

export async function updateSuiteCron(suiteId: string, cronConfig: { enabled: boolean; cronExpression?: string; timezone?: string }): Promise<ApiResponse<{ success: boolean; message: string }>> {
    const response = await ApiClient.request<{ success: boolean; message: string }>({
        method: 'PUT',
        url: `${import.meta.env.VITE_BASE_URL}/test-suites/${suiteId}/cron`,
        body: cronConfig,
    });
    return response;
}