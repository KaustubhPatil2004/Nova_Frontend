import { fileUplaodResponse } from "@/types/files.types";
import ApiClient, { ApiResponse } from "@/utils/api-client";

export async function uploadFile(fileName: string,file :File): Promise<ApiResponse<fileUplaodResponse>>{
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', fileName);
 
    const response = await ApiClient.request({
            url: `${import.meta.env.BASE_URL}/files/upload`,
            method: 'POST',
            body: formData
        });
       return response;
    
}