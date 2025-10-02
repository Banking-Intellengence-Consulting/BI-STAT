import { FieldDependencyRule } from "../services/field-dependency.service";

export const MT103_RULES: FieldDependencyRule[] = [
    {
        id: 'C14',
        messageType: 'MT103',
        description:
            'If 71A contains OUR, then 71F is not allowed and 71G is optional; if SHA, 71F optional, 71G not allowed; if BEN, 71F mandatory, 71G not allowed',
        controllingField: 'F71A',
        conditions: [
            {
                value: '',
                affectedFields: [
                    { field: 'F71F', action: 'hide' },
                    { field: 'F71G', action: 'hide' },
                ],
            },
            {
                value: 'OUR',
                affectedFields: [
                    { field: 'F71F', action: 'hide' },
                    { field: 'F71G', action: 'optional' },
                ],
            },
            {
                value: 'SHA',
                affectedFields: [
                    { field: 'F71F', action: 'optional' },
                    { field: 'F71G', action: 'hide' },
                ],
            },
            {
                value: 'BEN',
                affectedFields: [
                    { field: 'F71F', action: 'require' },
                    { field: 'F71G', action: 'hide' },
                ],
            },
        ],
    },

    // --- NEW RULES EXTRACTED FROM MT103-NETWORK-VALIDATION ---

    // Rule C1: 33B present and currency differs from 32A, 36 must be present
    {
        id: 'C1',
        messageType: 'MT103',
        description:
            '33B present and currency differs from 32A, 36 must be present',
        controllingField: 'F33B',
        conditions: [
            {
                value: /.+/,
                affectedFields: [{ field: 'F36', action: 'show' }],
            },
        ],
    },

    // Rule C3: 23B SPRI => 23E only SDVA, TELB, PHOB, INTC; SSTD/SPAY => 23E not allowed
    {
        id: 'C3',
        messageType: 'MT103',
        description:
            '23B SPRI => 23E only SDVA, TELB, PHOB, INTC; SSTD/SPAY => 23E not allowed',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [{ field: 'F23E', action: 'show' }],
            },
            {
                value: 'SSTD',
                affectedFields: [{ field: 'F23E', action: 'hide' }],
            },
            {
                value: 'SPAY',
                affectedFields: [{ field: 'F23E', action: 'hide' }],
            },
        ],
    },

    // Rule C4: 23B SPRI/SSTD/SPAY => 53a must not be used with option D
    {
        id: 'C4',
        messageType: 'MT103',
        description: '23B SPRI/SSTD/SPAY => 53a must not be used with option D',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [{ field: 'F53D', action: 'hide' }],
            },
            {
                value: 'SSTD',
                affectedFields: [{ field: 'F53D', action: 'hide' }],
            },
            {
                value: 'SPAY',
                affectedFields: [{ field: 'F53D', action: 'hide' }],
            },
        ],
    },

    // Rule C5: 23B SPRI/SSTD/SPAY + 53a option B => Party Identifier mandatory
    {
        id: 'C5',
        messageType: 'MT103',
        description:
            '23B SPRI/SSTD/SPAY + 53a option B => 53B Party Identifier mandatory',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [
                    {
                        field: 'F53B_elements.Party Identifier',
                        action: 'require',
                    },
                ],
            },
            {
                value: 'SSTD',
                affectedFields: [
                    {
                        field: 'F53B_elements.Party Identifier',
                        action: 'require',
                    },
                ],
            },
            {
                value: 'SPAY',
                affectedFields: [
                    {
                        field: 'F53B_elements.Party Identifier',
                        action: 'require',
                    },
                ],
            },
        ],
    },

    // Rule C6: 23B SPRI/SSTD/SPAY => 54a may be used with option A only
    {
        id: 'C6',
        messageType: 'MT103',
        description: '23B SPRI/SSTD/SPAY => 54a may be used with option A only',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [
                    { field: 'F54B', action: 'hide' },
                    { field: 'F54C', action: 'hide' },
                    { field: 'F54D', action: 'hide' },
                ],
            },
            {
                value: 'SSTD',
                affectedFields: [
                    { field: 'F54B', action: 'hide' },
                    { field: 'F54C', action: 'hide' },
                    { field: 'F54D', action: 'hide' },
                ],
            },
            {
                value: 'SPAY',
                affectedFields: [
                    { field: 'F54B', action: 'hide' },
                    { field: 'F54C', action: 'hide' },
                    { field: 'F54D', action: 'hide' },
                ],
            },
        ],
    },

    // Rule C7: If 55a is present, 53a and 54a must also be present
    {
        id: 'C7',
        messageType: 'MT103',
        description: 'If 55a is present, 53a and 54a must also be present',
        controllingField: 'F55a',
        conditions: [
            {
                value: /.+/,
                affectedFields: [
                    { field: 'F53a', action: 'require' },
                    { field: 'F54a', action: 'require' },
                ],
            },
        ],
    },

    // Rule C8: 23B SPRI/SSTD/SPAY => 55a may be used with option A only
    {
        id: 'C8',
        messageType: 'MT103',
        description: '23B SPRI/SSTD/SPAY => 55a may be used with option A only',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [
                    { field: 'F55B', action: 'hide' },
                    { field: 'F55C', action: 'hide' },
                    { field: 'F55D', action: 'hide' },
                ],
            },
            {
                value: 'SSTD',
                affectedFields: [
                    { field: 'F55B', action: 'hide' },
                    { field: 'F55C', action: 'hide' },
                    { field: 'F55D', action: 'hide' },
                ],
            },
            {
                value: 'SPAY',
                affectedFields: [
                    { field: 'F55B', action: 'hide' },
                    { field: 'F55C', action: 'hide' },
                    { field: 'F55D', action: 'hide' },
                ],
            },
        ],
    },

    // Rule C9: If 56a is present, 57a must also be present
    {
        id: 'C9',
        messageType: 'MT103',
        description: 'If 56a is present, 57a must also be present',
        controllingField: 'F56a',
        conditions: [
            {
                value: /.+/,
                affectedFields: [{ field: 'F57a', action: 'require' }],
            },
        ],
    },

    // Rule C10: 23B SPRI => 56a not allowed; SSTD/SPAY => 56a allowed with A or C only
    {
        id: 'C10',
        messageType: 'MT103',
        description:
            '23B SPRI => 56a not allowed; SSTD/SPAY => 56a allowed with A or C only',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [{ field: 'F56a', action: 'hide' }],
            },
            {
                value: 'SSTD',
                affectedFields: [
                    { field: 'F56A', action: 'show' },
                    { field: 'F56C', action: 'show' },
                    { field: 'F56B', action: 'hide' },
                    { field: 'F56D', action: 'hide' },
                ],
            },
            {
                value: 'SPAY',
                affectedFields: [
                    { field: 'F56A', action: 'show' },
                    { field: 'F56C', action: 'show' },
                    { field: 'F56B', action: 'hide' },
                    { field: 'F56D', action: 'hide' },
                ],
            },
        ],
    },

    // Rule C11: 23B SPRI/SSTD/SPAY => 57a may be used with A, C, or D (D: Party Identifier mandatory)
    {
        id: 'C11',
        messageType: 'MT103',
        description:
            '23B SPRI/SSTD/SPAY => 57a may be used with A, C, or D (D: Party Identifier mandatory)',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [
                    { field: 'F57A', action: 'show' },
                    { field: 'F57C', action: 'show' },
                    { field: 'F57D', action: 'show' },
                    { field: 'F57B', action: 'hide' },
                    {
                        field: 'F57D_elements.Party Identifier',
                        action: 'require',
                    },
                ],
            },
            {
                value: 'SSTD',
                affectedFields: [
                    { field: 'F57A', action: 'show' },
                    { field: 'F57C', action: 'show' },
                    { field: 'F57D', action: 'show' },
                    { field: 'F57B', action: 'hide' },
                    {
                        field: 'F57D_elements.Party Identifier',
                        action: 'require',
                    },
                ],
            },
            {
                value: 'SPAY',
                affectedFields: [
                    { field: 'F57A', action: 'show' },
                    { field: 'F57C', action: 'show' },
                    { field: 'F57D', action: 'show' },
                    { field: 'F57B', action: 'hide' },
                    {
                        field: 'F57D_elements.Party Identifier',
                        action: 'require',
                    },
                ],
            },
        ],
    },

    // Rule C12: 23B SPRI/SSTD/SPAY => 59a Beneficiary Customer subfield 1 (Account) mandatory
    {
        id: 'C12',
        messageType: 'MT103',
        description:
            '23B SPRI/SSTD/SPAY => 59a Beneficiary Customer subfield 1 (Account) mandatory',
        controllingField: 'F23B',
        conditions: [
            {
                value: 'SPRI',
                affectedFields: [
                    {
                        field: 'F59A_elements.Account',
                        action: 'require',
                    },
                ],
            },
            {
                value: 'SSTD',
                affectedFields: [
                    {
                        field: 'F59A_elements.Account',
                        action: 'require',
                    },
                ],
            },
            {
                value: 'SPAY',
                affectedFields: [
                    {
                        field: 'F59A_elements.Account',
                        action: 'require',
                    },
                ],
            },
        ],
    },

    // Rule C13: If any field 23E contains the code CHQB, subfield 1 (Account) in field 59a Beneficiary Customer is not allowed
    {
        id: 'C13',
        messageType: 'MT103',
        description:
            'If any field 23E contains CHQB, subfield 1 (Account) in field 59a Beneficiary Customer is not allowed',
        controllingField: 'F23E.Instruction Code',
        conditions: [
            {
                value: 'CHQB',
                affectedFields: [
                    { field: 'F59A_elements.Account', action: 'hide' },
                ],
            },
        ],
    },

    // Rule C15: If 71F or 71G is present, 33B is mandatory
    {
        id: 'C15',
        messageType: 'MT103',
        description: 'If either 71F or 71G is present, 33B is mandatory',
        controllingField: 'F71F',
        conditions: [
            {
                value: /.+/,
                affectedFields: [{ field: 'F33B', action: 'require' }],
            },
        ],
    },
    {
        id: 'C15b',
        messageType: 'MT103',
        description: 'If either 71F or 71G is present, 33B is mandatory',
        controllingField: 'F71G',
        conditions: [
            {
                value: /.+/,
                affectedFields: [{ field: 'F33B', action: 'require' }],
            },
        ],
    },

    // Rule C16: If 56a is not present, no field 23E may contain TELI or PHOI
    {
        id: 'C16',
        messageType: 'MT103',
        description: 'If 56a is not present, 23E must not contain TELI or PHOI',
        controllingField: 'F56a',
        conditions: [
            {
                value: '',
                affectedFields: [
                    // This would require special handling in the component to filter instruction codes
                    { field: 'F23E.TELI', action: 'hide' },
                    { field: 'F23E.PHOI', action: 'hide' },
                ],
            },
        ],
    },

    // Rule C17: If 57a is not present, 23E must not contain TELE or PHON
    {
        id: 'C17',
        messageType: 'MT103',
        description: 'If 57a is not present, 23E must not contain TELE or PHON',
        controllingField: 'F57a',
        conditions: [
            {
                value: '',
                affectedFields: [
                    // This would require special handling in the component to filter instruction codes
                    { field: 'F23E.TELE', action: 'hide' },
                    { field: 'F23E.PHON', action: 'hide' },
                ],
            },
        ],
    },
];
