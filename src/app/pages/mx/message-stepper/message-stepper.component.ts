import { AfterViewInit, Component , Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppHdrViewerComponent } from '../app-hdr-viewer/app-hdr-viewer.component';
import { MxBodyFormComponent } from 'app/shared/components/mx/mx-body-form/mx-body-form.component';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { HeaderComponent } from 'app/shared/components/mx/header/header.component';
import { KeycloakProfile } from 'keycloak-js';
import { KeycloakService } from 'app/core/auth/keycloak.service';
import { MxMessageService, MxMessage, Email } from 'app/shared/services/mx-message.service';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
@Component({
  selector: 'app-message-stepper',
  standalone: true,
  imports: [CommonModule, AppHdrViewerComponent, MxBodyFormComponent, MatCardModule,
    MatListModule,
    MatIconModule,
    MatDividerModule,
    HeaderComponent,
    FormsModule],
  templateUrl: './message-stepper.component.html',
  styleUrl: './message-stepper.component.css'
})
export class MessageStepperComponent implements OnInit, AfterViewInit {
  currentStep = 0;
  identifier!: string;

  // Separate state for each step
  headerValues: any = {};
  appHdrValues: any = {};
  bodyValues: any = {};
  selectedQue: string = '';
  queOptions: string[] = ['Modification', 'Approval', 'Swift'];
  selectedQue2: string = '';
  queOptions2: string[] = ['Approval', 'Swift'];
  showHeader = true;
  showAddress = false;
  generatedAppHdrXml: string = '';
  generatedMxBodyXml: string = ''; 
  generatedhdr: string = '';
  @ViewChild(AppHdrViewerComponent)
  appHdrComponent!: AppHdrViewerComponent; 

  @ViewChild(MxBodyFormComponent)
  mxBodyFormComponent!: MxBodyFormComponent;

  @ViewChild(HeaderComponent)
  headerComponent!: HeaderComponent;

  validationErrors: string[] = [];
  applicationHeaderErrors: string[] = [];
  userProfile: KeycloakProfile | null = null;
  @Input() mode: 'create' | 'modify' | 'approve' = 'create'; 
  @Input() messageContent: string = ''; 
  @Input() headerContent: string = '';
  messageId: string = '';
  constructor(private mxMessageService: MxMessageService,private route: ActivatedRoute,private keycloakService: KeycloakService) {}

  ngOnInit(): void {
    console.log('Current mode:', this.mode);
    this.identifier = this.route.snapshot.paramMap.get('identifier') || '';
    this.route.queryParams.subscribe((params) => {
      this.mode = params['mode'] || 'create';
      this.messageContent = params['content'] || '';
      this.headerContent = params['header'] || '';
      this.messageId = params['id'] || '';
  
      if ((this.mode === 'modify' || this.mode === 'approve') && this.messageContent) {
        this.loadMessageContent(this.messageContent, this.headerContent);
      }
    });
    
    this.loadUserProfile();
   
  
  }
  ngAfterViewInit(): void {
    // Ensure components are initialized before loading content
    if (this.mode === 'modify' && this.messageContent) {
      this.loadMessageContent(this.messageContent);
    }
  }

  // Save header state
  saveHeaderState(values: any): void {
    this.headerValues = values;
  }

  // Save application header state
  saveAppHdrState(values: any): void {
    this.appHdrValues = values;
  }

  // Save toggle state
  saveToggleState(state: { showHeader: boolean; showAddress: boolean }): void {
    this.showHeader = state.showHeader;
    this.showAddress = state.showAddress;
  }

  // Merge all step values into a single object
  get formValues(): any {
    return {
      ...this.headerValues,
      ...this.appHdrValues,
      ...this.bodyValues,
    };
  }


  goToStep(step: number): void {
    // Generate AppHdr XML when moving to "Summary" step (e.g., step 3)
    if (step === 4) {  // Validation step
      if (this.mxBodyFormComponent) {
        this.generatedMxBodyXml = this.mxBodyFormComponent.generateXml();
      }
    }
    if(step === 3) { 
      if (this.mxBodyFormComponent) {
        const errors = this.mxBodyFormComponent.validateForm();
        this.validationErrors = errors;

        
      }
    }
  
    if (step === 4) {  // Summary step
      if (this.headerComponent) {
        this.headerValues = this.headerComponent.getFilledFieldsSummary();
      }
      if (this.appHdrComponent) {
        this.generatedAppHdrXml = this.appHdrComponent.generateXml();
      }
    }
  
    this.currentStep = step;
  }
  
  onXmlGenerated(xml: string) {
    this.generatedAppHdrXml = xml;
  }

  async loadUserProfile(): Promise<void> {
    try {
        this.userProfile = await this.keycloakService.loadUserProfile();
    } catch (error) {
        console.error('Failed to load user profile:', error);
    }
  }

  finishMessage(): void {
    const currentTime = new Date().toISOString(); // Get the current time in ISO format
    const content = `${this.generatedAppHdrXml}\n${this.generatedMxBodyXml}`; // Combine the XML strings

    const newMessage: Partial<MxMessage> = {
      content: content,
      header: JSON.stringify(this.headerValues),
      name: this.identifier,
      creator: this.userProfile?.email,
      creationTime: currentTime,
      queue: this.selectedQue
    };

    this.mxMessageService.createMxMessage(newMessage as MxMessage).subscribe(
      (response) => {
        console.log('Message created successfully:', response);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Message created successfully!',
          confirmButtonColor: '#3085d6'
        });
      },
      (error) => {
        console.error('Error creating message:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Failed to create the message.',
          confirmButtonColor: '#d33'
        });
      }
    );
  }

  exportMessage(): void {
    let appHdrText = 'No Application Header content available';
    let bodyText = 'No Document content available';

    // Helper function to format the element display
    const formatElementDisplay = (values: any): string => {
      let formattedText = '';
      
      const getDisplayName = (key: string): string => {
        // Map of technical names to display names
        const displayNames: { [key: string]: string } = {
          'charset': 'Character Set',
          'fr': 'From',
          'to': 'To',
          'msgDefIdr': 'Message Definition Identifier',
          'creDt': 'Creation Date',
          'bizMsgIdr': 'Business Message Identifier',
          'msgTp': 'Message Type',
          'docId': 'Document ID',
          'docTp': 'Document Type',
          'docNb': 'Document Number',
          'docDt': 'Document Date',
          'docAmt': 'Document Amount',
          'docCcy': 'Document Currency',
          'docSts': 'Document Status'
        };

        const pathParts = key.split('.');
        const technicalName = pathParts[pathParts.length - 1];
        return displayNames[technicalName] || technicalName;
      };

      const processValue = (key: string, value: any, level: number = 0): string => {
        const indent = '  '.repeat(level);
        let text = '';

        if (typeof value === 'object' && value !== null) {
          // For objects, process nested elements
          for (const [nestedKey, nestedValue] of Object.entries(value)) {
            if (nestedKey.endsWith('_showChildren')) continue;
            text += processValue(nestedKey, nestedValue, level + 1);
          }
        } else if (value !== null && value !== undefined && value !== '') {
          // For values, show the path, display name and value
          const displayName = getDisplayName(key);
          text += `${indent}${key} (${displayName}): ${value}\n`;
        }
        return text;
      };

      // Process all values
      for (const [key, value] of Object.entries(values)) {
        if (key.endsWith('_showChildren')) continue;
        formattedText += processValue(key, value);
      }

      return formattedText;
    };

    // Generate text from existing form values
    if (this.appHdrValues) {
      appHdrText = formatElementDisplay(this.appHdrValues);
    }
    if (this.bodyValues) {
      bodyText = formatElementDisplay(this.bodyValues);
    }

    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();

    // Create a temporary div to hold the content
    const contentDiv = document.createElement('div');
    contentDiv.style.padding = '0';
    contentDiv.style.fontFamily = "'Roboto', 'Helvetica Neue', sans-serif";
    contentDiv.style.color = '#2c3e50';
    contentDiv.style.maxWidth = '1200px';
    contentDiv.style.margin = '0 auto';
    contentDiv.style.backgroundColor = '#ffffff';

    // Add header with dark gradient background
    const header = document.createElement('div');
    header.style.textAlign = 'left';
    header.style.padding = '40px 60px';
    header.style.background = 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)';
    header.style.position = 'relative';
    header.style.overflow = 'hidden';

    // Add decorative elements
    const headerDecoration = document.createElement('div');
    headerDecoration.style.position = 'absolute';
    headerDecoration.style.top = '0';
    headerDecoration.style.right = '0';
    headerDecoration.style.width = '300px';
    headerDecoration.style.height = '100%';
    headerDecoration.style.background = 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)';
    headerDecoration.style.transform = 'skewX(-20deg)';
    headerDecoration.style.transformOrigin = 'top right';

    const logo = document.createElement('img');
    logo.src = 'assets/BIFinancial_logo.png';
    logo.alt = 'Logo';
    logo.style.maxWidth = '120px';
    logo.style.marginBottom = '20px';
    logo.style.filter = 'brightness(0) invert(1)';

    const title = document.createElement('h1');
    title.textContent = 'Message Report';
    title.style.color = '#ffffff';
    title.style.fontSize = '32px';
    title.style.fontWeight = '700';
    title.style.margin = '0';
    title.style.letterSpacing = '1px';
    title.style.textTransform = 'uppercase';

    const subtitle = document.createElement('p');
    subtitle.textContent = 'Technical Documentation';
    subtitle.style.color = 'rgba(255, 255, 255, 0.8)';
    subtitle.style.fontSize = '16px';
    subtitle.style.margin = '10px 0 0 0';
    subtitle.style.fontWeight = '300';

    header.appendChild(headerDecoration);
    header.appendChild(logo);
    header.appendChild(title);
    header.appendChild(subtitle);

    // Add metadata in a modern card
    const metadata = document.createElement('div');
    metadata.style.margin = '-30px 60px 40px';
    metadata.style.padding = '25px';
    metadata.style.backgroundColor = '#ffffff';
    metadata.style.borderRadius = '8px';
    metadata.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    metadata.style.position = 'relative';
    metadata.style.zIndex = '1';

    const metadataContent = `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">
        <div>
          <p style="margin: 0; font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 1px;">Generated by</p>
          <p style="margin: 5px 0 0; font-size: 14px; font-weight: 500;">${this.userProfile?.email || 'Unknown'}</p>
        </div>
        <div>
          <p style="margin: 0; font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 1px;">Date</p>
          <p style="margin: 5px 0 0; font-size: 14px; font-weight: 500;">${currentDate}</p>
        </div>
        <div>
          <p style="margin: 0; font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 1px;">Time</p>
          <p style="margin: 5px 0 0; font-size: 14px; font-weight: 500;">${currentTime}</p>
        </div>
      </div>
    `;
    metadata.innerHTML = metadataContent;

    // Create a container for the first page content
    const firstPageContent = document.createElement('div');
    firstPageContent.style.pageBreakAfter = 'always';
    firstPageContent.style.overflow = 'hidden';
    firstPageContent.style.marginBottom = '30px';

    // Add sections with modern styling and page break control
    const appHdrSection = document.createElement('div');
    appHdrSection.style.margin = '0 60px 30px';
    appHdrSection.style.backgroundColor = '#ffffff';
    appHdrSection.style.borderRadius = '8px';
    appHdrSection.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
    appHdrSection.style.overflow = 'hidden';
    appHdrSection.innerHTML = `
      <div style="padding: 20px; background: #1a237e; color: white;">
        <h2 style="margin: 0; font-size: 18px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Application Header</h2>
      </div>
      <div style="padding: 30px; background-color: #ffffff;">
        <div style="white-space: pre-wrap; font-family: 'Consolas', monospace; font-size: 13px; line-height: 1.6; color: #2c3e50; background: #f8f9fa; padding: 20px; border-radius: 4px; border: 1px solid #e9ecef;">
          ${formatElementDisplay(this.appHdrValues)}
        </div>
      </div>
    `;

    // Create a container for the second page content
    const secondPageContent = document.createElement('div');
    secondPageContent.style.pageBreakBefore = 'always';
    secondPageContent.style.overflow = 'hidden';
    secondPageContent.style.marginTop = '250px';

    const bodySection = document.createElement('div');
    bodySection.style.margin = '30px 40px 40px';
    bodySection.style.backgroundColor = '#ffffff';
    bodySection.style.borderRadius = '8px';
    bodySection.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
    bodySection.style.overflow = 'hidden';
    bodySection.innerHTML = `
      <div style="padding: 20px; background: #1a237e; color: white;">
        <h2 style="margin: 0; font-size: 18px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Document</h2>
      </div>
      <div style="padding: 30px; background-color: #ffffff;">
        <div style="white-space: pre-wrap; font-family: 'Consolas', monospace; font-size: 13px; line-height: 1.6; color: #2c3e50; background: #f8f9fa; padding: 20px; border-radius: 4px; border: 1px solid #e9ecef;">
          ${formatElementDisplay(this.bodyValues)}
        </div>
      </div>
    `;

    // Add footer with modern styling
    const footer = document.createElement('div');
    footer.style.margin = '0 60px 40px';
    footer.style.padding = '25px';
    footer.style.backgroundColor = '#1a237e';
    footer.style.borderRadius = '8px';
    footer.style.color = '#ffffff';
    footer.style.fontSize = '13px';
    footer.style.textAlign = 'center';
    footer.innerHTML = `
      <p style="margin: 0; opacity: 0.8;">Generated on ${currentDate} at ${currentTime}</p>
      <p style="margin: 10px 0 0; font-size: 11px; opacity: 0.6;">© ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
    `;

    // Assemble the content with proper page breaks
    firstPageContent.appendChild(header);
    firstPageContent.appendChild(metadata);
    firstPageContent.appendChild(appHdrSection);

    secondPageContent.appendChild(bodySection);
    secondPageContent.appendChild(footer);

    contentDiv.appendChild(firstPageContent);
    contentDiv.appendChild(secondPageContent);

    // Add the content to the document temporarily
    document.body.appendChild(contentDiv);

    // Generate PDF with improved quality
    html2canvas(contentDiv, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1200,
      windowHeight: contentDiv.offsetHeight
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      // Calculate the ratio to fit the width of the page while maintaining aspect ratio
      const ratio = pdfWidth / imgWidth;
      const imgHeightInMM = imgHeight * ratio;
      
      // Calculate the number of pages needed
      const pageCount = Math.ceil(imgHeightInMM / pdfHeight);
      
      // Add each page
      for (let i = 0; i < pageCount; i++) {
        if (i > 0) {
          pdf.addPage();
        }
        
        // Calculate the position for this page
        const position = -i * pdfHeight;
        
        // Add the image to the current page with proper scaling
        pdf.addImage(
          imgData,
          'PNG',
          0,
          position,
          pdfWidth,
          imgHeightInMM,
          undefined,
          'FAST'
        );
      }

      // Save the PDF with a timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      pdf.save(`message_report_${this.identifier}_${timestamp}.pdf`);

      // Clean up
      document.body.removeChild(contentDiv);
    });
  }

  loadMessageContent(content: string, header?: string): void {
    //console.log('Loading message content:', content);

    // Extract <AppHdr> content
    const appHdrMatch = content.match(/<AppHdr[^>]*>([\s\S]*?)<\/AppHdr>/);
    if (appHdrMatch) {
        let appHdrContent = appHdrMatch[1];
        console.log('AppHdr Content Before Wrapping:', appHdrContent);

        // Wrap the content in a root element
        appHdrContent = `<Root>${appHdrContent}</Root>`;
        //console.log('AppHdr Content After Wrapping:', appHdrContent);

        const appHdrValues = this.parseXmlToFormValues(appHdrContent);
        //console.log('Parsed AppHdr Values:', appHdrValues);

        // Flatten the parsed values
        const flattenedValues = this.flattenObject(appHdrValues);
        //console.log('Flattened AppHdr Values:', flattenedValues);

        // Pass the flattened values to AppHdrViewerComponent
        this.appHdrValues = flattenedValues;
    }
    const documentMatch = content.match(/<Document[^>]*>([\s\S]*?)<\/Document>/);
    let documentContent = '';
    if (documentMatch) {
        documentContent = documentMatch[1];
        //console.log('Document Content Before Wrapping:', documentContent);

        const documentValues = this.parseXmlToFormValues(documentContent);
       // console.log('Parsed Document Values:', documentValues);

        // Flatten the parsed values
        const flattenedValues = this.flattenObject(documentValues);
       // console.log('Flattened Document Values:', flattenedValues);
        // Wrap the content in a root element

        this.bodyValues = flattenedValues;

        
    }
    if (header) {
      try {
        this.headerValues = JSON.parse(header);
      } catch (e) {
        console.error('Failed to parse header JSON:', e);
        this.headerValues = {};
      }
    }
    
    
  }

  flattenObject(obj: any, parentKey: string = '', result: any = {}): any {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const newKey = parentKey ? `${parentKey}.${key}` : key;
  
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          // Add the *_showChildren property for elements with children
          result[`${newKey}_showChildren`] = true;
  
          // Recursively flatten child objects
          this.flattenObject(obj[key], newKey, result);
        } else {
          // Add the value for simple elements
          result[newKey] = obj[key];
        }
      }
    }
    return result;
  }

  parseXmlToFormValues(xmlContent: string): any {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlContent, 'application/xml');
  
    // Recursive function to parse XML nodes into a structured object
    const parseNode = (node: Element): any => {
      const result: any = {};
  
      // If the node has child elements, recursively parse them
      if (node.children.length > 0) {
        Array.from(node.children).forEach((child) => {
          result[child.nodeName] = parseNode(child); // Recursively parse child nodes
        });
      } else {
        // If the node has no children, return its text content
        return node.textContent?.trim() || '';
      }
  
      return result;
    };
  
    const formValues: any = {};
  
    // Iterate through all child nodes of the root element
    Array.from(xmlDoc.documentElement.children).forEach((node) => {
      formValues[node.nodeName] = parseNode(node); // Parse each node recursively
    });
  
    console.log('Parsed Form Values:', formValues);
    return formValues;
  }
  updateMessage(): void {
    if (!this.messageId) {
      alert('No message ID found!');
      return;
    }
  
    // Store current step
    const currentStep = this.currentStep;
  
    // Generate XML content using component methods
    if (this.mxBodyFormComponent) {
      this.generatedMxBodyXml = this.mxBodyFormComponent.generateXml();
    }
    if (this.headerComponent) {
      this.headerValues = this.headerComponent.getFilledFieldsSummary();
    }
    if (this.appHdrComponent) {
      this.generatedAppHdrXml = this.appHdrComponent.generateXml();
    }
  
    // If any of the XML content is empty, try to get it from the existing values
    if (!this.generatedAppHdrXml && this.appHdrValues) {
      this.generatedAppHdrXml = this.appHdrComponent?.generateXml() || '';
    }
    if (!this.generatedMxBodyXml && this.bodyValues) {
      this.generatedMxBodyXml = this.mxBodyFormComponent?.generateXml() || '';
    }
    if (!this.headerValues && this.headerValues) {
      this.headerValues = this.headerComponent?.getFilledFieldsSummary() || {};
    }
  
    const headerString = JSON.stringify(this.headerValues);
    const contentString = `${this.generatedAppHdrXml}\n${this.generatedMxBodyXml}`;
  
    this.mxMessageService.updateMxMessage(this.messageId, headerString, contentString).subscribe(
      (response) => {
        console.log('Message updated successfully:', response);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Message updated successfully!',
          confirmButtonColor: '#3085d6'
        });
      },
      (error) => {
        console.error('Error updating message:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Failed to update the message.',
          confirmButtonColor: '#d33'
        });
      }
    );
  }
  

  validateMessage(): void {
    if (!this.messageId) {
      alert('No message ID found!');
      return;
    }

    this.mxMessageService.validateMessage(this.messageId).subscribe(
      (response) => {
        console.log('Message validated successfully:', response);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Message validated successfully!',
          confirmButtonColor: '#3085d6'
        });
      },
      (error) => {
        console.error('Error validating message:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Failed to validate the message.',
          confirmButtonColor: '#d33'
        });
      }
    );
  }

  updateQueue(): void {
    if (!this.messageId) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'No message ID found!',
        confirmButtonColor: '#d33'
      });
      return;
    }
    if (!this.selectedQue2) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Please select a queue first!',
        confirmButtonColor: '#d33'
      });
      return;
    }

    this.mxMessageService.updateQueue(this.messageId, this.selectedQue2).subscribe(
      (response) => {
        console.log('Queue updated successfully:', response);
        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'Queue updated successfully!',
          confirmButtonColor: '#3085d6'
        });
      },
      (error) => {
        console.error('Error updating queue:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Failed to update the queue.',
          confirmButtonColor: '#d33'
        });
      }
    );
  }

  openEmailDialog(): void {
    // First, get the list of emails
    this.mxMessageService.getAllEmails().subscribe(
      (emails) => {
        // Create options for the select dialog
        const emailOptions = emails.map(email => ({
          value: email.email,
          label: `${email.fullname} (${email.company})`
        }));

        // Show the email selection dialog with improved design
        Swal.fire({
          title: '<strong>Select Recipient</strong>',
          html: `
            <div class="email-dialog">
              <div class="email-icon">
                <i class="fas fa-envelope"></i>
              </div>
              <p class="email-description">Choose a recipient to send the message details</p>
            </div>
          `,
          input: 'select',
          inputOptions: emailOptions.reduce((acc, option) => {
            acc[option.value] = option.label;
            return acc;
          }, {} as { [key: string]: string }),
          inputPlaceholder: 'Select an email',
          showCancelButton: true,
          confirmButtonText: '<i class="fas fa-paper-plane"></i> Send',
          cancelButtonText: '<i class="fas fa-times"></i> Cancel',
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          customClass: {
            popup: 'email-popup',
            title: 'email-title',
            htmlContainer: 'email-html',
            input: 'email-select',
            confirmButton: 'email-confirm-btn',
            cancelButton: 'email-cancel-btn'
          },
          inputValidator: (value) => {
            if (!value) {
              return 'You need to select an email!';
            }
            return null;
          }
        }).then((result) => {
          if (result.isConfirmed) {
            const selectedEmail = result.value;
            this.sendEmail(selectedEmail);
          }
        });
      },
      (error) => {
        console.error('Error loading emails:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Failed to load email list.',
          confirmButtonColor: '#d33',
          customClass: {
            popup: 'error-popup',
            title: 'error-title',
            confirmButton: 'error-confirm-btn'
          }
        });
      }
    );
  }

  private sendEmail(recipientEmail: string): void {
    // Generate the email content using the same formatting as export
    const formatElementDisplay = (values: any): string => {
      let formattedText = '';
      
      const getDisplayName = (key: string): string => {
        const displayNames: { [key: string]: string } = {
          'charset': 'Character Set',
          'fr': 'From',
          'to': 'To',
          'msgDefIdr': 'Message Definition Identifier',
          'creDt': 'Creation Date',
          'bizMsgIdr': 'Business Message Identifier',
          'msgTp': 'Message Type',
          'docId': 'Document ID',
          'docTp': 'Document Type',
          'docNb': 'Document Number',
          'docDt': 'Document Date',
          'docAmt': 'Document Amount',
          'docCcy': 'Document Currency',
          'docSts': 'Document Status'
        };

        const pathParts = key.split('.');
        const technicalName = pathParts[pathParts.length - 1];
        return displayNames[technicalName] || technicalName;
      };

      const processValue = (key: string, value: any, level: number = 0): string => {
        const indent = '  '.repeat(level);
        let text = '';

        if (typeof value === 'object' && value !== null) {
          for (const [nestedKey, nestedValue] of Object.entries(value)) {
            if (nestedKey.endsWith('_showChildren')) continue;
            text += processValue(nestedKey, nestedValue, level + 1);
          }
        } else if (value !== null && value !== undefined && value !== '') {
          const displayName = getDisplayName(key);
          text += `${indent}${key} (${displayName}): ${value}\n`;
        }
        return text;
      };

      for (const [key, value] of Object.entries(values)) {
        if (key.endsWith('_showChildren')) continue;
        formattedText += processValue(key, value);
      }

      return formattedText;
    };

    // Generate the email body
    const appHdrText = formatElementDisplay(this.appHdrValues);
    const bodyText = formatElementDisplay(this.bodyValues);
    const emailBody = `Application Header:\n${appHdrText}\n\nDocument:\n${bodyText}`;

    // Create mailto link
    const subject = `Message ${this.identifier} Details`;
    
    // Try to detect if the user is using Gmail
    const isGmail = recipientEmail.toLowerCase().includes('gmail.com');
    
    if (isGmail) {
      // For Gmail, use the Gmail compose URL
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
      // Open in new tab and focus
      const newWindow = window.open(gmailUrl, '_blank');
      if (newWindow) {
        newWindow.focus();
      } else {
        // If popup is blocked, show a message
        Swal.fire({
          icon: 'warning',
          title: 'Popup Blocked',
          text: 'Please allow popups for this site to open Gmail.',
          confirmButtonColor: '#3085d6',
          customClass: {
            popup: 'popup-blocked-popup',
            title: 'popup-blocked-title',
            confirmButton: 'popup-blocked-confirm-btn'
          }
        });
      }
    } else {
      // For other email clients, use mailto
      const mailtoLink = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
      // Try to open in new tab first
      const newWindow = window.open(mailtoLink, '_blank');
      if (!newWindow) {
        // If that fails, use the current window
        window.location.href = mailtoLink;
      }
    }
  }
}