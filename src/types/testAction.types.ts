export interface CreateActionRequest {
    actionName: string;
    context: string;
    description: string;
}

export interface CreateActionResponse {
    id: string;
    message?: string;
}

export interface actionSteps{
    "stepOrder":number,
    "action":string,
    "parameters":any[],
    "modifiedAt":string
}
export interface ActionsData {
    "_id": string,
    "context": string,
    "actionName": string,
    "description": string,
    "steps"?: actionSteps[],
    "totalSteps"?: number,
    "isActive": boolean,
    "parameters": any[],
    "createdAt": string,
    "modifiedAt": string
}
export interface GetAllActionsResponse {
    data: ActionsData[];
}