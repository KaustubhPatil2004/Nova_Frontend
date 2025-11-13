export interface CreateActionRequest{
    actionName: string;
    context: string;
    description: string;
}

export interface CreateActionResponse{
    id:string;
    message?:string;
}