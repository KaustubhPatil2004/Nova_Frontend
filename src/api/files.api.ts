import { fileDetailsResponse, fileUplaodResponse } from "@/types/files.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function uploadFile(fileName: string,file :File,actionId?:string): Promise<ApiResponse<fileUplaodResponse>>{
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', fileName);
    formData.append('actionId',actionId || '');
 
    const response = await ApiClient.request({
            url: `${import.meta.env.VITE_BASE_URL}/files/upload`,
            method: 'POST',
            body: formData
        });
       return response;
    
}

export async function getFileDetailsByActionId(actionId:string):Promise<ApiResponse<fileDetailsResponse[]>> {
    const response = await ApiClient.request<fileDetailsResponse[]>({
        url: `${import.meta.env.VITE_BASE_URL}/files/action/${actionId}`,
        method: 'GET',
    });
    return response;
}

export async function deleteFile(fileId: string, actionId: string): Promise<ApiResponse<{ success: boolean; message: string }>> {
    const response = await ApiClient.request<{ success: boolean; message: string }>({
        url: `${import.meta.env.VITE_BASE_URL}/files/${fileId}?actionId=${actionId}`,
        method: 'DELETE',
    });
    return response;
}

export async function downloadFile(fileId: string, actionId: string, filename: string): Promise<void> {
    const token = document.cookie.replace(/(?:(?:^|.*;\s*)Authorization\s*\=\s*([^;]*).*$)|^.*$/, "$1");
    
    const response = await fetch(`${import.meta.env.VITE_BASE_URL}/files/download/${fileId}?actionId=${actionId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            window.location.href = '/login';
        }
        throw new Error('Failed to download file');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}