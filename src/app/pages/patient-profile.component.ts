import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-patient-profile',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <main class="profile-page" dir="rtl">
      <button class="back-btn" type="button" (click)="goBack()">
        بازگشت به فهرست مراجعان
      </button>

      <div *ngIf="loading" class="message">در حال بارگذاری پروفایل...</div>
      <div *ngIf="error" class="error">{{ error }}</div>

      <ng-container *ngIf="!loading && patient">
        <section class="profile-card">
          <div class="profile-heading">
            <div class="avatar">{{ patient.full_name?.charAt(0) || 'م' }}</div>
            <div>
              <h1>{{ patient.full_name }}</h1>
              <p>پروفایل مراجعه‌کننده</p>
            </div>
          </div>

          <div class="info-grid">
            <div class="info-item">
              <span>شماره تماس</span>
              <strong>{{ patient.phone || 'ثبت نشده' }}</strong>
            </div>
            <div class="info-item">
              <span>ایمیل</span>
              <strong>{{ patient.email || 'ثبت نشده' }}</strong>
            </div>
          </div>

          <div class="notes">
            <h2>یادداشت‌ها</h2>
            <p>{{ patient.notes || 'یادداشتی برای این مراجعه‌کننده ثبت نشده است.' }}</p>
          </div>
        </section>

        <section class="history-card">
          <div class="section-heading">
            <h2>تاریخچه نوبت‌ها</h2>
            <span>{{ appointments.length }} نوبت</span>
          </div>

          <div *ngIf="appointments.length === 0" class="empty">
            هنوز نوبتی برای این مراجعه‌کننده ثبت نشده است.
          </div>

          <div class="appointment-list" *ngIf="appointments.length > 0">
            <article class="appointment-item" *ngFor="let appointment of appointments">
              <div class="appointment-date">
                <strong>{{ formatDate(appointment.start_at) }}</strong>
                <span>{{ formatTime(appointment.start_at) }}</span>
              </div>

              <div class="appointment-details">
                <strong>{{ doctorName(appointment.doctor_id) }}</strong>
                <span>{{ serviceName(appointment.service_id) }}</span>
                <small *ngIf="appointment.notes">{{ appointment.notes }}</small>
              </div>

              <span class="status" [class.cancelled]="appointment.status === 'cancelled'"
                [class.completed]="appointment.status === 'completed'">
                {{ statusLabel(appointment.status) }}
              </span>
            </article>
          </div>
        </section>
      </ng-container>
    </main>
  `,
  styles: [`
    * { box-sizing: border-box; }

    .profile-page {
      max-width: 1100px;
      margin: 0 auto;
      padding: 28px;
      color: #43546a;
      font-family: inherit;
    }

    .back-btn {
      border: 0;
      background: #eaf2fa;
      color: #527da8;
      padding: 11px 18px;
      border-radius: 12px;
      cursor: pointer;
      margin-bottom: 20px;
      font: inherit;
    }

    .profile-card, .history-card {
      background: white;
      border: 1px solid #f8e8ee;
      border-radius: 20px;
      padding: 24px;
      margin-bottom: 22px;
      box-shadow: 0 8px 24px rgba(115,155,196,.06);
    }

    .profile-heading {
      display: flex;
      align-items: center;
      gap: 16px;
      padding-bottom: 22px;
      border-bottom: 1px solid #f3e8ed;
    }

    .avatar {
      width: 62px;
      height: 62px;
      border-radius: 18px;
      background: #f8e8ee;
      color: #c77f99;
      display: grid;
      place-items: center;
      font-size: 25px;
      font-weight: bold;
    }

    h1 { margin: 0 0 7px; font-size: 23px; }
    h2 { margin: 0; font-size: 18px; }
    .profile-heading p { margin: 0; color: #8b9bad; }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      padding: 22px 0;
    }

    .info-item {
      background: #f7faff;
      border: 1px solid #e6eef7;
      border-radius: 13px;
      padding: 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-wrap: anywhere;
    }

    .info-item span, .appointment-details span {
      color: #8b9bad;
      font-size: 13px;
    }

    .notes {
      background: #fff8fa;
      border: 1px solid #f8e8ee;
      border-radius: 13px;
      padding: 17px;
    }

    .notes p {
      margin: 12px 0 0;
      line-height: 1.9;
      white-space: pre-wrap;
    }

    .section-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
    }

    .section-heading span {
      color: #739bc4;
      background: #eaf2fa;
      padding: 7px 12px;
      border-radius: 20px;
      font-size: 13px;
    }

    .appointment-list { display: grid; gap: 12px; }

    .appointment-item {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr) auto;
      align-items: center;
      gap: 16px;
      border: 1px solid #e8eef5;
      border-radius: 14px;
      padding: 15px;
    }

    .appointment-date, .appointment-details {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    .appointment-date span { color: #739bc4; font-size: 13px; }
    .appointment-details small { color: #8b9bad; }

    .status {
      background: #eaf2fa;
      color: #527da8;
      padding: 7px 12px;
      border-radius: 20px;
      font-size: 12px;
      white-space: nowrap;
    }

    .status.cancelled {
      background: #fff0f2;
      color: #c65f7b;
    }

    .status.completed {
      background: #f8e8ee;
      color: #b66f89;
    }

    .empty, .message {
      text-align: center;
      padding: 30px;
      color: #8b9bad;
    }

    .error {
      background: #fff0f2;
      color: #c65f7b;
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 18px;
    }

    @media (max-width: 650px) {
      .profile-page { padding: 14px; }
      .profile-card, .history-card { padding: 16px; }
      .info-grid { grid-template-columns: 1fr; }
      .appointment-item {
        grid-template-columns: 1fr;
        gap: 10px;
      }
    }
  `]
})
export class PatientProfileComponent implements OnInit {
  patient: any = null;
  appointments: any[] = [];
  doctors: any[] = [];
  services: any[] = [];
  loading = true;
  error = '';
  patientId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService
  ) {}

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.patientId) {
      this.error = 'شناسه مراجعه‌کننده معتبر نیست.';
      this.loading = false;
      return;
    }
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.error = '';

    this.api.get<any[]>('/patients').subscribe({
      next: patients => {
        this.patient = patients.find(item => item.id === this.patientId) || null;

        if (!this.patient) {
          this.error = 'مراجعه‌کننده موردنظر پیدا نشد.';
          this.loading = false;
          return;
        }

        this.loadRelatedData();
      },
      error: () => {
        this.error = 'بارگذاری اطلاعات مراجعه‌کننده ناموفق بود.';
        this.loading = false;
      }
    });
  }

  loadRelatedData(): void {
    let completed = 0;
    const finish = () => {
      completed++;
      if (completed === 3) {
        this.appointments = this.appointments
          .filter(item => item.patient_id === this.patientId)
          .sort((a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime());
        this.loading = false;
      }
    };

    this.api.get<any[]>('/appointments').subscribe({
      next: data => { this.appointments = data || []; finish(); },
      error: () => { this.error = 'بارگذاری تاریخچه نوبت‌ها ناموفق بود.'; finish(); }
    });

    this.api.get<any[]>('/doctors').subscribe({
      next: data => { this.doctors = data || []; finish(); },
      error: () => finish()
    });

    this.api.get<any[]>('/services').subscribe({
      next: data => { this.services = data || []; finish(); },
      error: () => finish()
    });
  }

  doctorName(id: string): string {
    return this.doctors.find(item => item.id === id)?.full_name || 'پزشک ثبت‌شده';
  }

  serviceName(id: string): string {
    return this.services.find(item => item.id === id)?.name || 'خدمت ثبت‌شده';
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'در انتظار تأیید',
      confirmed: 'تأیید شده',
      cancelled: 'لغو شده',
      completed: 'تکمیل شده'
    };
    return labels[status] || status || 'نامشخص';
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeZone: 'Asia/Tehran'
    }).format(new Date(value));
  }

  formatTime(value: string): string {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Tehran'
    }).format(new Date(value));
  }

  goBack(): void {
    this.router.navigate(['/patients']);
  }
}
