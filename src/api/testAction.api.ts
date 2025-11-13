import { CreateActionRequest, CreateActionResponse } from "@/types/testAction.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function createAction(createActionData:CreateActionRequest): Promise<ApiResponse<CreateActionResponse>>{
    const response = await ApiClient.request<CreateActionResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/create`,
        method:'POST',
        body:createActionData
    })
    return response;
}