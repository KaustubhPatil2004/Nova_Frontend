import { getGlobalPropertiesResponse, GlobalProperty, saveGlobalPropertyRequest } from "@/types/globalProperty";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function getGlobalProperties():Promise<ApiResponse<getGlobalPropertiesResponse>> {
    const response = await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/resources/global-properties`,
        method: 'GET'
    });
    return response;
}

export async function saveGlobalProperty(globalProperty:GlobalProperty):Promise<ApiResponse<GlobalProperty>> {
    const saveData:saveGlobalPropertyRequest={
        propertyName: globalProperty.globalProperty,
        appEnvironment: globalProperty.appEnvironment,
        propertyValue: globalProperty.value,
        isProtected: globalProperty.isProtected
    }
    const response = await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/resources/global-properties/save`,
        method: 'POST',
        body: saveData
    });
    return response;
}

export async function deleteGlobalProperty(id: string): Promise<ApiResponse<{ success: boolean; id: string }>> {
    const response = await ApiClient.request<{ success: boolean; id: string }>({
        url: `${import.meta.env.VITE_BASE_URL}/resources/global-properties/delete/${id}`,
        method: 'DELETE'
    });
    return response;
}

export async function editGlobalProperty(globalProperty:GlobalProperty):Promise<ApiResponse<GlobalProperty>> {
    const editData:saveGlobalPropertyRequest={
        id: globalProperty.id,
        propertyName: globalProperty.globalProperty,
        appEnvironment: globalProperty.appEnvironment,
        propertyValue: globalProperty.value,
        isProtected: globalProperty.isProtected
    }
    const response = await ApiClient.request({
        url: `${import.meta.env.VITE_BASE_URL}/resources/global-properties/edit`,
        method: 'PUT',
        body: editData
    });
    return response;
}