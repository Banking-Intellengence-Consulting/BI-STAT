import { FieldDependencyRule } from '../services/field-dependency.service';

// Import rules from individual message type files
import { MT103_RULES } from './mt103-rules';
// import { MT202_RULES } from './mt202-rules';
// Import other message type rules as you add them

// Export individual rule sets for direct access
export { MT103_RULES } from './mt103-rules';
// export { MT202_RULES } from './mt202-rules';
// Export other rule sets as you add them

/**
 * Combined rule set containing all message type rules
 * This makes it easy to load all rules at once in the dependency service
 */
export const ALL_DEPENDENCY_RULES: FieldDependencyRule[] = [
    ...MT103_RULES,
    //   ...MT202_RULES,
    // Add other message type rules as they're created
];

/**
 * Get rules for a specific message type
 * @param messageType The message type (e.g., 'MT103', 'MT202')
 * @returns Array of rules for that message type
 */
export function getRulesForMessageType(
    messageType: string
): FieldDependencyRule[] {
    return ALL_DEPENDENCY_RULES.filter(
        (rule) => rule.messageType === messageType
    );
}

/**
 * Get all rule IDs for a message type
 * @param messageType The message type to get rule IDs for
 * @returns Array of rule IDs
 */
export function getRuleIdsForMessageType(messageType: string): string[] {
    return getRulesForMessageType(messageType).map((rule) => rule.id);
}
