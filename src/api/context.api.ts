import ApiClient, { ApiResponse } from "@/utils/api-client";
import { Context } from "@/types/context.types";


export async function getAllContexts(): Promise<ApiResponse<Context>> {
    const response =  await ApiClient.request<Context>({
        url:`${import.meta.env.VITE_BASE_URL}/context`,
        method: 'GET',
    });
    return response;
}