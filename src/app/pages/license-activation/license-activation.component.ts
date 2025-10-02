import { Component,OnInit } from '@angular/core';
import { LicenseService } from '@services/license.service';
import { KeycloakService } from '@services/keycloak.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-license-activation',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './license-activation.component.html',
  styleUrl: './license-activation.component.css'
})
export class LicenseActivationComponent  implements OnInit {

  activationKey: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  userId: string = ''; 
  
  
  /*private staticKeys: { [key: string]: string } = {
    'PREMIUM-12345': 'Premium',
    'STANDARD-67890': 'Standard',
    'BASIC-54321': 'Basic'
  };*/

  constructor(
    private licenseService: LicenseService,
    private keycloakService: KeycloakService,
    private router: Router
  ) {}

  async ngOnInit() {
    const userProfile = await this.keycloakService.loadUserProfile();
    this.userId = userProfile.id!;
  }

  activateAccount() {
    this.licenseService.getAllActivationKeys().subscribe(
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
            const packageType = validKey.key.split('-')[0]; // Extract package type
  
            this.licenseService.updateActivationAttributes(packageType).subscribe(
              () => {
                
                this.licenseService.activateKey(this.activationKey).subscribe(
                  () => {
                    this.successMessage = `Activation successful! Package: ${packageType} activated.`;
                    setTimeout(() => {
                      this.router.navigate(['/dashboard']);
                    }, 1000);
                  },
                  (error) => {
                    this.errorMessage = 'Failed to mark key as used.';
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
      (error) => {
        this.errorMessage = 'Error checking activation key. Please try again later.';
        console.error(error);
      }
    );
  }
  
  

}
