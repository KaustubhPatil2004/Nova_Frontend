import { ActionsData, CreateActionRequest, CreateActionResponse, GetAllActionsResponse } from "@/types/testAction.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function createAction(createActionData:CreateActionRequest): Promise<ApiResponse<CreateActionResponse>>{
    const response = await ApiClient.request<CreateActionResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/create`,
        method:'POST',
        body:createActionData
    })
    return response;
}

export async function getAllActions(): Promise<ApiResponse<GetAllActionsResponse>>{
    const response = await ApiClient.request<GetAllActionsResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/all`,
        method:'GET',
    });
    return response;
}

export async function getActionById(actionId:string): Promise<ApiResponse<ActionsData>>{
    const response = await ApiClient.request<ActionsData>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/${actionId}`,
        method:'GET',
    });
    return response;
}