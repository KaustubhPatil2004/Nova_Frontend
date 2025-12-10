// Create new file: src/config/statementConfig.tsx

import { StatementType } from "@/types/testAction.types";

export interface StatementConfig {
    type: StatementType;
    displayName: string;
    description: string;
    color: string;
    requiresCondition: boolean;
    requiresLoopConfig: boolean;
    canHaveElse: boolean;
    canHaveElseIf: boolean;
    template: string;
}

export const STATEMENT_CONFIGS: Record<StatementType, StatementConfig> = {
    IF: {
        type: "IF",
        displayName: "If",
        description: "Execute steps if condition is true",
        color: "#FF9800",
        requiresCondition: true,
        requiresLoopConfig: false,
        canHaveElse: true,
        canHaveElseIf: true,
        template: "if {condition}"
    },
    ELSE_IF: {
        type: "ELSE_IF",
        displayName: "Else If",
        description: "Alternative condition",
        color: "#FF9800",
        requiresCondition: true,
        requiresLoopConfig: false,
        canHaveElse: false,
        canHaveElseIf: false,
        template: "else if {condition}"
    },
    ELSE: {
        type: "ELSE",
        displayName: "Else",
        description: "Execute if no conditions match",
        color: "#FF9800",
        requiresCondition: false,
        requiresLoopConfig: false,
        canHaveElse: false,
        canHaveElseIf: false,
        template: "else"
    },
    FOR_LOOP: {
        type: "FOR_LOOP",
        displayName: "For Loop",
        description: "Repeat steps a specific number of times",
        color: "#2196F3",
        requiresCondition: false,
        requiresLoopConfig: true,
        canHaveElse: false,
        canHaveElseIf: false,
        template: "for {iterator} from {start} to {end}"
    },
    WHILE_LOOP: {
        type: "WHILE_LOOP",
        displayName: "While Loop",
        description: "Repeat steps while condition is true",
        color: "#2196F3",
        requiresCondition: true,
        requiresLoopConfig: true,
        canHaveElse: false,
        canHaveElseIf: false,
        template: "while {condition}"
    },
    FOR_EACH: {
        type: "FOR_EACH",
        displayName: "For Each",
        description: "Iterate over collection items",
        color: "#2196F3",
        requiresCondition: false,
        requiresLoopConfig: true,
        canHaveElse: false,
        canHaveElseIf: false,
        template: "for each {item} in {collection}"
    }
    // TRY_CATCH: {
    //     type: "TRY_CATCH",
    //     displayName: "Try-Catch",
    //     description: "Handle errors gracefully",
    //     color: "#F44336",
    //     requiresCondition: false,
    //     requiresLoopConfig: false,
    //     canHaveElse: false,
    //     canHaveElseIf: false,
    //     template: "try"
    // },
    // SWITCH: {
    //     type: "SWITCH",
    //     displayName: "Switch",
    //     description: "Multiple conditional branches",
    //     color: "#9C27B0",
    //     requiresCondition: false,
    //     requiresLoopConfig: false,
    //     canHaveElse: false,
    //     canHaveElseIf: false,
    //     template: "switch {variable}"
    // }
};