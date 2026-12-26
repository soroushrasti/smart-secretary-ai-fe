import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <div class="page-wrap">
      <form class="panel" (ngSubmit)="submit()">
        <h1>تعیین رمز عبور جدید</h1>
        <p class="hint">رمز عبور جدید خود را وارد و تکرار کنید.</p>

        <label>رمز عبور جدید</label>
        <input
          name="password"
          type="password"
          [(ngModel)]="password"
          minlength="8"
          maxlength="72"
          required
        >

        <label>تکرار رمز عبور</label>
        <input
          name="confirmPassword"
          type="password"
          [(ngModel)]="confirmPassword"
          required
        >

        <p class="error" *ngIf="error">{{error}}</p>
        <p class="success" *ngIf="success">{{success}}</p>

        <button type="submit" [disabled]="loading || !token || !password || !confirmPassword">
          {{loading ? 'در حال ذخیره...' : 'ثبت رمز جدید'}}
        </button>

        <a routerLink="/login">بازگشت به ورود</a>
      </form>
    </div>
  `,
  styles: [`
    .page-wrap {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #F8E8EE;
      padding: 20px;
      box-sizing: border-box;
    }
    .panel {
      width: min(420px, 90vw);
      background: white;
      padding: 32px;
      border-radius: 18px;
      box-shadow: 0 10px 40px rgba(175, 203, 232, .25);
      display: grid;
      gap: 12px;
      box-sizing: border-box;
    }
    h1 { color: #45566D; margin: 0 0 8px; }
    .hint { color: #718096; line-height: 1.9; margin: 0; }
    label { color: #45566D; }
    input {
      padding: 12px;
      border: 1px solid #DCE7F2;
      border-radius: 8px;
      outline: none;
      font: inherit;
    }
    input:focus { border-color: #A9C5E0; }
    button {
      padding: 13px;
      background: #739BC4;
      color: white;
      border: 0;
      border-radius: 8px;
      cursor: pointer;
      font: inherit;
    }
    button:disabled { opacity: .6; cursor: not-allowed; }
    a { color: #739BC4; text-align: center; text-decoration: none; }
    .error { color: #C65F7B; margin: 0; }
    .success { color: #547A9D; line-height: 1.8; margin: 0; }
  `]
})
export class ResetPasswordComponent {
  token = '';
  password = '';
  confirmPassword = '';
  loading = false;
  error = '';
  success = '';

  constructor(
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      this.error = 'لینک بازیابی نامعتبر است یا توکن آن وجود ندارد.';
    }
  }

  submit() {
    if (this.loading || !this.token) return;

    this.error = '';
    this.success = '';

    if (this.password.length < 8) {
      this.error = 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
      return;
    }

    if (this.password.length > 72) {
      this.error = 'رمز عبور نمی‌تواند بیشتر از ۷۲ کاراکتر باشد.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'رمز عبور و تکرار آن یکسان نیستند.';
      return;
    }

    this.loading = true;

    this.api.post('/auth/reset-password', {
      token: this.token,
      new_password: this.password
    }).subscribe({
      next: () => {
        this.success = 'رمز عبور با موفقیت تغییر کرد. در حال انتقال به صفحه ورود...';
        this.loading = false;
        setTimeout(() => this.router.navigate(['/login']), 1800);
      },
      error: (err) => {
        this.error = err?.error?.detail || 'لینک بازیابی نامعتبر است یا منقضی شده است.';
        this.loading = false;
      }
    });
  }
}
