import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h1>Create Account</h1>
        <p>Register for your ASK Portal account</p>

        <form (ngSubmit)="register()">
          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            [(ngModel)]="fullName"
            placeholder="Enter your full name"
            maxlength="150"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            [(ngModel)]="email"
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <div class="password-field">
            <input
              [type]="showPassword() ? 'text' : 'password'"
              name="password"
              [(ngModel)]="password"
              placeholder="Minimum 8 characters"
              minlength="8"
              required
            />
            <button
              type="button"
              (click)="showPassword.set(!showPassword())"
            >
              {{ showPassword() ? 'Hide' : 'Show' }}
            </button>
          </div>

          <p class="error" *ngIf="errorMessage()">
            {{ errorMessage() }}
          </p>

          <button class="submit-btn" type="submit" [disabled]="loading()">
            {{ loading() ? 'Creating Account...' : 'Register' }}
          </button>
        </form>

        <p class="login-link">
          Already have an account?
          <a routerLink="/login">Login</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: linear-gradient(135deg, #101c35, #173b59, #176b70);
      font-family: Arial, sans-serif;
    }

    .auth-card {
      width: 100%;
      max-width: 420px;
      padding: 38px;
      border-radius: 18px;
      background: #fff;
      box-shadow: 0 20px 50px rgba(0,0,0,.25);
    }

    h1 { color: #172b49; margin-bottom: 8px; }
    .auth-card > p { color: #64748b; margin-bottom: 25px; }

    label {
      display: block;
      margin: 18px 0 8px;
      color: #26364d;
      font-weight: 600;
    }

    input {
      width: 100%;
      box-sizing: border-box;
      padding: 13px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      outline: none;
      font-size: 14px;
    }

    input:focus { border-color: #168b91; }

    .password-field { position: relative; }
    .password-field input { padding-right: 65px; }

    .password-field button {
      position: absolute;
      right: 10px;
      top: 10px;
      border: 0;
      background: transparent;
      color: #087f83;
      cursor: pointer;
    }

    .submit-btn {
      width: 100%;
      margin-top: 25px;
      padding: 14px;
      border: 0;
      border-radius: 8px;
      background: #087f83;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }

    .submit-btn:disabled { opacity: .6; cursor: not-allowed; }
    .error { color: #dc2626; font-size: 14px; margin-top: 12px; }
    .login-link { text-align: center; margin-top: 24px; }
    a { color: #087f83; font-weight: 600; text-decoration: none; }
  `]
})
export class RegisterComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  fullName = '';
  email = '';
  password = '';

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal('');

  register(): void {
    this.errorMessage.set('');

    if (!this.fullName.trim() || !this.email.trim() || !this.password) {
      this.errorMessage.set('Please fill in all required fields.');
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage.set('Password must contain at least 8 characters.');
      return;
    }

    this.loading.set(true);

    this.authService.register({
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/achievements']);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorMessage.set(
          error?.error?.message ?? 'Registration failed. Please try again.'
        );
      }
    });
  }
}