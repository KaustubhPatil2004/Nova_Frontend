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

export interface ExecutionTrendDay {
    day: string;
    passed: number;
    failed: number;
}