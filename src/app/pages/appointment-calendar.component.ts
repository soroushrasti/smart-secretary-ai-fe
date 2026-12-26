import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-appointment-calendar',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule],
  template: `
    <main class="page" dir="rtl">
      <header class="page-header">
        <div>
          <h1>تقویم نوبت‌ها</h1>
          <p>مدیریت، ثبت و پیگیری نوبت‌های کلینیک</p>
        </div>
        <button class="secondary" type="button" (click)="loadAppointments()">به‌روزرسانی</button>
      </header>

      <section class="panel">
        <h2>{{ editingAppointment ? 'تغییر زمان نوبت' : 'ثبت نوبت جدید' }}</h2>

        <form (ngSubmit)="submitAppointment()">
          <div class="form-grid">
            <label>
              مراجعه‌کننده
<select name="patient" [(ngModel)]="form.patient_id"
  [disabled]="!!editingAppointment" required>
                  <option *ngFor="let p of patients" [value]="p.id">
                  {{ p.full_name }} - {{ p.phone }}
                </option>
              </select>
            </label>

            <label>
              پزشک
              <select name="doctor" [(ngModel)]="form.doctor_id"
  (ngModelChange)="loadAvailability()" [disabled]="!!editingAppointment" required>
                <option value="">انتخاب پزشک</option>
                <option *ngFor="let d of doctors" [value]="d.id">
                  {{ d.full_name }} - {{ d.specialty }}
                </option>
              </select>
            </label>

            <label>
              خدمت
              <select name="service" [(ngModel)]="form.service_id"
  (ngModelChange)="loadAvailability()" [disabled]="!!editingAppointment" required>
                <option value="">انتخاب خدمت</option>
                <option *ngFor="let s of services" [value]="s.id">
                  {{ s.name }} ({{ s.duration_minutes }} دقیقه)
                </option>
              </select>
            </label>

            <label>
              تاریخ نوبت
              <input type="date" name="day" [(ngModel)]="selectedDate"
                (ngModelChange)="loadAvailability()" [min]="today" required>
            </label>
          </div>

          <div class="slots-area">
            <h3>ساعت‌های آزاد</h3>

            <p *ngIf="availabilityLoading" class="muted">در حال دریافت ساعت‌های آزاد...</p>

            <p *ngIf="!availabilityLoading && !form.doctor_id"
              class="muted">ابتدا پزشک را انتخاب کنید.</p>

            <p *ngIf="!availabilityLoading && form.doctor_id && !form.service_id"
              class="muted">خدمت موردنظر را انتخاب کنید.</p>

            <p *ngIf="!availabilityLoading && form.doctor_id && form.service_id && !slots.length"
              class="muted">برای این تاریخ ساعت آزادی وجود ندارد.</p>

            <div class="slot-list" *ngIf="slots.length">
              <button
                type="button"
                *ngFor="let slot of slots"
                [class.selected]="selectedSlot === slot.start_at"
                (click)="selectedSlot = slot.start_at">
                {{ formatTime(slot.start_at) }}
              </button>
            </div>
          </div>

          <label class="notes-field">
            توضیحات
            <textarea name="notes" [(ngModel)]="form.notes"
              placeholder="توضیحات اختیاری درباره نوبت"></textarea>
          </label>

          <div class="form-actions">
            <button type="submit" [disabled]="saving || !canSubmit()">
              {{ saving ? 'در حال ثبت...' : editingAppointment ? 'ذخیره زمان جدید' : 'ثبت نوبت' }}
            </button>
            <button *ngIf="editingAppointment" type="button" class="secondary"
              (click)="cancelEditing()">انصراف از تغییر زمان</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <div class="toolbar">
          <div>
            <h2>نوبت‌های روز</h2>
            <p class="muted">{{ selectedDate }}</p>
          </div>
          <div class="date-actions">
            <button type="button" class="secondary" (click)="changeDay(-1)">روز قبل</button>
            <button type="button" class="secondary" (click)="goToday()">امروز</button>
            <button type="button" class="secondary" (click)="changeDay(1)">روز بعد</button>
          </div>
        </div>

        <p *ngIf="appointmentsLoading" class="muted">در حال بارگذاری نوبت‌ها...</p>

        <p *ngIf="!appointmentsLoading && !dayAppointments.length" class="empty">
          برای این روز نوبتی ثبت نشده است.
        </p>

        <div class="appointment-list">
          <article class="appointment-card" *ngFor="let item of dayAppointments">
            <div class="appointment-info">
              <strong>{{ patientName(item.patient_id) }}</strong>
              <span>پزشک: {{ doctorName(item.doctor_id) }}</span>
              <span>خدمت: {{ serviceName(item.service_id) }}</span>
              <span>{{ formatTime(item.start_at) }} تا {{ formatTime(item.end_at) }}</span>
              <span class="status" [class.cancelled]="item.status === 'cancelled'">
                {{ statusLabel(item.status) }}
              </span>
            </div>

            <div class="card-actions" *ngIf="item.status !== 'cancelled'">
              <button type="button" class="edit-btn" (click)="startReschedule(item)">
                تغییر زمان
              </button>
              <button type="button" class="danger" (click)="cancelAppointment(item.id)">
                لغو نوبت
              </button>
            </div>
          </article>
        </div>
      </section>

      <div class="alert" *ngIf="error">{{ error }}</div>
      <div class="success" *ngIf="success">{{ success }}</div>
    </main>
  `,
  styles: [`
    :host { display:block; color:#45566D; }
    .page { max-width:1200px; margin:auto; padding:24px; }
    .page-header,.toolbar { display:flex; justify-content:space-between; align-items:center; gap:16px; }
    h1 { margin:0 0 8px; color:#45566D; font-size:26px; }
    h2 { margin:0 0 18px; font-size:19px; }
    h3 { font-size:15px; margin:0 0 12px; }
    p { margin:6px 0; }
    .page-header p,.muted { color:#8292A5; font-size:13px; }
    .panel { background:#fff; border:1px solid #F8E8EE; border-radius:16px; padding:22px; margin:20px 0; box-shadow:0 3px 12px rgba(115,155,196,.06); }
    .form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
    label { display:flex; flex-direction:column; gap:8px; font-size:14px; }
    input,select,textarea { width:100%; box-sizing:border-box; padding:11px 13px; border:1px solid #DCE7F2; border-radius:9px; background:#fff; color:#45566D; font:inherit; }
    input:focus,select:focus,textarea:focus { outline:none; border-color:#A9C5E0; box-shadow:0 0 0 3px rgba(169,197,224,.18); }
    textarea { min-height:75px; resize:vertical; }
    .notes-field { margin-top:16px; }
    .slots-area { margin-top:22px; padding:16px; background:#F8FAFD; border-radius:12px; }
    .slot-list { display:flex; flex-wrap:wrap; gap:9px; }
    button { border:0; border-radius:9px; padding:10px 15px; background:#739BC4; color:white; cursor:pointer; font:inherit; }
    button:disabled { opacity:.5; cursor:not-allowed; }
    .slot-list button { background:#EAF2FA; color:#45566D; border:1px solid #DCE7F2; }
    .slot-list button.selected { background:#739BC4; color:#fff; border-color:#739BC4; }
    .secondary { background:#A9C5E0; color:#34495E; }
    .edit-btn { background:#E8AFC1; }
    .danger { background:#D98B9B; }
    .form-actions,.date-actions,.card-actions { display:flex; flex-wrap:wrap; gap:9px; }
    .form-actions { margin-top:18px; }
    .date-actions button { padding:8px 12px; font-size:13px; }
    .appointment-list { display:grid; gap:12px; margin-top:16px; }
    .appointment-card { display:flex; justify-content:space-between; align-items:center; gap:16px; padding:16px; border:1px solid #F8E8EE; border-radius:12px; background:#FFFDFE; }
    .appointment-info { display:flex; flex-direction:column; gap:7px; font-size:13px; }
    .appointment-info strong { font-size:15px; }
    .status { color:#739BC4; font-weight:600; }
    .status.cancelled { color:#C65F7B; }
    .empty { padding:22px; text-align:center; color:#8292A5; background:#F8FAFD; border-radius:10px; }
    .alert,.success { padding:12px 15px; border-radius:9px; margin:12px 0; }
    .alert { color:#C65F7B; background:#FFF1F4; }
    .success { color:#527B9F; background:#EEF5FB; }
    @media(max-width:700px) {
      .page { padding:14px; }
      .form-grid { grid-template-columns:1fr; }
      .page-header,.toolbar,.appointment-card { align-items:stretch; flex-direction:column; }
      .date-actions button { flex:1; }
    }
  `]
})
export class AppointmentCalendarComponent implements OnInit {
  patients: any[] = [];
  doctors: any[] = [];
  services: any[] = [];
  appointments: any[] = [];
  slots: any[] = [];

  clinicTimezone = 'Asia/Tehran';
  today = this.localDate(new Date());
  selectedDate = this.today;
  selectedSlot = '';
  availabilityLoading = false;
  appointmentsLoading = false;
  saving = false;
  error = '';
  success = '';
  editingAppointment: any = null;
  

  form: any = {
    patient_id: '',
    doctor_id: '',
    service_id: '',
    notes: ''
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadReferenceData();
    this.loadAppointments();
  }

  get dayAppointments(): any[] {
    return this.appointments
      .filter(item => this.localDate(new Date(item.start_at)) === this.selectedDate)
      .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
  }

  loadReferenceData(): void {
    this.api.get<any[]>('/patients').subscribe({
      next: data => this.patients = data || [],
      error: () => this.error = 'دریافت فهرست مراجعه‌کنندگان ناموفق بود.'
    });

    this.api.get<any[]>('/doctors').subscribe({
      next: data => this.doctors = (data || []).filter(x => x.is_active),
      error: () => this.error = 'دریافت فهرست پزشکان ناموفق بود.'
    });

    this.api.get<any[]>('/services').subscribe({
      next: data => this.services = (data || []).filter(x => x.is_active),
      error: () => this.error = 'دریافت فهرست خدمات ناموفق بود.'
    });
  }

  loadAppointments(): void {
    this.appointmentsLoading = true;
    this.api.get<any[]>('/appointments').subscribe({
      next: data => {
        this.appointments = data || [];
        this.appointmentsLoading = false;
      },
      error: () => {
        this.error = 'بارگذاری نوبت‌ها ناموفق بود.';
        this.appointmentsLoading = false;
      }
    });
  }

  loadAvailability(): void {
    this.selectedSlot = '';
    this.slots = [];
    if (!this.form.doctor_id || !this.form.service_id || !this.selectedDate) return;

    this.availabilityLoading = true;
    const query = `?doctor_id=${encodeURIComponent(this.form.doctor_id)}&service_id=${encodeURIComponent(this.form.service_id)}&day=${encodeURIComponent(this.selectedDate)}`;

    this.api.get<any>(`/availability${query}`).subscribe({
      next: result => {
        const previousToday = this.today;
this.clinicTimezone = result?.timezone || 'Asia/Tehran';
this.today = this.localDate(new Date());

if (!this.editingAppointment && this.selectedDate === previousToday) {
  this.selectedDate = this.today;
}

this.slots = result?.slots || [];
this.availabilityLoading = false;
      },
      error: err => {
        this.error = err?.error?.detail || 'دریافت ساعت‌های آزاد ناموفق بود.';
        this.availabilityLoading = false;
      }
    });
  }

  canSubmit(): boolean {
    return !!this.form.patient_id &&
      !!this.form.doctor_id &&
      !!this.form.service_id &&
      !!this.selectedSlot &&
      !this.availabilityLoading;
  }

  submitAppointment(): void {
    if (!this.canSubmit() || this.saving) return;

    this.error = '';
    this.success = '';
    this.saving = true;

    if (this.editingAppointment) {
      this.api.post(`/appointments/${this.editingAppointment.id}/reschedule`, {
        start_at: this.selectedSlot
      }).subscribe({
        next: () => this.finishSave('زمان نوبت با موفقیت تغییر کرد.'),
        error: err => this.failSave(err, 'تغییر زمان نوبت ناموفق بود.')
      });
      return;
    }

    this.api.post('/appointments', {
      patient_id: this.form.patient_id,
      doctor_id: this.form.doctor_id,
      service_id: this.form.service_id,
      start_at: this.selectedSlot,
      notes: this.form.notes || ''
    }).subscribe({
      next: () => {
        this.finishSave('نوبت با موفقیت ثبت شد.');
        this.form = { patient_id: '', doctor_id: '', service_id: '', notes: '' };
        this.selectedSlot = '';
        this.slots = [];
      },
      error: err => this.failSave(err, 'ثبت نوبت ناموفق بود.')
    });
  }

  finishSave(message: string): void {
    this.saving = false;
    this.success = message;
    this.editingAppointment = null;
    this.loadAppointments();
    this.loadAvailability();
  }

  failSave(err: any, fallback: string): void {
    this.saving = false;
    this.error = err?.error?.detail || fallback;
  }

  startReschedule(item: any): void {
    this.editingAppointment = item;
    this.form = {
      patient_id: item.patient_id,
      doctor_id: item.doctor_id,
      service_id: item.service_id,
      notes: item.notes || ''
    };
    this.selectedDate = this.localDate(new Date(item.start_at));
    this.selectedSlot = '';
    this.loadAvailability();
    this.error = '';
    this.success = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEditing(): void {
    this.editingAppointment = null;
    this.form = { patient_id: '', doctor_id: '', service_id: '', notes: '' };
    this.selectedSlot = '';
    this.slots = [];
  }

  cancelAppointment(id: string): void {
    if (!confirm('از لغو این نوبت مطمئن هستید؟')) return;

    this.error = '';
    this.success = '';
    this.api.patch(`/appointments/${id}/cancel`).subscribe({
      next: () => {
        this.success = 'نوبت لغو شد.';
        this.loadAppointments();
        this.loadAvailability();
      },
      error: err => this.error = err?.error?.detail || 'لغو نوبت ناموفق بود.'
    });
  }

  changeDay(amount: number): void {
    const date = new Date(`${this.selectedDate}T12:00:00`);
    date.setDate(date.getDate() + amount);
    this.selectedDate = this.localDate(date);
    this.loadAvailability();
  }

  goToday(): void {
    this.selectedDate = this.today;
    this.loadAvailability();
  }

  localDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: this.clinicTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find(part => part.type === type)?.value || '';

  return `${get('year')}-${get('month')}-${get('day')}`;
}

formatTime(value: string): string {
  return new Date(value).toLocaleTimeString('fa-IR', {
    timeZone: this.clinicTimezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

  patientName(id: string): string {
    return this.patients.find(x => x.id === id)?.full_name || 'مراجعه‌کننده';
  }

  doctorName(id: string): string {
    return this.doctors.find(x => x.id === id)?.full_name || 'پزشک';
  }

  serviceName(id: string): string {
    return this.services.find(x => x.id === id)?.name || 'خدمت';
  }

  statusLabel(status: string): string {
    const labels: any = {
      confirmed: 'تأییدشده',
      pending: 'در انتظار',
      cancelled: 'لغوشده'
    };
    return labels[status] || status || 'نامشخص';
  }
}
