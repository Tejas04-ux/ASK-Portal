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

          <label>Full Name *</label>
          <input type="text" name="fullName" [(ngModel)]="fullName"
            maxlength="150" placeholder="Enter your full name" required />

          <label>University ID *</label>
          <input type="text" name="universityId" [(ngModel)]="universityId"
            maxlength="50" placeholder="Enter university ID" required />

          <label>Enrollment Number *</label>
          <input type="text" name="enrollmentNumber" [(ngModel)]="enrollmentNumber"
            maxlength="50" placeholder="Enter enrollment number" required />

          <label>Official Email Address *</label>
          <input type="email" name="email" [(ngModel)]="email"
            maxlength="255" placeholder="Enter official email" required />

          <label>Program *</label>
          <input type="text" name="program" [(ngModel)]="program"
            maxlength="100" placeholder="e.g. BSc Computer Science" required />

          <label>Admission Year *</label>
          <input type="number" name="admissionYear" [(ngModel)]="admissionYear"
            min="2000" max="2100" required />

          <label>Graduation Year *</label>
          <input type="number" name="graduationYear" [(ngModel)]="graduationYear"
            min="2000" max="2105" required />

          <label>Academic Year *</label>
          <select name="academicYear" [(ngModel)]="academicYear" required>
            <option [ngValue]="null" disabled>Select academic year</option>
            <option [ngValue]="1">1st Year</option>
            <option [ngValue]="2">2nd Year</option>
            <option [ngValue]="3">3rd Year</option>
            <option [ngValue]="4">4th Year</option>
            <option [ngValue]="5">5th Year</option>
            <option [ngValue]="6">6th Year</option>
          </select>

          <label>Semester *</label>
          <select name="semester" [(ngModel)]="semester" required>
            <option [ngValue]="null" disabled>Select semester</option>
            <option [ngValue]="1">Semester 1</option>
            <option [ngValue]="2">Semester 2</option>
            <option [ngValue]="3">Semester 3</option>
            <option [ngValue]="4">Semester 4</option>
            <option [ngValue]="5">Semester 5</option>
            <option [ngValue]="6">Semester 6</option>
            <option [ngValue]="7">Semester 7</option>
            <option [ngValue]="8">Semester 8</option>
            <option [ngValue]="9">Semester 9</option>
            <option [ngValue]="10">Semester 10</option>
            <option [ngValue]="11">Semester 11</option>
            <option [ngValue]="12">Semester 12</option>
          </select>

          <label>Password *</label>
          <div class="password-field">
            <input
              [type]="showPassword() ? 'text' : 'password'"
              name="password"
              [(ngModel)]="password"
              placeholder="Minimum 8 characters"
              minlength="8"
              required
            />
            <button type="button" (click)="showPassword.set(!showPassword())">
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
      max-width: 480px;
      box-sizing: border-box;
      padding: 38px;
      margin: 20px 0;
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

    input, select {
      width: 100%;
      box-sizing: border-box;
      padding: 13px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      outline: none;
      font-size: 14px;
      background: white;
    }

    input:focus, select:focus { border-color: #168b91; }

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
  universityId = '';
  enrollmentNumber = '';
  program = '';

  admissionYear = 2025;
  graduationYear = 2028;
  academicYear: number | null = null;
  semester: number | null = null;

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal('');

  register(): void {
    this.errorMessage.set('');

    if (
      !this.fullName.trim() ||
      !this.email.trim() ||
      !this.password ||
      !this.universityId.trim() ||
      !this.enrollmentNumber.trim() ||
      !this.program.trim() ||
      this.academicYear === null ||
      this.semester === null
    ) {
      this.errorMessage.set('Please fill in all required fields.');
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage.set('Password must contain at least 8 characters.');
      return;
    }

    if (this.graduationYear < this.admissionYear) {
      this.errorMessage.set('Graduation year cannot be before admission year.');
      return;
    }

    this.loading.set(true);

    this.authService.register({
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password,
      universityId: this.universityId.trim(),
      enrollmentNumber: this.enrollmentNumber.trim(),
      program: this.program.trim(),
      admissionYear: Number(this.admissionYear),
      graduationYear: Number(this.graduationYear),
      academicYear: Number(this.academicYear),
      semester: Number(this.semester)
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