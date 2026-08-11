import { getLocatorsResponse, LocatorData, locatorData } from "@/types/testAction.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getLocatorsByContext(contextId:string): Promise<ApiResponse<getLocatorsResponse>>{
    const response = await ApiClient.request<getLocatorsResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/locator?context=${encodeURIComponent(contextId)}`,
        method:'GET',
    });
    return response;
}

export async function updateLocatorsByContext(context:string, locators:locatorData): Promise<ApiResponse<getLocatorsResponse>>{
    const response = await ApiClient.request<getLocatorsResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/locator?context=${encodeURIComponent(context)}`,
        method:'PUT',
        body: locators,
    });
    return response;
}

export async function deleteLocator(conntext:string, locatorName:string): Promise<ApiResponse<{success:boolean; message:string}>>{
    const response = await ApiClient.request<{success:boolean; message:string}>({
        url:`${import.meta.env.VITE_BASE_URL}/locator?context=${encodeURIComponent(conntext)}&locatorName=${encodeURIComponent(locatorName)}`,
        method:'DELETE',
    });
    return response;
}

export async function addLocator(context:string, locators:LocatorData, replaceIfExists?: boolean): Promise<ApiResponse<getLocatorsResponse>>{
    const response = await ApiClient.request<getLocatorsResponse>({
        url:`${import.meta.env.VITE_BASE_URL}/locator?context=${encodeURIComponent(context)}${replaceIfExists ? '&replaceIfExists=true' : ''}`,
        method:'POST',
        body: locators,
    });
    return response;
}
