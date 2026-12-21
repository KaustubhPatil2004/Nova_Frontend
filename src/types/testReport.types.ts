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
    /** The failed action's _id. Matched against action._id to flag it in the report. */
    failedAction:string;
    failedStepNo: number;
    /** One line: which step, in which action, on which locator or API, and why. */
    errorMessage:string;
    /** The cause on its own, Playwright's call log and colour codes stripped. Absent on
     *  records written before the executor logging change, so always fall back to errorMessage. */
    errorReason?: string;
    failedActionId?: string;
    failedActionName?: string;
    failedStepAction?: string;
    failedStepActionId?: string;
    failedLocator?: string;
    failedLocatorContext?: string;
    failedApi?: string;
    screenshotBase64?:string;
}

export interface ExecutionTrendDay {
    day: string;
    passed: number;
    failed: number;
}