export interface TestCaseData {
    _id: string;
    testName: string;
    testId: string;
    actions: testAction[];
    createdBy: string;
    createdAt: string;
    modifiedBy: string;
    modifiedAt: string;
    status: string;
    lastRunAt?: string;
    lastRunStatus?: string;
}

export interface testAction{
    actionId:string,
    parameter:any[]|null
}

export interface CreateTestCaseRequestBody{
    testName: string;
    description: string;
    actions:testAction[]|[];
}

export interface executeTestCaseResponse{
    success: boolean;
    message: string;
}