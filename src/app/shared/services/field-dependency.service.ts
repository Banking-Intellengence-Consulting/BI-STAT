import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ALL_DEPENDENCY_RULES } from '../rules';

export interface FieldDependencyRule {
    id: string; // Unique rule ID (e.g., "C14")
    messageType: string; // e.g., "MT103"
    description: string; // Description of the rule
    controllingField: string; // Field that controls others (e.g., "F71A")
    conditions: Array<{
        value: string | RegExp; // Value of controlling field
        affectedFields: Array<{
            field: string; // Affected field name (e.g., "F71F")
            action: 'show' | 'hide' | 'require' | 'optional'; // Action to take
        }>;
    }>;
}

@Injectable({
    providedIn: 'root',
})
export class FieldDependencyService {
    private readonly rules: FieldDependencyRule[] = [];
    private readonly activeRules = new BehaviorSubject<{
        [field: string]: boolean;
    }>({});

    // Observable for field visibility state
    public fieldVisibility$ = this.activeRules.asObservable();

    constructor() {
        this.initializeRules();
    }

    // Register all dependency rules here
    private initializeRules(): void {
        // --- Existing Rules ---
        this.rules.push(...ALL_DEPENDENCY_RULES);
    }

    // Get all rules for a specific message type
    public getRulesForMessageType(messageType: string): FieldDependencyRule[] {
        return this.rules.filter((rule) => rule.messageType === messageType);
    }
    private getNestedValue(obj: any, path: string): any {
        if (!obj) return undefined;

        const parts = path.split('.');
        let current = obj;

        for (const part of parts) {
            if (current === undefined || current === null) {
                return undefined;
            }
            current = current[part];
        }

        return current;
    }

    // Update processFormValues to handle nested fields
    public processFormValues(messageType: string, formValues: any): void {
        const rules = this.getRulesForMessageType(messageType);
        const visibilityState: { [field: string]: boolean } = {};
        const requiredState: { [field: string]: boolean } = {};

        // Process each rule
        rules.forEach((rule) => {
            // Handle potentially nested controlling fields
            let controlValue;
            if (rule.controllingField.includes('.')) {
                controlValue = this.getNestedValue(
                    formValues,
                    rule.controllingField
                );
            } else {
                controlValue = formValues[rule.controllingField];
            }

            if (controlValue || controlValue === '') {
                const matchedCondition = rule.conditions.find((condition) =>
                    typeof condition.value === 'string'
                        ? condition.value === controlValue
                        : (condition.value as RegExp).test(
                              controlValue as string
                          )
                );

                if (matchedCondition) {
                    // Apply actions from the matched condition
                    matchedCondition.affectedFields.forEach((affected) => {
                        switch (affected.action) {
                            case 'show':
                                visibilityState[affected.field] = true;
                                break;
                            case 'hide':
                                visibilityState[affected.field] = false;
                                break;
                            case 'require':
                                visibilityState[affected.field] = true;
                                requiredState[affected.field] = true;
                                break;
                            case 'optional':
                                visibilityState[affected.field] = true;
                                requiredState[affected.field] = false;
                                break;
                        }
                    });
                }
            }
        });
        this.activeRules.next(visibilityState);
    }

    // Check if a specific field should be visible
    public shouldShowField(
        field: string,
        formValues: any,
        messageType: string
    ): boolean {
        // Process rules first to ensure up-to-date visibility state
        this.processFormValues(messageType, formValues);
        const visibilityState = this.activeRules.value;

        // If the field isn't mentioned in any rule, default to visible
        return visibilityState[field] !== false;
    }

    // Check if a specific field should be required
    public isFieldRequired(
        field: string,
        formValues: any,
        messageType: string
    ): boolean {
        const rules = this.getRulesForMessageType(messageType);

        for (const rule of rules) {
            const controlValue = formValues[rule.controllingField];
            if (!controlValue) continue;

            const matchedCondition = rule.conditions.find((condition) =>
                typeof condition.value === 'string'
                    ? condition.value === controlValue
                    : (condition.value as RegExp).test(controlValue as string)
            );

            if (matchedCondition) {
                const affectedField = matchedCondition.affectedFields.find(
                    (af) => af.field === field
                );
                if (affectedField && affectedField.action === 'require') {
                    return true;
                }
            }
        }

        return false;
    }

    // Add a method to apply initial rules when the form is first created
    public applyInitialRules(messageType: string): void {
        const initialValues = {}; // Empty form values
        this.processFormValues(messageType, initialValues);
    }
}
