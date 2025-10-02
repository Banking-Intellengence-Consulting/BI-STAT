import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom SWIFT format validator for MT message fields.
 * @param format SWIFT field format string (e.g., "16x", "3!a", "6!n3!a15d", "4!a2!a2!c[3!c]")
 * @returns Validator function for Angular FormControl
 */
export function formatValidator(format: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null; // Allow empty values, use 'required' validator separately

    if (!format) return null; // If format is empty, no validation is needed

    const regex = swiftFormatToRegex(format);
    const isValid = regex.test(value);

    return isValid
      ? null
      : {
          format: {
            value,
            expectedFormat: format,
            message: getFormatErrorMessage(format),
          },
        };
  };
}

/**
 * Converts SWIFT MT format string to a regular expression.
 * @param format SWIFT field format (e.g., "6!n3!a15d", "4*35x", "YYMMDD")
 * @returns RegExp object to validate field input
 */
export function swiftFormatToRegex(format: string): RegExp {
  if (format === '4*35x') {
    return /^(.{1,35})(\n.{1,35}){0,3}$/; // Up to 4 lines, each max 35 characters
  }
  if (format === '4!a2!a2!c[3!c]') {
    return /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/; // BIC format
  }
  if (format === '5n/5n') {
    return /^\d{1,5}\/\d{1,5}$/; // Two numbers separated by /
  }
  if (format === '3!a15d') {
    return /^[A-Z]{3}\d{1,15}(\.\d{1,2})?$/; // Currency code + amount
  }
  if (format === '3!a') {
    return /^(SHA|BEN|OUR)$/; // Charge codes
  }
  if (format === '[/1!a][/34x]4!a2!a2!c[3!c]') {
    return /^\/?[A-Z]?\/?[A-Za-z0-9 .,()?'/+&-]{0,34}[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
  }
  if (format === 'YYMMDD') {
    return /^\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/; // YYMMDD format
  }

  // General format handling
  const formatRegex = /([0-9]+)!?([nacexdyz])/g;
  let pattern = '';
  let match;

  while ((match = formatRegex.exec(format)) !== null) {
    const length = parseInt(match[1], 10);
    const type = match[2];
    let charClass = '';

    switch (type) {
      case 'n':
        charClass = '\\d';
        break; // Digits (0-9)
      case 'a':
        charClass = '[A-Z]';
        break; // Uppercase letters
      case 'c':
        charClass = '[A-Z0-9]';
        break; // Alphanumeric
      case 'e':
        charClass = "[ A-Z0-9.,'()/+?-]";
        break; // SWIFT extended characters
      case 'x':
        charClass = "[A-Za-z0-9 .,\\-?()'/+&]";
        break; // SWIFT x-set
      case 'y':
        charClass = "[A-Za-z0-9.,'()/:+\\-]";
        break; // EDIFACT set
      case 'z':
        charClass = '.*';
        break; // Extended SWIFT set (any character)
      case 'd':
        charClass = '\\d{1,15}(\\.\\d{1,2})?';
        break; // Decimal
      default:
        charClass = '.*';
        break;
    }

    pattern += charClass + `{${length}}`;
  }

  return new RegExp(`^${pattern}$`);
}

/**
 * Generates a descriptive error message based on the SWIFT format.
 * @param format SWIFT field format (e.g., "6!n3!a15d", "4*35x", "YYMMDD")
 * @returns Descriptive error message
 */
export function getFormatErrorMessages(format: string): string {
  if (format === '4*35x') {
    return 'Up to 4 lines, each with a maximum of 35 characters.';
  }

  if (format === '4!a2!a2!c[3!c]') {
    return 'Valid BIC code: 4 letters (bank) + 2 letters (country) + 2 letters/numbers (location) + optional 3 letters/numbers (branch).';
  }

  if (format === '5n/5n') {
    return 'Two numbers separated by a slash, each up to 5 digits.';
  }

  if (format === '3!a15d') {
    return '3-letter currency code followed by an amount (up to 15 digits, with optional decimal).';
  }

  if (format === '3!a') {
    return 'Charge code must be one of: SHA, BEN, OUR.';
  }

  if (format === 'YYMMDD') {
    return 'Date in YYMMDD format: Year (2 digits), Month (01-12), Day (01-31).';
  }

  let message = 'Invalid format. Expected: ';
  const formatRegex = /([0-9]+)!?([nacexdyz])/g;
  let match;

  while ((match = formatRegex.exec(format)) !== null) {
    const length = parseInt(match[1], 10);
    const type = match[2];

    switch (type) {
      case 'n':
        message += `${length} digits`;
        break;
      case 'a':
        message += `${length} uppercase letters`;
        break;
      case 'c':
        message += `${length} alphanumeric characters`;
        break;
      case 'e':
        message += `${length} SWIFT extended characters`;
        break;
      case 'x':
        message += `${length} SWIFT x-set characters`;
        break;
      case 'y':
        message += `${length} EDIFACT set characters`;
        break;
      case 'z':
        message += `${length} any characters`;
        break;
      case 'd':
        message += `${length} decimal digits`;
        break;
      default:
        message += `${length} characters`;
        break;
    }

    if (format.includes('!')) {
      message += ' (mandatory)';
    } else {
      message += ' (optional)';
    }

    message += ', ';
  }

  return message.slice(0, -2); // Remove trailing comma and space
}

export function getFormatErrorMessage(format: string): string {
  if (format === '4*35x') {
    return 'Up to 4 lines, each with a maximum of 35 characters.';
  }

  if (format === '4!a2!a2!c[3!c]') {
    return 'Valid BIC code: 4 uppercase letters (bank) + 2 uppercase letters (country) + 2 alphanumeric characters (location) + optional 3 alphanumeric characters (branch).';
  }

  if (format === '5n/5n') {
    return 'Two numbers separated by a slash, each up to 5 digits.';
  }

  if (format === '3!a15d') {
    return '3-letter currency code followed by an amount (up to 15 digits, with optional decimal).';
  }

  if (format === '3!a') {
    return 'Charge code must be one of: SHA, BEN, OUR.';
  }

  if (format === 'YYMMDD') {
    return 'Date in YYMMDD format: Year (2 digits), Month (01-12), Day (01-31).';
  }

  // If additional formats need to be handled:
  if (format === '[/1!a][/34x]4!a2!a2!c[3!c]') {
    return 'Custom format: Optional prefix, followed by BIC code, and alphanumeric characters.';
  }

  if (format === 'XX/XX') {
    return 'Two numbers separated by a slash in the format XX/XX.';
  }

  // Add other custom error messages as needed
  return 'Invalid format. Please check the input.';
}

export function bicValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    const regex = /^[A-Za-z]{4}[A-Za-z]{2}[A-Za-z0-9]{2}([A-Za-z0-9]{3})?$/;
    return regex.test(value)
      ? null
      : { bic: { message: 'Invalid BIC format' } };
  };
}
