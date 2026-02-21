export interface TestCaseReference {
    testCaseId: string;
    order: number;
}

export interface Schedule {
    enabled: boolean;
    cronExpression?: string;
    timezone?: string;
}

export interface TestSuiteData {
    _id: string;
    suiteId: string;
    name: string;
    description: string;
    testCases: TestCaseReference[];
    executionOrder: 'SEQUENTIAL' | 'PARALLEL';
    schedule: Schedule;
    status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
    team: string;
    squad: string;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    lastRunAt?: string;
    lastRunStatus?: 'SUCCESS' | 'FAILED' | 'IN_PROGRESS' | 'PARTIAL' | 'NOT_RUN';
    recipients?: string[];
}

export interface CreateTestSuiteRequest {
    name: string;
    description?: string;
    testCases?: TestCaseReference[];
    executionOrder?: 'SEQUENTIAL' | 'PARALLEL';
}

export interface CreateTestSuiteResponse {
    success: boolean;
    data: TestSuiteData;
    message?: string;
}

export interface GetAllTestSuitesResponse {
    success: boolean;
    data: TestSuiteData[];
}

export interface TestCaseResult {
    testCaseId: string;
    testName: string;
    order: number;
    status: "PASSED" | "FAILED" | "IN_PROGRESS" | "PARTIAL" | "NOT_RUN";
    executionId: string;
}

export interface SuiteExecutionHistoryType {
    _id: string;
    runId: string;
    suiteId: string;
    suiteName: string;
    buildId: string;
    status: "PASSED" | "FAILED" | "IN_PROGRESS" | "PARTIAL" | "NOT_RUN";
    trigger: "MANUAL" | "SCHEDULED" | "API";
    triggeredBy: string;
    testCaseResults: TestCaseResult[];
    totalTestCases: number;
    passedCount: number;
    failedCount: number;
    team: string;
    squad: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
    completedAt: string;
}
