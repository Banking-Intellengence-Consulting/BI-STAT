// MT103 Network Validation Rules (bodyForm structure)

export interface NetworkValidationIssue {
    type: 'error' | 'warning';
    field: string;
    message: string;
    rule: string; // e.g., "C1"
}

const COUNTRY_CODE_LIST = [
    'AD',
    'AT',
    'BE',
    'BG',
    'BV',
    'CH',
    'CY',
    'CZ',
    'DE',
    'DK',
    'ES',
    'EE',
    'FI',
    'FR',
    'GB',
    'GF',
    'GI',
    'GP',
    'GR',
    'HU',
    'IE',
    'IS',
    'IT',
    'LI',
    'LT',
    'LU',
    'LV',
    'MC',
    'MQ',
    'MT',
    'NL',
    'NO',
    'PL',
    'PM',
    'PT',
    'RE',
    'RO',
    'SE',
    'SI',
    'SJ',
    'SK',
    'SM',
    'TF',
    'VA',
];

// Adjust this based on how "empty" is defined for different field types
function isFieldPresent(fieldValue: any): boolean {
    if (fieldValue === null || fieldValue === undefined) {
        return false;
    }
    if (typeof fieldValue === 'string') {
        return fieldValue.trim() !== '';
    }
    if (typeof fieldValue === 'object') {
        // Check for common structures like Currency/Amount
        if (
            fieldValue.hasOwnProperty('Currency') ||
            fieldValue.hasOwnProperty('Amount')
        ) {
            return !!fieldValue.Currency || !!fieldValue.Amount;
        }
        // Check for common structures like Account or Identifier Code in _elements
        if (
            fieldValue.hasOwnProperty('Account') ||
            fieldValue.hasOwnProperty('Identifier Code') ||
            fieldValue.hasOwnProperty('Party Identifier')
        ) {
            return (
                !!fieldValue.Account ||
                !!fieldValue['Identifier Code'] ||
                !!fieldValue['Party Identifier']
            );
        }
        // Check for Instruction Code
        if (fieldValue.hasOwnProperty('Instruction Code')) {
            return !!fieldValue['Instruction Code'];
        }
        // Generic check if any property has a value
        return Object.values(fieldValue).some((val) => isFieldPresent(val));
    }
    // Consider other types like numbers if applicable
    return true; // Assume non-empty if not string/object/null/undefined
}

// Helper function specific to Currency/Amount pairs
function hasCurrencyAndAmount(field: any): boolean {
    return !!field?.Currency && !!field?.Amount;
}

export function validateMT103NetworkRules(
    bodyForm: any,
    header: any
): NetworkValidationIssue[] {
    const issues: NetworkValidationIssue[] = [];

    const currency33B = bodyForm['F33B']?.Currency;
    const currency32A = bodyForm['F32A']?.Currency;
    const isF33BPresent = hasCurrencyAndAmount(bodyForm['F33B']); // Check for actual values
    const isF36Present = isFieldPresent(bodyForm['F36']); // Check if F36 has content

    // --- C1: 33B present and currency differs from 32A, 36 must be present ---
    if (
        isF33BPresent &&
        currency33B &&
        currency32A &&
        currency33B !== currency32A
    ) {
        if (!isF36Present) {
            // Check if F36 has content
            issues.push({
                type: 'error',
                field: '36',
                message:
                    'Field 36 is mandatory when 33B is present and its currency differs from 32A.',
                rule: 'C1',
            });
        }
    } else if (isF33BPresent && currency33B === currency32A && isF36Present) {
        // Check if F36 has content
        issues.push({
            type: 'error',
            field: '36',
            message:
                'Field 36 is not allowed when 33B currency equals 32A currency.',
            rule: 'C1',
        });
    } else if (!isF33BPresent && isF36Present) {
        // Check if F36 has content
        issues.push({
            type: 'error',
            field: '36',
            message: 'Field 36 is not allowed if 33B is not present.',
            rule: 'C1',
        });
    }

    // --- C2: Country code logic for 33B mandatory/optional ---
    if (isFieldPresent(header?.sender) && isFieldPresent(header?.receiver)) {
        // Check if headers have content
        const senderCountry = extractCountryCodeFromBIC(header.sender);
        const receiverCountry = extractCountryCodeFromBIC(header.receiver);
        const senderInList = COUNTRY_CODE_LIST.includes(senderCountry);
        const receiverInList = COUNTRY_CODE_LIST.includes(receiverCountry);

        if (senderInList && receiverInList && !isF33BPresent) {
            // Use the check for actual values
            issues.push({
                type: 'error',
                field: '33B',
                message:
                    'Field 33B is mandatory when both sender and receiver BIC country codes are in the specified list.',
                rule: 'C2',
            });
        }
    }

    // --- C3: 23B SPRI => 23E only SDVA, TELB, PHOB, INTC; SSTD/SPAY => 23E not allowed ---
    const f23bValue = bodyForm['F23B'];
    const instrCode = bodyForm['F23E']?.['Instruction Code'];
    const isInstrCodePresent = isFieldPresent(instrCode); // Check if instruction code has content

    if (isFieldPresent(f23bValue)) {
        // Check if F23B has content
        if (
            f23bValue === 'SPRI' &&
            isInstrCodePresent && // Check if instruction code has content
            !['SDVA', 'TELB', 'PHOB', 'INTC'].includes(instrCode)
        ) {
            issues.push({
                type: 'error',
                field: '23E',
                message:
                    'If 23B is SPRI, 23E may only be SDVA, TELB, PHOB, or INTC.',
                rule: 'C3',
            });
        }
        if (
            (f23bValue === 'SSTD' || f23bValue === 'SPAY') &&
            isInstrCodePresent // Check if instruction code has content
        ) {
            issues.push({
                type: 'error',
                field: '23E',
                message: 'If 23B is SSTD or SPAY, 23E must not be used.',
                rule: 'C3',
            });
        }
    }

    // --- C4: 23B SPRI/SSTD/SPAY => 53a must not be used with option D ---
    if (
        isFieldPresent(f23bValue) && // Check if F23B has content
        ['SPRI', 'SSTD', 'SPAY'].includes(f23bValue) &&
        bodyForm['F53a'] === 'F53D' // Option check is fine
    ) {
        issues.push({
            type: 'error',
            field: '53A',
            message:
                'If 23B is SPRI, SSTD, or SPAY, 53a must not be used with option D.',
            rule: 'C4',
        });
    }

    // --- C5: 23B SPRI/SSTD/SPAY + 53a option B => 53B Party Identifier mandatory ---
    if (
        isFieldPresent(f23bValue) && // Check if F23B has content
        ['SPRI', 'SSTD', 'SPAY'].includes(f23bValue) &&
        bodyForm['F53a'] === 'F53B' && // Option check is fine
        !isFieldPresent(bodyForm['F53B_elements']?.['Party Identifier']) // Check if Party Identifier has content
    ) {
        issues.push({
            type: 'error',
            field: '53B',
            message:
                'If 23B is SPRI, SSTD, or SPAY and 53a is option B, Party Identifier must be present in 53B.',
            rule: 'C5',
        });
    }

    // --- C6: 23B SPRI/SSTD/SPAY => 54a may be used with option A only ---
    const f54aValue = bodyForm['F54a'];
    if (
        isFieldPresent(f23bValue) && // Check if F23B has content
        ['SPRI', 'SSTD', 'SPAY'].includes(f23bValue) &&
        isFieldPresent(f54aValue) && // Check if F54a has content
        f54aValue !== 'F54A'
    ) {
        issues.push({
            type: 'error',
            field: '54A',
            message:
                'If 23B is SPRI, SSTD, or SPAY, 54a may be used with option A only.',
            rule: 'C6',
        });
    }

    // --- C7: If 55a is present, 53a and 54a must also be present ---
    const isF55aPresent = isFieldPresent(bodyForm['F55a']);
    const isF53aPresent = isFieldPresent(bodyForm['F53a']);
    const isF54aPresent = isFieldPresent(bodyForm['F54a']);
    if (isF55aPresent && (!isF53aPresent || !isF54aPresent)) {
        // Check if fields have content
        issues.push({
            type: 'error',
            field: '53A/54A',
            message:
                'If 55a is present, both 53a and 54a must also be present.',
            rule: 'C7',
        });
    }

    // --- C8: 23B SPRI/SSTD/SPAY => 55a may be used with option A only ---
    const f55aValue = bodyForm['F55a'];
    if (
        isFieldPresent(f23bValue) && // Check if F23B has content
        ['SPRI', 'SSTD', 'SPAY'].includes(f23bValue) &&
        isFieldPresent(f55aValue) && // Check if F55a has content
        f55aValue !== 'F55A'
    ) {
        issues.push({
            type: 'error',
            field: '55A',
            message:
                'If 23B is SPRI, SSTD, or SPAY, 55a may be used with option A only.',
            rule: 'C8',
        });
    }

    // --- C9: If 56a is present, 57a must also be present ---
    const isF56aPresent = isFieldPresent(bodyForm['F56a']);
    const isF57aPresent = isFieldPresent(bodyForm['F57a']);
    if (isF56aPresent && !isF57aPresent) {
        // Check if fields have content
        issues.push({
            type: 'error',
            field: '57A',
            message: 'If 56a is present, 57a must also be present.',
            rule: 'C9',
        });
    }

    // --- C10: 23B SPRI => 56a not allowed; SSTD/SPAY => 56a allowed with A or C only ---
    const f56aValue = bodyForm['F56a'];
    if (f23bValue === 'SPRI' && isFieldPresent(f56aValue)) {
        // Check if F56a has content
        issues.push({
            type: 'error',
            field: '56A',
            message: 'If 23B is SPRI, 56a must not be present.',
            rule: 'C10',
        });
    }
    if (
        (f23bValue === 'SSTD' || f23bValue === 'SPAY') &&
        isFieldPresent(f56aValue) && // Check if F56a has content
        !['F56A', 'F56C'].includes(f56aValue)
    ) {
        issues.push({
            type: 'error',
            field: '56A',
            message:
                'If 23B is SSTD or SPAY, 56a may be used with option A or C only.',
            rule: 'C10',
        });
    }
    // Note: C10 also requires checking clearing code for F56C, which needs specific logic for F56C_elements

    // --- C11: 23B SPRI/SSTD/SPAY => 57a may be used with A, C, or D (D: Party Identifier mandatory) ---
    if (
        isFieldPresent(f23bValue) && // Check if F23B has content
        ['SPRI', 'SSTD', 'SPAY'].includes(f23bValue) &&
        bodyForm['F57a'] === 'F57D' && // Option check is fine
        !isFieldPresent(bodyForm['F57D_elements']?.['Party Identifier']) // Check if Party Identifier has content
    ) {
        issues.push({
            type: 'error',
            field: '57A',
            message:
                'If 23B is SPRI, SSTD, or SPAY and 57a is option D, Party Identifier is mandatory.',
            rule: 'C11',
        });
    }

    // --- C12: 23B SPRI/SSTD/SPAY => 59a Beneficiary Customer subfield 1 (Account) mandatory ---
    if (
        isFieldPresent(f23bValue) && // Check if F23B has content
        ['SPRI', 'SSTD', 'SPAY'].includes(f23bValue) &&
        !isFieldPresent(bodyForm['F59A_elements']?.Account) // Check if Account has content
    ) {
        issues.push({
            type: 'error',
            field: '59A',
            message:
                'If 23B is SPRI, SSTD, or SPAY, Beneficiary Customer Account (59a subfield 1) is mandatory.',
            rule: 'C12',
        });
    }

    // --- C13: If any field 23E contains the code CHQB, subfield 1 (Account) in field 59a Beneficiary Customer is not allowed ---
    if (
        instrCode === 'CHQB' &&
        isFieldPresent(bodyForm['F59A_elements']?.Account) // Check if Account has content
    ) {
        issues.push({
            type: 'error',
            field: '59A',
            message:
                'If 23E contains CHQB, subfield 1 (Account) in 59a Beneficiary Customer is not allowed.',
            rule: 'C13',
        });
    }

    // --- C14: If 71A contains OUR, then 71F is not allowed and 71G is optional; if SHA, 71F optional, 71G not allowed; if BEN, 71F mandatory, 71G not allowed ---
    const f71aValue = bodyForm['F71A'];
    const isF71FPresent = hasCurrencyAndAmount(bodyForm['F71F']); // Check for actual values in F71F
    const isF71GPresent = hasCurrencyAndAmount(bodyForm['F71G']); // Check for actual values in F71G

    if (f71aValue === 'OUR' && isF71FPresent) {
        // Check if F71F has content
        issues.push({
            type: 'error',
            field: '71F',
            message: 'If 71A contains OUR, then 71F is not allowed.',
            rule: 'C14',
        });
    }
    if (f71aValue === 'SHA' && isF71GPresent) {
        // Check if F71G has content
        issues.push({
            type: 'error',
            field: '71G',
            message: 'If 71A contains SHA, then 71G is not allowed.',
            rule: 'C14',
        });
    }
    if (f71aValue === 'BEN') {
        if (!isF71FPresent) {
            // Check if F71F has content
            issues.push({
                type: 'error',
                field: '71F',
                message:
                    'If 71A contains BEN, at least one occurrence of 71F is mandatory.',
                rule: 'C14',
            });
        }
        if (isF71GPresent) {
            // Check if F71G has content
            issues.push({
                type: 'error',
                field: '71G',
                message: 'If 71A contains BEN, 71G is not allowed.',
                rule: 'C14',
            });
        }
    }

    // --- C15: If either 71F (at least one) or 71G is present, then 33B is mandatory, otherwise 33B is optional ---
    if ((isF71FPresent || isF71GPresent) && !isF33BPresent) {
        // Use the checks for actual values
        issues.push({
            type: 'error',
            field: '33B',
            message:
                'Field 33B is mandatory and must contain Currency and Amount when field 71F or 71G is present.',
            rule: 'C15',
        });
    }

    // --- C16: If 56a is not present, no field 23E subfield 1 may contain TELI or PHOI ---
    if (
        !isF56aPresent && // Check if F56a has content
        isInstrCodePresent && // Check if instruction code has content
        (instrCode === 'TELI' || instrCode === 'PHOI')
    ) {
        issues.push({
            type: 'error',
            field: '23E',
            message:
                'If 56a is not present, no field 23E subfield 1 may contain TELI or PHOI.',
            rule: 'C16',
        });
    }

    // --- C17: If 57a is not present, no field 23E subfield 1 may contain TELE or PHON ---
    if (
        !isF57aPresent && // Check if F57a has content
        isInstrCodePresent && // Check if instruction code has content
        (instrCode === 'TELE' || instrCode === 'PHON')
    ) {
        issues.push({
            type: 'error',
            field: '23E',
            message:
                'If 57a is not present, no field 23E subfield 1 may contain TELE or PHON.',
            rule: 'C17',
        });
    }

    // --- C18: The currency code in fields 71G and 32A must be the same ---
    const currency71G = bodyForm['F71G']?.Currency;
    // currency32A already defined for C1
    if (
        isF71GPresent && // Check if F71G has content
        isFieldPresent(currency32A) && // Check if F32A currency has content
        currency71G !== currency32A
    ) {
        issues.push({
            type: 'error',
            field: '71G',
            message:
                'The currency code in fields 71G and 32A must be the same.',
            rule: 'C18',
        });
    }

    return issues;
}

// Helper to extract country code from BIC (positions 5-6)
// Consider moving this and other helpers to a separate file
function extractCountryCodeFromBIC(bic: string): string {
    if (!bic || bic.length < 6) return '';
    return bic.substring(4, 6).toUpperCase();
}
