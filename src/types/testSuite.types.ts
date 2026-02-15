export interface TestCaseReference {
    testCaseId: string;
    order: number;
}

export interface Schedule {
    enabled: boolean;
    cron?: string;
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
