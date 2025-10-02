import { Component,Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LicenseService } from '@services/license.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-unlock-module-dialog',
  standalone: true,
  imports: [MatFormFieldModule,FormsModule,CommonModule],
  templateUrl: './unlock-module-dialog.component.html',
  styleUrl: './unlock-module-dialog.component.css'
})
export class UnlockModuleDialogComponent {

  activationKey: string = '';
  /*staticKeys: { [key: string]: string } = {
    'Home': 'KEY789',
    'Messages': 'KEY123',
    'Reporting': 'KEY456',
    'Translations': 'KEY799'
  };*/
 
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    public dialogRef: MatDialogRef<UnlockModuleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { moduleName: string, userId: string },
    private licenseService: LicenseService
  ) {}

  /*unlockModule() {
    if (this.activationKey === this.staticKeys[this.data.moduleName]) {
      this.licenseService.unlockModule(this.data.moduleName).subscribe(
        () => {
          this.dialogRef.close(true);
          console.log(`Module "${this.data.moduleName}" unlocked for all users`);
        },
        (error) => {
          console.error('Error unlocking module:', error);
          alert('Failed to unlock the module for all users. Please try again.');
        }
      );
    } else {
      alert('Invalid activation key');
    }
  }*/
    UnlockModule() {
      this.licenseService.getModulesKeys().subscribe(
        (keys) => {
          const validKey = keys.find((key) => key.key === this.activationKey);
    
          if (validKey) {
            if (validKey.used) {
              this.errorMessage = 'This activation key has already been used.';
              return;
            }
    
            const now = new Date();
            const validUntil = new Date(validKey.validUntil); 
    
            if (now < validUntil) {
              const Type = validKey.key.split('-')[0];  
    
              
              this.licenseService.activateModuleKey(this.activationKey).subscribe(
                () => {
                  
                  this.licenseService.unlockModule(Type).subscribe(
                    () => {
                      this.successMessage = `Activation successful! Module: ${Type} activated.`;
                      this.dialogRef.close(true);
                    },
                    (error) => {
                      this.errorMessage = 'Module unlocking failed. Please contact support.';
                      console.error(error);
                    }
                  );
                },
                (error) => {
                  this.errorMessage = 'Activation failed. Please contact support.';
                  console.error(error);
                }
              );
            } else {
              this.errorMessage = 'Activation key has expired.';
            }
          } else {
            this.errorMessage = 'Invalid activation key. Please try again.';
          }
        },
        (error: any) => {
          this.errorMessage = 'Error checking activation key. Please try again later.';
          console.error(error);
        }
      );
    }
    
    


}
