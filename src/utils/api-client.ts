import axios, { AxiosResponse, AxiosRequestConfig } from 'axios';

export interface ApiResponse<T = any> {
    data: T;
    status: number;
    statusText: string;
    headers: Record<string, string>;
}

interface ApiClientOptions {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: any;
    headers?: Record<string, string>;
}

export class ApiClient {
    static async request<T = any>({
        url,
        method,
        body,
        headers = {}
    }: ApiClientOptions): Promise<ApiResponse<T>> {
        const token = document.cookie
            .split('; ')
            .find(row => row.startsWith('Authorization='))
            ?.split('=')[1] || '';
 
        const defaultHeaders: Record<string, string> = {
            ...(token ? { 'Authorization': 'Bearer ' + token } : {}),  // only add if token exists
            ...headers
        };
 
        // Only set Content-Type to JSON if body is not FormData
        if (!(body instanceof FormData)) {
            defaultHeaders['Content-Type'] = 'application/json';
        }
 

        const config: AxiosRequestConfig = {
            url,
            method,
            data: body,
            headers: defaultHeaders
        };

        try {
            const response: AxiosResponse<T> = await axios(config);

            return {
                data: response.data,
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as Record<string, string>
            };
        } catch (error:any) {
            if(error.response && error.response.status === 401){
                window.location.href = '/login';
                return Promise.resolve({
                    data: null as any,
                    status: 401,
                    statusText: 'Unauthorized',
                    headers: {}
                });
            }
            return{
                data: (error as any).response?.data,
                status: (error as any).response?.status || 500,
                statusText: (error as any).response?.statusText || 'Internal Server Error',
                headers: (error as any).response?.headers
            }
        }
    }
}

export default ApiClient;
