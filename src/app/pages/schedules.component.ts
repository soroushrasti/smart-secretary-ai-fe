import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, FormsModule],
  template: `
    <main class="schedule-page" dir="rtl">
      <header class="page-header">
        <div>
          <h1>برنامه کاری پزشکان</h1>
          <p>مدیریت روزها و ساعت‌های حضور پزشکان در کلینیک</p>
        </div>
      </header>

      <section class="panel">
        <div class="section-heading">
          <h2>تعریف ساعت کاری هفتگی</h2>
          <span class="section-hint">برنامه جدید</span>
        </div>

        <form (ngSubmit)="save()" #scheduleForm="ngForm">
          <div class="form-grid">
            <label>
              پزشک
              <select name="doctor" [(ngModel)]="form.doctor_id" required>
                <option value="">انتخاب پزشک</option>
                <option *ngFor="let d of doctors" [value]="d.id">
                  {{ d.full_name }}
                </option>
              </select>
            </label>

            <label>
              روز هفته
              <select name="weekday" [(ngModel)]="form.weekday" required>
                <option *ngFor="let d of weekdays; let i = index" [ngValue]="i">
                  {{ d }}
                </option>
              </select>
            </label>

            <label>
              ساعت شروع
              <input name="start" type="time" [(ngModel)]="form.start_time" required>
            </label>

            <label>
              ساعت پایان
              <input name="end" type="time" [(ngModel)]="form.end_time" required>
            </label>

            <label>
              مدت هر نوبت (دقیقه)
              <input name="slot" type="number" min="5" max="240"
                [(ngModel)]="form.slot_minutes" required>
            </label>
          </div>

          <button class="primary-btn" type="submit"
            [disabled]="saving || !scheduleForm.valid">
            {{ saving ? 'در حال ثبت...' : 'ثبت برنامه کاری' }}
          </button>
        </form>
      </section>

      <section class="panel">
        <div class="section-heading">
          <div>
            <h2>برنامه‌های ثبت‌شده</h2>
            <p class="section-hint">وضعیت برنامه‌ها را از همین بخش تغییر بده.</p>
          </div>
          <span class="count">{{ schedules.length }} برنامه</span>
        </div>

        <div class="empty-state" *ngIf="!schedules.length">
          هنوز برنامه کاری ثبت نشده است.
        </div>

        <div class="table-wrap" *ngIf="schedules.length">
          <table>
            <thead>
              <tr>
                <th>پزشک</th>
                <th>روز</th>
                <th>از ساعت</th>
                <th>تا ساعت</th>
                <th>مدت نوبت</th>
                <th>وضعیت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of schedules">
                <td>{{ doctorName(s.doctor_id) }}</td>
                <td>{{ weekdays[s.weekday] }}</td>
                <td>{{ s.start_time }}</td>
                <td>{{ s.end_time }}</td>
                <td>{{ s.slot_minutes }} دقیقه</td>
                <td>
                  <span class="status"
                    [class.active]="s.is_active"
                    [class.inactive]="!s.is_active">
                    {{ s.is_active ? 'فعال' : 'غیرفعال' }}
                  </span>
                </td>
                <td>
                  <button type="button"
                    class="toggle-btn"
                    [class.enable-btn]="!s.is_active"
                    [class.disable-btn]="s.is_active"
                    [disabled]="!!toggling[s.id]"
                    (click)="toggleStatus(s)">
                    {{ toggling[s.id] ? 'در حال انجام...' :
                      (s.is_active ? 'غیرفعال کردن' : 'فعال کردن') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <p class="message success" *ngIf="success">{{ success }}</p>
      <p class="message error" *ngIf="error">{{ error }}</p>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      font-family: inherit;
      color: #34445a;
    }

    .schedule-page {
      width: 100%;
      box-sizing: border-box;
      padding: 8px;
    }

    .page-header {
      margin-bottom: 22px;
    }

    h1 {
      margin: 0 0 8px;
      color: #34445a;
      font-size: 25px;
      font-weight: 750;
    }

    .page-header p,
    .section-hint {
      margin: 0;
      color: #8795a8;
      font-size: 13px;
    }

    .panel {
      background: #fff;
      border: 1px solid #F8E8EE;
      border-radius: 17px;
      padding: 22px;
      margin: 18px 0;
      box-shadow: 0 5px 20px rgba(115, 155, 196, .06);
    }

    .section-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
    }

    h2 {
      margin: 0 0 7px;
      color: #46566b;
      font-size: 17px;
      font-weight: 700;
    }

    .count {
      background: #EAF2FA;
      color: #6386aa;
      border-radius: 20px;
      padding: 7px 12px;
      font-size: 12px;
      white-space: nowrap;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 8px;
      color: #64748b;
      font-size: 13px;
      font-weight: 600;
    }

    input, select {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      padding: 11px 12px;
      border: 1px solid #DCE7F2;
      border-radius: 10px;
      background: #fff;
      color: #46566b;
      font: inherit;
      outline: none;
    }

    input:focus, select:focus {
      border-color: #A9C5E0;
      box-shadow: 0 0 0 3px rgba(169, 197, 224, .18);
    }

    button {
      border: 0;
      border-radius: 10px;
      padding: 10px 15px;
      font: inherit;
      font-size: 13px;
      font-weight: 650;
      cursor: pointer;
      transition: opacity .2s, transform .2s;
    }

    button:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    button:disabled {
      opacity: .55;
      cursor: not-allowed;
    }

    .primary-btn {
      background: #739BC4;
      color: white;
      padding: 12px 22px;
    }

    .table-wrap {
      width: 100%;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      white-space: nowrap;
    }

    th, td {
      text-align: right;
      padding: 13px 12px;
      border-bottom: 1px solid #edf1f6;
      font-size: 13px;
    }

    th {
      background: #EAF2FA;
      color: #647d98;
      font-weight: 700;
    }

    tbody tr:hover {
      background: #FFF7FA;
    }

    .status {
      display: inline-block;
      padding: 6px 11px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
    }

    .status.active {
      background: #e8f1fa;
      color: #6386aa;
    }

    .status.inactive {
      background: #fbeaf0;
      color: #bd7189;
    }

    .toggle-btn {
      min-width: 112px;
    }

    .disable-btn {
      background: #f7e5ec;
      color: #b96f86;
    }

    .enable-btn {
      background: #e5eff9;
      color: #6386aa;
    }

    .empty-state {
      padding: 28px;
      text-align: center;
      color: #8b9aae;
      background: #f8fafc;
      border-radius: 12px;
      font-size: 13px;
    }

    .message {
      padding: 12px 15px;
      border-radius: 10px;
      font-size: 13px;
    }

    .success {
      color: #6386aa;
      background: #eaf2fa;
    }

    .error {
      color: #C65F7B;
      background: #fff0f3;
    }

    @media (max-width: 600px) {
      .schedule-page {
        padding: 2px;
      }

      .panel {
        padding: 15px;
      }

      h1 {
        font-size: 21px;
      }

      .section-heading {
        align-items: flex-start;
      }
    }
  `]
})
export class SchedulesComponent implements OnInit {
  doctors: any[] = [];
  schedules: any[] = [];
  error = '';
  success = '';
  saving = false;
  toggling: Record<string, boolean> = {};

  weekdays = ['دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه', 'یکشنبه'];

  form: any = {
    doctor_id: '',
    weekday: 0,
    start_time: '09:00',
    end_time: '17:00',
    slot_minutes: 30
  };

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.load();
    this.api.get<any[]>('/doctors').subscribe({
      next: x => this.doctors = x,
      error: () => this.error = 'دریافت فهرست پزشکان ناموفق بود.'
    });
  }

  load() {
    this.api.get<any[]>('/schedules').subscribe({
      next: x => this.schedules = x,
      error: () => this.error = 'دریافت برنامه‌های کاری ناموفق بود.'
    });
  }

  doctorName(id: string) {
    return this.doctors.find(x => x.id === id)?.full_name || id;
  }

  save() {
    this.error = '';
    this.success = '';

    if (this.form.end_time <= this.form.start_time) {
      this.error = 'ساعت پایان باید بعد از ساعت شروع باشد.';
      return;
    }

    this.saving = true;
    this.api.post('/schedules', this.form).subscribe({
      next: () => {
        this.saving = false;
        this.success = 'برنامه کاری با موفقیت ثبت شد.';
        this.load();
      },
      error: e => {
        this.saving = false;
        this.error = e.error?.detail || 'خطا در ثبت برنامه کاری.';
      }
    });
  }

  toggleStatus(schedule: any) {
    this.error = '';
    this.success = '';
    this.toggling[schedule.id] = true;

    const newStatus = !schedule.is_active;

    this.api.patch(`/schedules/${schedule.id}/status`, {
      is_active: newStatus
    }).subscribe({
      next: updated => {
        schedule.is_active = updated.is_active;
        this.toggling[schedule.id] = false;
        this.success = newStatus
          ? 'برنامه کاری دوباره فعال شد.'
          : 'برنامه کاری غیرفعال شد.';
        this.load();
      },
      error: e => {
        this.toggling[schedule.id] = false;
        this.error = e.error?.detail || 'تغییر وضعیت برنامه کاری ناموفق بود.';
      }
    });
  }
}
