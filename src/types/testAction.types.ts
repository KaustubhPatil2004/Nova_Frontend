export interface CreateActionRequest {
    actionName: string;
    context: string;
    description: string;
}

export interface CreateActionResponse {
    id: string;
    message?: string;
}

export interface actionsDataWithoutSteps {
    "_id": string,
    "context": string,
    "actionName": string,
    "description": string,
    "isActive": boolean,
    "parameters": any[],
    "createdAt": string,
    "modifiedAt": string
}
export interface GetAllActionsResponse {
    data: actionsDataWithoutSteps[];
}