export interface CreateActionRequest {
    actionName: string;
    context: string;
    description: string;
}

export interface CreateActionResponse {
    id: string;
    message?: string;
}

export interface actionSteps {
    "stepOrder": number,
    "action": string,
    "parameters": any[],
    "actionId"?:string,
    "modifiedAt"?: string,
    "timestamp"?: string
}
export interface getActionResponse {
    success: boolean,
    message: string,
    data: ActionsData,
    totalSteps: number,
    isActive: boolean,
    parameters: any[],
    ceratedAt: string,
    modifiedAt: string
}
export interface ActionsData {
    "_id": string,
    "context": string,
    "actionName": string,
    "description": string,
    "steps"?: actionSteps[],
    "totalSteps"?: number,
    "isActive": boolean,
    "parameters": Parameter[]|[],
    "createdAt": string,
    "modifiedAt": string
}
export interface GetAllActionsResponse {
    data: ActionsData[];
}

export interface Parameter {
    "name": string,
    "type": string,
    "paramType": "input" | "output" | "inputoutput" | "local",
    "description": string,
    "value"?: string
}
export interface TestCommands {
    "action": string,
    "actionId": string,
    "description": string,
    "parameters": Parameter[] | null
}



export interface Locators{
    "_id":string,
    "context":string,
    "locators":{
        locatorName: string,
        locators:{
            type:string,
            locator:string
        }[],
        isFromIframe:boolean,
        iframeSource:string,
        iframeId:string | null,
        iframeSrc:string | null
    }[]
}

export interface getLocatorsResponse{
    success:boolean,
    data:Locators,
    message:string
}

export interface ActionParameters{
    name:string,
    value?:string,
    type: string,
    required: boolean,
    description: string;
    paramType: "input" | "output" | "inputoutput" | "local";
}


export interface ActionSummary{
    _id:string,
    actionName:string,
    parameters:ActionParameters[] | [],
}

export interface getActionSummaryResponse{
    success:boolean,
    data:ActionSummary[],
    message:string
}