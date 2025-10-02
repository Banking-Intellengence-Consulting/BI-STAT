import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MxFormDataSaverService {
  private formData: { [step: number]: any } = {};

  setFormData(step: number, data: any): void {
    this.formData[step] = { ...data };
  }

  getFormData(step: number): any {
    return this.formData[step] || {};
  }

  clearFormData(step: number): void {
    delete this.formData[step];
  }

  clearAllFormData(): void {
    this.formData = {};
  }
}