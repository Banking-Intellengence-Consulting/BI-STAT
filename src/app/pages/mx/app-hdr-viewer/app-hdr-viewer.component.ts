import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AppHdrService } from 'app/shared/services/mxmessages.service';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { BicSearchModalComponent } from 'app/shared/components/bic-search-modal/bic-search-modal.component';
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
  userInput?: string;
  showChildren?: boolean;
}

@Component({
  selector: 'app-app-hdr-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app-hdr-viewer.component.html',
  styleUrls: ['./app-hdr-viewer.component.css']
})
export class AppHdrViewerComponent implements OnInit {
  @Input() formValues: any = {};
  elements: any[] = [];
  form: FormGroup;
  validationErrors: string[] = [];
  @Output() validationErrorsChanged = new EventEmitter<string[]>();
  @Output() xmlGenerated = new EventEmitter<string>();
  bics: { bic: string; name: string }[] = [];
  @Input() mode: 'create' | 'modify' | 'approve' = 'create';

  constructor(private appHdrService: AppHdrService, private fb: FormBuilder,private http: HttpClient,private dialog: MatDialog) {
    this.form = this.fb.group({});
  }

  ngOnInit(): void {
    console.log('Received formValues:', this.formValues);
    this.appHdrService.getAppHdr().subscribe((data) => {
      this.elements = data?.AppHdr?.elements || [];
      //console.log('Received elements:', this.elements);
      
      // Process all elements using the new iterative approach
      this.processElements(this.elements);
      
      this.checkValidation();
      if (this.mode === 'approve') {
        Object.keys(this.form.controls).forEach(key => {
          const control = this.form.get(key);
          if (control && control.value && control.value !== '') {
            control.disable();
          }
        });
        
      }
    });
  
    this.loadBics();
    
  }
  
  initializeElement(element: any, parentPath: string = ''): void {
    const fullPath = parentPath ? `${parentPath}.${element.name}` : element.name;
    
    //console.log(`Initializing element: ${fullPath}`, element);
  
    // Add validators and form control for the current element
    //const validators = this.getValidators(element);
    this.form.addControl(fullPath, this.fb.control(this.formValues[fullPath] || '', Validators.required));
  
    // Set userInput and showChildren properties
    element.userInput = this.formValues[fullPath] || '';
    element.showChildren = this.formValues[`${fullPath}_showChildren`] || false;
  
    // Subscribe to value changes for validation
    this.form.get(fullPath)?.valueChanges.subscribe((value) => {
      this.checkValidation();
      if (element.type?.pattern) {
        const regex = new RegExp(element.type.pattern);
        if (!regex.test(value)) {
          console.warn(`Validation warning for ${fullPath}: value does not match pattern.`);
        }
      }
    });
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

  getValidators(element: Element) {
    const validators = [];

    if (element.type?.pattern) {
      validators.push(Validators.pattern(element.type.pattern));
    }
    if (element.type?.minLength) {
      validators.push(Validators.minLength(element.type.minLength));
    }
    if (element.type?.maxLength) {
      validators.push(Validators.maxLength(element.type.maxLength));
    }

    return validators;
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

  isValid(element: Element) {
    const control = this.form.get(element.name);
    return control?.valid;
  }

  getErrorMessages(element: Element) {
    const control = this.form.get(element.name);
    const errors: string[] = [];

    if (control?.hasError('required')) {
      errors.push(`${element.value}: This field is required.`);
    }
    if (control?.hasError('pattern')) {
      errors.push(`${element.value}: Invalid format, must match pattern ${element.type?.pattern}.`);
    }
    if (control?.hasError('minlength')) {
      errors.push(`${element.value}: Minimum length is ${element.type?.minLength} characters.`);
    }
    if (control?.hasError('maxlength')) {
      errors.push(`${element.value}: Maximum length is ${element.type?.maxLength} characters.`);
    }

    return errors;
  }

  isSimple(element: Element): boolean {
    return !element.type || !element.type.elements;
  }

  isEnumeration(element: Element): boolean {
    return !!element.type?.enumeration && Array.isArray(element.type.enumeration);
  }

  getTooltip(element: Element): string | null {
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

  isDate(element: Element): boolean {
    return element.type?.base === 'xs:date';
  }

  isDateTime(element: Element): boolean {
    return element.type?.base === 'xs:dateTime';
  }

  getValidationErrors() {
    const errors: string[] = [];
  
    this.elements.forEach(el => {
      const control = this.form.get(el.name);
      if (control && !control.valid) {
        errors.push(...this.getErrorMessages(el));
      }
    });
  
    this.validationErrorsChanged.emit(errors);
  }

  checkValidation() {
    this.getValidationErrors();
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
  
    let xml = `<AppHdr xmlns="urn:iso:std:iso:20022:tech:xsd:head.001.001.02">\n`;
    this.elements.forEach(el => {
      xml += buildElementXml(el, 1);
    });
    xml += `</AppHdr>`;
  
    this.xmlGenerated.emit(xml); // Emit the generated XML to parent
    return xml;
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


