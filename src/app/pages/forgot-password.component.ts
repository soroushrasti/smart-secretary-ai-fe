import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <div class="page-wrap">
      <form class="panel" (ngSubmit)="submit()">
        <h1>فراموشی رمز عبور</h1>
        <p class="hint">شناسه کلینیک و ایمیل حساب خود را وارد کنید تا در صورت وجود حساب، لینک بازیابی برایتان ارسال شود.</p>

        <label>شناسه کلینیک</label>
        <input name="tenant_slug" [(ngModel)]="tenantSlug" required>

        <label>ایمیل</label>
        <input name="email" type="email" [(ngModel)]="email" required email>

        <p class="error" *ngIf="error">{{error}}</p>
        <p class="success" *ngIf="success">{{success}}</p>

        <button type="submit" [disabled]="loading || !email.trim() || !tenantSlug.trim()">
          {{loading ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}}
        </button>

        <a routerLink="/login" [queryParams]="{tenant_slug: tenantSlug}">بازگشت به ورود</a>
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
export class ForgotPasswordComponent {
  tenantSlug = 'demo-clinic';
  email = '';
  loading = false;
  error = '';
  success = '';

  constructor(
    private api: ApiService,
    private route: ActivatedRoute
  ) {
    this.tenantSlug =
      this.route.snapshot.queryParamMap.get('tenant_slug') || 'demo-clinic';
  }

  submit() {
    if (this.loading || !this.email.trim() || !this.tenantSlug.trim()) return;

    this.loading = true;
    this.error = '';
    this.success = '';

    this.api.post('/auth/forgot-password', {
      email: this.email.trim(),
      tenant_slug: this.tenantSlug.trim()
    }).subscribe({
      next: () => {
        this.success = 'اگر حسابی با این مشخصات وجود داشته باشد، ایمیل بازیابی برای آن ارسال خواهد شد.';
        this.loading = false;
      },
      error: () => {
        this.error = 'در حال حاضر امکان ثبت درخواست وجود ندارد. لطفاً دوباره تلاش کنید.';
        this.loading = false;
      }
    });
  }
}
