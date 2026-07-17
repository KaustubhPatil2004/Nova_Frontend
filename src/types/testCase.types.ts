import { ActionParameters, actionSteps } from "./testAction.types";

export interface TestCaseData {
    _id: string;
    testName: string;
    workflowId?: string;
    description?:string;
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

export interface CreateTestcaseResponse{
    id: string;
    message?: string;
}

export interface testAction{
    actionId:string,
    parameters:ActionParameters[]|null
}

export interface CreateTestCaseRequestBody{
    testName: string;
    workflowId?: string;
    description: string;
    actions:testAction[]|[];
}

export interface executeTestCaseResponse{
    success: boolean;
    message: string;
}

export interface StepParameter {
  name: string;
  value: string;
}

export interface StepItemType {
  id: string;
  position: number;
  action: string;
  parameters: ActionParameters[];
}

export interface UpdatedTestCaseData {
    testName: string;
    workflowId?: string;
    actions: testAction[];
}

export interface ExecutedTestCases{
    testId: string;
    testCaseName: string;
    lastExecutionStatus: string;
    lastExecutionDate: string;
}

export interface GetAllTestCasesResponse {
    id: string;
    context: string;
    actionName: string;
    description: string;
    steps: actionSteps[];
    totalSteps: number;
    isActive: boolean;
    createdAt: Date;
    createdBy: string;
    modifiedBy: string;
    modifiedAt: Date;
    parameters: ActionParameters[];
}

export interface OutputVariables {
    actionId: string;
    actionName: string;
    value: string;
    variableName: string;
}

export interface TestCaseSummary{
    team: string;
    squad: string;
    totalTestCases: number;
    inProgressTestCases: number;
    passedTestCases: number;
    failedTestCases: number;
}