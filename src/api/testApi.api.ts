import { TestApiResponse } from "@/types/testApi.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function addTestApi(api: any, context: string): Promise<ApiResponse<TestApiResponse>> {
    api.context = context;
    const response = await ApiClient.request<TestApiResponse>({
        method: 'POST',
        url: `${import.meta.env.VITE_BASE_URL}/test-api`,
        body:{
            ...api
        }
    });
    return response;
}

export async function getTestApisByContext(context: string): Promise<ApiResponse<TestApiResponse[]>> {
    const response = await ApiClient.request<TestApiResponse[]>({
        method: 'GET',
        url: `${import.meta.env.VITE_BASE_URL}/test-api?context=${encodeURIComponent(context)}`,
    });
    return response;
}

export async function updateTestApi(updatedApi: TestApiResponse): Promise<ApiResponse<TestApiResponse>> {
    const response = await ApiClient.request<TestApiResponse>({
        method: 'PUT',
        url: `${import.meta.env.VITE_BASE_URL}/test-api`,
        body:updatedApi
    });
    return response;
}

export async function deleteTestApi(api: TestApiResponse): Promise<ApiResponse<TestApiResponse>> {
    const response = await ApiClient.request<TestApiResponse>({
        method: 'DELETE',
        url: `${import.meta.env.VITE_BASE_URL}/test-api`,
        body:api
    });
    return response;
}