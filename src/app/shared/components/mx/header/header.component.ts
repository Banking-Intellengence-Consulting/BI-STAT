import { Component, Input, Output, EventEmitter } from '@angular/core';
import { OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MxMessageService,DN } from 'app/shared/services/mx-message.service';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
export interface MessageEntry {
  id: string;
  institution: string;
  messsage: string;
}


@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatAutocompleteModule,MatProgressSpinnerModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnChanges {
  @Input() formValues: any = {};
  @Input() showHeader = true;
  @Input() showAddress = false;
  @Output() formValuesChange = new EventEmitter<any>();
  @Output() toggleStateChange = new EventEmitter<{ showHeader: boolean; showAddress: boolean }>();
  @Input() identifier!: string;
  form: FormGroup;
  @Input() mode: 'create' | 'modify' | 'approve' = 'create';
  dropdown1Options: string[] = [];
  dropdown2Options = ['None',];
  dropdown3Options = ['Normal', 'Urgent'];
  allData: MessageEntry[] = [];
  allDNs: DN[] = [];
  filteredDNs: DN[] = [];
  isLoading = false;
  pageSize = 1000;
  currentPage = 1;

  constructor(private fb: FormBuilder, private http: HttpClient,private messageService: MxMessageService) {
    this.form = this.fb.group({
      dropdown1: [''],
      dropdown2: [''],
      dropdown3: [''],
      address: this.fb.group({
        institution: [''],
        branch: [''],
        city: [''],
        country: ['']
      }),
      servicename: [''],
      identifier: [''],
      usageidentifier: [''],
      requestsubtype: [''],
      userref: ['']
    });
  }

  ngOnInit(): void {
    this.form.patchValue(this.formValues);
    this.form.get('dropdown1')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(input => {
        if (input && input.length >= 3) {
          this.isLoading = true;
          this.loadDNs(input);
        } else {
          this.filteredDNs = [];
        }
      });
    this.form.get('dropdown2')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(input => {
        if (input && input.length >= 3) {
          this.isLoading = true;
          this.loadDNs(input);
        } else {
          this.filteredDNs = [];
        }
      });
  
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
  loadDNs(searchTerm: string): void {
    this.messageService.getAllDNs(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.allDNs = data;
        // Filter DNs based on search term
        this.filteredDNs = this.allDNs.filter(dn => 
          dn.dn.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading DNs:', error);
        this.isLoading = false;
      }
    });
  }

  onDNSelected(selectedDN: string): void {
    // Find the matching DN object from filteredDNs
    const matchedDN = this.filteredDNs.find(dn => dn.dn === selectedDN);
    if (matchedDN) {
      this.form.get('address.institution')?.setValue(matchedDN.institution || '');
    }
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['formValues'] && changes['formValues'].currentValue) {
      this.form.patchValue(this.formValues);
    }
  }
  ngOnDestroy(): void {
    // Emit the updated form values and toggle states when the component is destroyed
    this.formValuesChange.emit(this.form.value);
    this.toggleStateChange.emit({ showHeader: this.showHeader, showAddress: this.showAddress });
  }
  getFilledFieldsSummary(): string {
    const labelMap: { [key: string]: string } = {
      dropdown2: 'Unit',
      servicename: 'Service Name',
      identifier: 'Identifier',
      usageidentifier: 'Usage identifier',
      requestsubtype: 'Request Subtype',
      userref: 'User Ref',
      dropdown3: 'Priority', // Used for Priority, Signed, Non-Repudiation
      institution: 'Institution',
      branch: 'Branch',
      city: 'City',
      country: 'Country'
    };
  
    const result: string[] = [];
  
    // Handle Unit
    const unit = this.form.get('dropdown2')?.value;
    if (unit && unit.trim() !== '') {
      result.push(`Unit: ${unit}`);
    }
  
    // Handle Requestor DN and Responder DN (same value, shown twice)
    const dn = this.form.get('dropdown1')?.value;
    if (dn && dn.trim() !== '') {
      result.push(`Requestor DN: ${dn}`);
      result.push(`Responder DN: ${dn}`);
    }
  
    // Handle the rest
    Object.keys(this.form.controls).forEach(key => {
      if (['dropdown1', 'dropdown2', 'address'].includes(key)) return; // Already handled or handled below
  
      const control = this.form.get(key);
      if (control && control.value && typeof control.value === 'string' && control.value.trim() !== '') {
        let label = labelMap[key] || key;
        if (key === 'dropdown3') {
          label = 'Priority / Signed / Non-Repudiation';
        }
        result.push(`${label}: ${control.value}`);
      }
      // Handle nested address group
      if (key === 'address' && control && control.value) {
        Object.keys(control.value).forEach(addrKey => {
          const addrValue = control.value[addrKey];
          if (addrValue && addrValue.trim() !== '') {
            const label = labelMap[addrKey] || addrKey;
            result.push(`${label}: ${addrValue}`);
          }
        });
      }
    });
  
    return result.join('\n');
  }
}