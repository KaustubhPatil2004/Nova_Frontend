import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getIseStatus(): Promise<ApiResponse<any>> {
    const response = await ApiClient.request<any>({
        url: `${import.meta.env.VITE_BASE_URL}/ise/status`,
        method: 'GET',
    });
    return response;
}