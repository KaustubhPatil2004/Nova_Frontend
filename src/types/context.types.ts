export interface contextOption {
    label:string;
    id:string;
}

export interface ContextData {
    _id: string;
    name: string;
    createdAt: string;
}

export interface Context{
    success: boolean;
    message: string;
    count: number;
    data:ContextData[];
}