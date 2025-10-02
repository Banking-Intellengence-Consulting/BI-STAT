import {ChangeDetectionStrategy, Component, signal, inject} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import { Router } from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.css'
})
export class SignInComponent {

  private _snackBar = inject(MatSnackBar);

  constructor(private router: Router){
    
  }

  emailFormControl = new FormControl('', [Validators.required, Validators.email]);
  passwordFormControl = new FormControl('', [Validators.required]);
  
  hide = signal(true);
  staticEmail = 'walid@b-i-consulting.com'
  staticPassword = '12345678'
  
  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
  
  openSnackBar() {
    this._snackBar.open("Authentication failed", "Check you email or password");
  }

  signIn() {
    const email = this.emailFormControl.value;
    const password = this.passwordFormControl.value;
    if (email == this.staticEmail && password == this.staticPassword) {
      this.router.navigate(['/dashboard']);
    } else {
      console.log("Invalid authentication")
      this.openSnackBar()
    }
  }

}
