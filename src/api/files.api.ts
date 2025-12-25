import { fileUplaodResponse } from "@/types/files.types";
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