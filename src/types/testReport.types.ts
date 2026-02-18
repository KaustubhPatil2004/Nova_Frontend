export interface TestExecutionHistory {
    id: string;
    testName:string;
    status: string;
    executionStartedAt: string;
    executionCompletedAt: string;
    executedBy?: string;
    browser?: string;
    trigger?: 'MANUAL' | 'SCHEDULED' | 'CI/CD';
    executionId: string;
}

export interface ErrorDetails{
    failedAction:string;
    failedStepNo: number;
    errorMessage:string;
    screenshotBase64?:string;
}