import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';  
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { v4 as uuidv4 } from 'uuid';
import { MatDialog } from '@angular/material/dialog';
import { BicSearchModalComponent } from '../../bic-search-modal/bic-search-modal.component';
import { FormBuilder } from '@angular/forms';
import { Validators } from '@angular/forms';
interface Currency {
  code: string;
  flag: string;
}

interface Element {
  name: string;
  value?: string;
  type?: {
    elements?: Element[];
    enumeration?: string[];
    base?: string;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
  };
  minOccurs?: number;
  maxOccurs?: number;
  userInput?: string;
  showChildren?: boolean;
}

@Component({
  selector: 'app-mx-body-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mx-body-form.component.html',
  styleUrls: ['./mx-body-form.component.css']
})
export class MxBodyFormComponent implements OnInit {
  elements: any[] = [];
  currencies: Currency[] = [];
  @Input() formValues: any = {}; 
  @Output() xmlGenerated = new EventEmitter<string>();
  @Input() identifier!: string;
  bics: { bic: string; name: string }[] = [];
  form: FormGroup;
  @Input() mode: 'create' | 'modify' | 'approve' = 'create';
  constructor(private route: ActivatedRoute, private http: HttpClient,private fb: FormBuilder,private dialog: MatDialog,) {
    this.form = this.fb.group({});
  }

  ngOnInit(): void {
    //console.log('Received formValues:', this.formValues);
    const identifier = this.route.snapshot.paramMap.get('identifier');
    if (identifier) {
      this.http.get(`/assets/ISO 20022 format json/${identifier}.json`)
        .subscribe((data: any) => {
          this.elements = data?.Document?.elements || []; 
          this.processElements(this.elements);
        });
      
    }
    
    this.http.get<Currency[]>('/assets/Common-Currency.json').subscribe(data => {
      this.currencies = data.map(item => ({
        code: item.code || '', 
        flag: item.flag || '' 
      }));
      
    });
    this.loadBics();
    if (this.mode === 'approve') {
      Object.keys(this.form.controls).forEach(key => {
        const control = this.form.get(key);
        if (control && control.value && control.value !== '') {
          control.disable();
        }
      });
      // For nested address group
      const addressGroup = this.form.get('address') as FormGroup;
      if (addressGroup) {
        Object.keys(addressGroup.controls).forEach(addrKey => {
          const addrControl = addressGroup.get(addrKey);
          if (addrControl && addrControl.value && addrControl.value !== '') {
            addrControl.disable();
          }
        });
      }
    }
  }

  initializeElement(element: any, parentPath: string = ''): void {
    if (element.minOccurs !== undefined) {
      element.minOccurs = Number(element.minOccurs);
    }
    if (element.maxOccurs !== undefined) {
      element.maxOccurs = Number(element.maxOccurs);
    }
  
    const fullPath = parentPath ? `${parentPath}.${element.name}` : element.name;
  
    // Set user input value
    element.userInput = this.getValueFromFormValues(fullPath);
  
    // Add form control
    this.form.addControl(fullPath, this.fb.control(element.userInput || '', Validators.required));
  
    // Check if children should be shown based on form values
    element.showChildren = this.hasValueOrChildrenWithValue(element, fullPath);
    this.formValues[`${fullPath}_showChildren`] = element.showChildren;
  
    // Recursively initialize children
    if (element.type?.elements) {
      element.type.elements.forEach(child => {
        this.initializeElement(child, fullPath);
      });
    }
  
    //console.log(`Initialized element: ${fullPath} - showChildren: ${element.showChildren}`);
  }
  private hasValueOrChildrenWithValue(element: Element, path: string): boolean {
    const currentValue = this.getValueFromFormValues(path);
    if (currentValue && currentValue.trim() !== '') return true;
  
    if (element.type?.elements) {
      for (const child of element.type.elements) {
        const childPath = `${path}.${child.name}`;
        if (this.hasValueOrChildrenWithValue(child, childPath)) return true;
      }
    }
  
    return false;
  }
  
  

    getValueFromFormValues(path: string): any {
      if (this.formValues[path] !== undefined) {
        return this.formValues[path];
      }
    
      // Try trimming leading segments until a match is found
      const parts = path.split('.');
      while (parts.length > 1) {
        parts.shift();
        const trimmedPath = parts.join('.');
        if (this.formValues[trimmedPath] !== undefined) {
          return this.formValues[trimmedPath];
        }
      }
    
      return ''; // default
    }
    
  
    processElements(elements: any[]): void {
      // Create a queue to store elements that need to be processed
      const queue: { element: any; parentPath: string }[] = elements.map(element => ({ element, parentPath: '' }));
  
      // Process elements in the queue
      while (queue.length > 0) {
        const { element, parentPath } = queue.shift()!;
        
        // Initialize the current element
        this.initializeElement(element, parentPath);
  
        // Add child elements to the queue if they exist
        if (element.type?.elements) {
          const elementPath = parentPath ? `${parentPath}.${element.name}` : element.name;
          element.type.elements.forEach((child: any) => {
            queue.push({ element: child, parentPath: elementPath });
          });
        }
      }
    }

 
    updateUserInput(element: Element, parentPath: string = ''): void {
      const fullPath = parentPath ? `${parentPath}.${element.name}` : element.name;
      this.formValues[fullPath] = element.userInput;
      this.formValues[`${fullPath}_showChildren`] = element.showChildren;
  
      // Update form control value
      const control = this.form.get(fullPath);
      if (control) {
        control.setValue(element.userInput, { emitEvent: false });
      }
    }
    

  

  toggle(element: Element) {
    element.showChildren = !element.showChildren;
    this.formValues[`${element.name}_showChildren`] = element.showChildren;

    if (element.type?.elements) {
      element.type.elements.forEach(child => {
        this.formValues[`${child.name}_showChildren`] = child.showChildren;
      });
    }
  }

  isSimple(element: any): boolean {
    return !element.type || !element.type.elements;
  }

  isEnumeration(element: any): boolean {
    return element.type?.enumeration && Array.isArray(element.type.enumeration);
  }

  getTooltip(element: any): string | null {
    const parts = [];
    if (element.type?.pattern) {
      parts.push(`Pattern must match: "${element.type.pattern}"`);
    }
    if (element.type?.minLength) {
      parts.push(`Minimum length: ${element.type.minLength} characters`);
    }
    if (element.type?.maxLength) {
      parts.push(`Maximum length: ${element.type.maxLength} characters`);
    }
    return parts.length > 0 ? parts.join('\n') : null;
  }

  isDate(element: any): boolean {
    return element.type?.base === 'xs:date';
  }

  isDateTime(element: any): boolean {
    return element.type?.base === 'xs:dateTime';
  }

  isRequired(element: Element): boolean {
    return element.minOccurs === 1 && element.maxOccurs === 1;
  }

  generateXml(): string {
    const indent = (level: number) => '  '.repeat(level);
  
    const buildElementXml = (element: Element, level: number): string => {
      if (this.isSimple(element)) {
        const value = element.userInput?.trim() || '';
        if (!value) {
          return ''; // Skip empty simple elements
        }
        const openingTag = `<${element.name}>`;
        const closingTag = `</${element.name}>`;
        return `${indent(level)}${openingTag}${value}${closingTag}\n`;
      } else if (element.type?.elements) {
        let childrenXml = '';
        element.type.elements.forEach(child => {
          childrenXml += buildElementXml(child, level + 1);
        });
  
        if (!childrenXml.trim()) {
          return ''; // Skip complex elements with no non-empty children
        }
  
        const openingTag = `<${element.name}>`;
        const closingTag = `</${element.name}>`;
        return `${indent(level)}${openingTag}\n${childrenXml}${indent(level)}${closingTag}\n`;
      }
      return '';
    };
  
    // Use the first 15 characters of the identifier
    const identifierPrefix = this.identifier?.substring(0, 15) || '';
  
    let xml = ` <Document xmlns="urn:iso:std:iso:20022:tech:xsd:${identifierPrefix}">\n`;
    this.elements.forEach(el => {
      xml += buildElementXml(el, 1);
    });
    xml += `</Document>`;
  
    this.xmlGenerated.emit(xml); 
    return xml;
  }

  // Helper function to find element by path
  private findElementByPath(path: string): Element | null {
    const parts = path.split('.');
    let currentElements = this.elements;
    let currentElement: Element | null = null;

    for (const part of parts) {
      currentElement = currentElements.find(el => el.name === part) || null;
      if (!currentElement) return null;
      currentElements = currentElement.type?.elements || [];
    }

    return currentElement;
  }

  validateForm(): string[] {
    const errors: string[] = [];

    // Helper function to check if an element or its children are required
    const isElementRequired = (element: Element): boolean => {
      return element.minOccurs === 1 && element.maxOccurs === 1;
    };

    // Helper function to check if any child has a value
    const hasChildWithValue = (element: Element): boolean => {
      if (element.type?.elements) {
        for (let child of element.type.elements) {
          if (child.userInput?.trim()) {
            return true;
          }
          if (hasChildWithValue(child)) {
            return true;
          }
        }
      }
      return false;
    };

    // Helper function to check if element should be validated
    const shouldValidateElement = (element: Element, parentPath: string = ''): boolean => {
      const fullPath = parentPath ? `${parentPath}.${element.name}` : element.name;
      const parts = fullPath.split('.');
      
      // Check each parent in the path
      for (let i = 1; i < parts.length; i++) {
        const parentPath = parts.slice(0, i).join('.');
        const parentElement = this.findElementByPath(parentPath);
        if (parentElement && !isElementRequired(parentElement)) {
          return false; // Don't validate if any parent is not required
        }
      }
      return true;
    };

    // Helper function to validate pattern
    const validatePattern = (element: Element, value: string): string | null => {
      if (!element.type?.pattern || !value) return null;

      try {
        // Handle pattern that might be in an array
        let pattern = element.type.pattern;
        if (Array.isArray(pattern)) {
          pattern = pattern[0]; // Take the first pattern if it's an array
        }
        
        // Remove quotes if present
        pattern = pattern.replace(/^"(.*)"$/, '$1');
        console.log('Validating pattern:', pattern, 'for value:', value);
        
        // Handle special patterns
        if (pattern === '[0-9a-zA-Z/\\-\\?:\\()\\.,\'\\+ ]+') {
          console.log('Found special pattern');
          const regex = /^[0-9a-zA-Z/\-?:().,'+ ]+$/;
          const testResult = regex.test(value);
          console.log('Pattern test result:', testResult);
          if (!testResult) {
            return 'must contain only letters, numbers, and special characters (/, -, ?, :, (, ), ., ,, \', +, space)';
          }
          return null;
        }

        // Handle other patterns
        const regex = new RegExp(pattern);
        const testResult = regex.test(value);
        console.log('Pattern test result:', testResult);
        if (!testResult) {
          // Generate human-readable error message based on pattern
          if (pattern.includes('[A-Z]{2,2}')) {
            return 'must be exactly 2 uppercase letters';
          } else if (pattern.includes('[a-zA-Z0-9]{4}')) {
            return 'must be exactly 4 alphanumeric characters';
          } else if (pattern.includes('[A-Z]')) {
            return 'must contain only uppercase letters';
          } else if (pattern.includes('[0-9]')) {
            return 'must contain only numbers';
          } else if (pattern.includes('[a-zA-Z0-9]')) {
            return 'must contain only letters and numbers';
          }
          return `must match pattern: ${pattern}`;
        }
      } catch (error) {
        console.error('Invalid pattern:', element.type.pattern, error);
      }
      return null;
    };

    // Recursive function to validate an element
    const validateElement = (element: Element, parentPath: string = '') => {
      const fullPath = parentPath ? `${parentPath}.${element.name}` : element.name;
      const value = element.userInput?.trim() || '';

      // Skip validation if element or any of its parents are not required
      if (!shouldValidateElement(element, parentPath)) {
        return;
      }

      // For toggle elements (non-simple elements)
      if (!this.isSimple(element)) {
        if (isElementRequired(element) && !hasChildWithValue(element)) {
          errors.push(`Section "${element.value || element.name}" is required.`);
        }

        // Recursively validate children
        if (element.type?.elements) {
          element.type.elements.forEach(child => {
            validateElement(child, fullPath);
          });
        }
      }
      // For simple elements
      else {
        if (isElementRequired(element) && !value) {
          errors.push(`Field "${element.value || element.name}" is required.`);
        }

        // Check pattern if value exists
        if (value) {
          console.log('Validating element:', element.name, 'with pattern:', element.type?.pattern);
          const patternError = validatePattern(element, value);
          if (patternError) {
            console.log('Pattern validation failed:', patternError);
            errors.push(`Field "${element.value || element.name}" ${patternError}.`);
          }
        }

        // Check minLength (only if not required and minLength > 1)
        if (element.type?.minLength !== undefined && 
            !isElementRequired(element) && 
            element.type.minLength > 1 && 
            value.length < element.type.minLength) {
          errors.push(`Field "${element.value || element.name}" must be at least ${element.type.minLength} characters.`);
        }

        // Check maxLength
        if (element.type?.maxLength !== undefined && value.length > element.type.maxLength) {
          errors.push(`Field "${element.value || element.name}" must not exceed ${element.type.maxLength} characters.`);
        }
      }
    };

    // Iterate over each element and validate
    this.elements.forEach(element => validateElement(element));

    return errors;
  }
  generateUETRForElement(element: Element): void {
    const newUETR = uuidv4(); 
    element.userInput = newUETR; 
    this.formValues[element.name] = newUETR; 
  }

  loadBics(): Promise<void> {
    return new Promise((resolve) => {
        this.http.get<any>('assets/bics.json').subscribe({
            next: (data) => {
                this.bics = data.map(
                    (bic: {
                        institutionName: any;
                        city: any;
                        country: any;
                        address: any;
                    }) => ({
                        ...bic,
                        institutionName: bic.institutionName || '',
                        city: bic.city || '',
                        country: bic.country || '',
                        address: bic.address || '',
                    })
                );
                resolve();
            },
            error: (err) => {
                console.error('Error loading BICs:', err);
                resolve();
            },
        });
    });
  }

  openBicSearchModal(element: Element): void {
    const dialogRef = this.dialog.open(BicSearchModalComponent);
    dialogRef.componentInstance.bicSelected.subscribe((bic) => {
      element.userInput = bic.bic; 
      this.formValues[element.name] = bic.bic; 
    });
  }
  generateText(): string {
    let text = '';
    
    const processElement = (element: Element, level: number = 0): void => {
      // Only process elements that have a value
      if (element.userInput && element.userInput.trim() !== '') {
        const indent = '  '.repeat(level);
        const elementName = element.value || element.name;
        text += `${indent}${elementName}: ${element.userInput}\n`;
      }
  
      // Process child elements if they exist
      if (element.type?.elements) {
        element.type.elements.forEach(child => {
          processElement(child, level + 1);
        });
      }
    };
  
    // Process all elements
    this.elements.forEach(element => {
      processElement(element);
    });
  
    return text;
  }
  
  
}