export interface TestExecutionHistory {
    id: string;
    status: string;
    executionStartedAt: string;
    executionCompletedAt: string;
    executedBy?: string;
    browser?: string;
    trigger?: 'MANUAL' | 'SCHEDULED' | 'CI/CD';
}