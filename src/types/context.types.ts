export interface contextOption {
    label:string;
    id:string;
    extraInfo?:any;
}

export interface ContextData {
    _id: string;
    name: string;
    createdAt: string;
    isActive?: boolean;
    __v?: number;
}

export interface Context{
    success: boolean;
    message: string;
    count: number;
    data:ContextData[];
}

export interface SaveContextRequest{
    name:string;
}

export interface SaveContextResponse{
    success: boolean;
    message: string;
    data: ContextData;
}