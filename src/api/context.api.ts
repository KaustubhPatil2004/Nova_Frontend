import ApiClient, { ApiResponse } from "@/utils/api-client";
import { Context, SaveContextResponse, SaveContextRequest, contextOption } from "@/types/context.types";


export async function getAllContexts(): Promise<ApiResponse<Context>> {
    const response =  await ApiClient.request<Context>({
        url:`${import.meta.env.VITE_BASE_URL}/context`,
        method: 'GET',
    });
    return response;
}

export async function saveContext(contextName: string): Promise<contextOption|string>   {
    const response =  await ApiClient.request<SaveContextResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/context`,
        method: 'POST',
        body: { name: contextName }
    });
    if(response.data.success){
        return { label: response.data.data.name, id: response.data.data._id };
    }
    return response.data.message;
}