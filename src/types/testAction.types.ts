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
    "action"?: string,
    "parameters"?: any[],
    "actionId"?: string,
    "modifiedAt"?: string,
    "timestamp"?: string,
    "stepType": "ACTION" | "STATEMENT",
    "statementType"?: StatementType,
    "condition"?: StatementCondition,
    "loopConfig"?: LoopConfig,
    "body"?: actionSteps[]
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
    "parameters": Parameter[] | [],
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

export interface locatorData {
    locatorName: string,
    locators: locator[],
    isFromIframe: boolean,
    iframeSource: string,
    iframeId: string | null,
    iframeSrc: string | null
};

export interface BrowserStepData {
    name: string,
    action: TestCommands | null,
    locators: string[],
    isSavedLocator: boolean
}

export interface Locators {
    "_id": string,
    "context": string,
    "locators": locatorData[]
}

export interface getLocatorsResponse {
    success: boolean,
    data: Locators,
    message: string
}

export interface ActionParameters {
    name: string,
    value?: string,
    type: string,
    required: boolean,
    description: string;
    paramType: "input" | "output" | "inputoutput" | "local";
    outputParameterActionId?: string;
}


export interface ActionSummary {
    _id: string,
    actionName: string,
    parameters: ActionParameters[] | [],
}

export interface getActionSummaryResponse {
    success: boolean,
    data: ActionSummary[],
    message: string
}


export type StepType = "ACTION" | "STATEMENT";

export type StatementType =
    | "IF"
    | "ELSE_IF"
    | "ELSE"
    | "FOR_LOOP"
    | "WHILE_LOOP"
    | "FOR_EACH";
// | "TRY_CATCH"
// | "SWITCH";

export interface StatementCondition {
    type: "SIMPLE" | "COMPOUND";
    operator?: "AND" | "OR";
    conditions: ConditionItem[];
}

export interface ConditionItem {
    conditionType: "EXPRESSION" | "ACTION";
    // For EXPRESSION type
    leftOperand?: string;
    leftOperandType?: "PARAMETER" | "CONSTANT";
    comparison?: "==" | "!=" | ">" | "<" | ">=" | "<=" | "contains" | "exists" | "not_exists";
    rightOperand?: string;
    rightOperandType?: "PARAMETER" | "CONSTANT";
    // For ACTION type
    action?: string;
    actionId?: string;
    parameters?: { name: string; value: string; type?: "PARAMETER" | "CONSTANT" }[];
    negate?: boolean; // For "is not visible", etc.
}

export interface LoopConfig {
    loopType: "FOR" | "WHILE" | "FOR_EACH";
    iterator?: string;
    start?: number;
    end?: number;
    step?: number;
    condition?: StatementCondition;
    collection?: string;
    collectionType?: "PARAMETER" | "CUSTOM_LIST";
    itemVariable?: string;
}
export interface StatementBlock {
    statementType: StatementType;
    condition?: StatementCondition;
    loopConfig?: LoopConfig;
    caseValue?: string;
    body: EditorStep[];
    elseIfBlocks?: StatementBlock[];
    elseBlock?: StatementBlock;
    catchBlock?: StatementBlock;
    expanded?: boolean;
}

export interface StepParameter {
    name: string;
    type: "CUSTOM" | "PARAMETER" | "DEFAULT" | "API";
    value: string;
}
export interface EditorStep {
    id: string;
    number: number;
    stepType: StepType;
    depth: number;

    // For ACTION type
    text?: string;
    completed?: boolean;
    action?: TestCommands | null;
    parameters?: StepParameter[];

    // For STATEMENT type
    statement?: StatementBlock;
}

export interface ComparisonOperator {
    label: string;
    value: string;
}

export interface ConditionAction {
    action: string;
    label: string;
    hasLocator: boolean;
    hasValue?: boolean;
}

export interface getPlaywrightConditionResponse {
    comparisonOperators: ComparisonOperator[];
    conditionActions: ConditionAction[];
}

export interface StepExecutionResult {
    stepOrder: number;
    success: boolean;
    error?: string;
}

export interface locator {
    type: string,
    locator: string
}

export interface LocatorFingerprint {
    text?: string;
    title?: string;
    href?: string;
    className?: string;
    position?: number;
    parentText?: string;
    id?: string;
    name?: string;
    placeholder?: string;
    type?: string;
    value?: string;
    role?: string;
    ariaLabel?: string;
    tagName?: string;
    dataTestId?: string;
}
export interface LocatorData {
    locatorName: string,
    locators: locator[],
    isFromIframe: boolean,
    iframeSource: string,
    iframeId: string | null,
    iframeSrc: string | null,
    iframeName?: string | null,
    fingerprint?: LocatorFingerprint
}

export interface CloneActionRequest {
  id: string;
  actionName: string;
  description?: string;
}

export interface locator {
    type: string,
    locator: string
}

export interface LocatorFingerprint {
    text?: string;
    title?: string;
    href?: string;
    className?: string;
    position?: number;
    parentText?: string;
    id?: string;
    name?: string;
    placeholder?: string;
    type?: string;
    value?: string;
    role?: string;
    ariaLabel?: string;
    tagName?: string;
    dataTestId?: string;
}
export interface LocatorData {
    locatorName: string,
    locators: locator[],
    isFromIframe: boolean,
    iframeSource: string,
    iframeId: string | null,
    iframeSrc: string | null,
    iframeName?: string | null,
    fingerprint?: {
        text?: string;
        title?: string;
        href?: string;
        className?: string;
        position?: number;
        parentText?: string;
        id?: string;
        name?: string;
        placeholder?: string;
        type?: string;
        value?: string;
        role?: string;
        ariaLabel?: string;
        tagName?: string;
        dataTestId?: string;
    }
}
