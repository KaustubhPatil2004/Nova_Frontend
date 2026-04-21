import { CloneActionRequest, CreateActionRequest, CreateActionResponse, getActionResponse, getActionSummaryResponse, GetAllActionsResponse, getPlaywrightConditionResponse, TestCommands } from "@/types/testAction.types";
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

export async function getActionById(actionId:string): Promise<ApiResponse<getActionResponse>>{
    const response = await ApiClient.request<getActionResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/${actionId}`,
        method:'GET',
    });
    return response;
}

export async function getAllPlaywrightCommands():Promise<ApiResponse<TestCommands[]>>{
    const response = await ApiClient.request<TestCommands[]>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/playwright/commands`,
        method:'GET',
    });
    return response;
}
export async function getAllPlaywrightConditions():Promise<ApiResponse<getPlaywrightConditionResponse>>{
    const response = await ApiClient.request<getPlaywrightConditionResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/playwright/conditions`,
        method:'GET',
    });
    return response;
}

export async function updateAction(actionData:any): Promise<ApiResponse<CreateActionResponse>>{
    const clonedData = JSON.parse(JSON.stringify(actionData));
    console.log('actionData', clonedData);
    const response = await ApiClient.request<CreateActionResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/update/${actionData.id}`,
        method:'POST',
        body:clonedData
    });
    return response;
}

export async function getActionDetailsFromActionIds(actionIds:string[]): Promise<ApiResponse<getActionSummaryResponse>>{
    const response = await ApiClient.request<getActionSummaryResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/summary`,
        method:'POST',
        body:{actionIds}
    });
    return response;
}

export async function getAllActionDetails(): Promise<ApiResponse<getActionSummaryResponse>>{
    const response = await ApiClient.request<getActionSummaryResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/test-actions/summary/all`,
        method:'POST',
    });
    return response;
}

export async function cloneAction(cloneData: CloneActionRequest): Promise<ApiResponse<CreateActionResponse>> {
  const response = await ApiClient.request<CreateActionResponse>({
    url: `${import.meta.env.VITE_BASE_URL}/test-actions/clone`,
    method: 'POST',
    body: cloneData,
  });
  return response;
}

export async function deleteAction(actionId: string) {
  return ApiClient.request({
    url: `${import.meta.env.VITE_BASE_URL}/test-actions/delete`,
    method: 'POST',
    body: { id: actionId }
  });
}

export async function exportActionApi(actionId: string) {
  const response = await ApiClient.request({
    url: `${import.meta.env.VITE_BASE_URL}/test-actions/export/${actionId}`,
    method: 'GET'
  });
  return response;
}
