import { getLocatorsResponse } from "@/types/testAction.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getLocatorsByContext(contextId:string): Promise<ApiResponse<getLocatorsResponse>>{
    const response = await ApiClient.request<getLocatorsResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/locator?context=${contextId}`,
        method:'GET',
    });
    return response;
}
