
import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-workflows',
  standalone: true,
  imports: [NgFor, NgIf, DatePipe, RouterLink],
  template: `
    <div class="workflow-page" dir="rtl">

      <header class="page-header">
        <div>
          <h1>گردش‌کارها</h1>
          <p>نمای کلی فعالیت‌های منشی هوشمند و وضعیت رسیدگی به درخواست‌ها</p>
        </div>
        <button type="button" (click)="loadData()">بروزرسانی اطلاعات</button>
      </header>

      <p class="error" *ngIf="error">{{ error }}</p>

      <div class="stats">
        <div class="stat-card">
          <span>کل وظایف</span>
          <strong>{{ tasks.length }}</strong>
        </div>
        <div class="stat-card">
          <span>در انتظار</span>
          <strong>{{ pendingCount }}</strong>
        </div>
        <div class="stat-card">
          <span>در حال انجام</span>
          <strong>{{ inProgressCount }}</strong>
        </div>
        <div class="stat-card">
          <span>تکمیل‌شده</span>
          <strong>{{ completedCount }}</strong>
        </div>
      </div>

      <section class="panel">
        <div class="section-header">
          <div>
            <h2>وضعیت گفتگوها</h2>
            <p>نمای کلی گفتگوهای ثبت‌شده در کلینیک</p>
          </div>
          <a routerLink="/conversations">مشاهده گفتگوها</a>
        </div>

        <div class="conversation-stats">
          <div>
            <strong>{{ conversations.length }}</strong>
            <span>کل گفتگوها</span>
          </div>
          <div>
            <strong>{{ openConversations }}</strong>
            <span>گفتگوهای باز</span>
          </div>
          <div>
            <strong>{{ humanConversations }}</strong>
            <span>ارجاع‌شده به اپراتور</span>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="section-header">
          <div>
            <h2>آخرین وظایف</h2>
            <p>آخرین فعالیت‌های ثبت‌شده برای پیگیری</p>
          </div>
          <a routerLink="/tasks">مدیریت وظایف</a>
        </div>

        <p *ngIf="loading">در حال دریافت اطلاعات...</p>

        <p *ngIf="!loading && tasks.length === 0">
          هنوز وظیفه‌ای ثبت نشده است.
        </p>

        <div class="table-wrap" *ngIf="tasks.length">
          <table>
            <thead>
              <tr>
                <th>عنوان وظیفه</th>
                <th>اولویت</th>
                <th>وضعیت</th>
                <th>زمان ثبت</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let task of tasks.slice(0, 8)">
                <td>{{ task.title }}</td>
                <td>{{ priorityLabel(task.priority) }}</td>
                <td>
                  <span class="status"
                    [class.pending]="task.status === 'pending'"
                    [class.progress]="task.status === 'in_progress'"
                    [class.completed]="task.status === 'completed'"
                    [class.rejected]="task.status === 'rejected'">
                    {{ statusLabel(task.status) }}
                  </span>
                </td>
                <td>{{ task.created_at | date:'yyyy/MM/dd HH:mm' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

            <section class="panel">
        <div class="section-header">
          <div>
            <h2>تاریخچه اجرای Temporal</h2>
            <p>نمایش اجرای واقعی گردش‌کارهای سیستم</p>
          </div>
          <strong>{{ temporalWorkflows.length }} اجرا</strong>
        </div>

        <p *ngIf="temporalLoading">در حال دریافت تاریخچه اجراها...</p>

        <p class="error" *ngIf="!temporalLoading && temporalError">
          {{ temporalError }}
        </p>

        <p *ngIf="!temporalLoading && !temporalError && temporalWorkflows.length === 0">
          هنوز اجرای ثبت‌شده‌ای برای این کلینیک وجود ندارد.
        </p>

        <div class="table-wrap" *ngIf="!temporalLoading && temporalWorkflows.length">
          <table>
            <thead>
              <tr>
                <th>نوع گردش‌کار</th>
                <th>شناسه مرتبط</th>
                <th>وضعیت اجرا</th>
                <th>زمان شروع</th>
                <th>زمان پایان</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let workflow of temporalWorkflows">
                <td>{{ workflowTypeLabel(workflow.workflow_type) }}</td>
                <td>{{ workflow.related_id }}</td>
                <td>
                  <span class="status"
                    [class.progress]="workflow.status === 'RUNNING'"
                    [class.completed]="workflow.status === 'COMPLETED'"
                    [class.rejected]="workflow.status === 'FAILED' || workflow.status === 'TIMED_OUT'">
                    {{ temporalStatusLabel(workflow.status) }}
                  </span>
                </td>
                <td>{{ workflow.start_time | date:'yyyy/MM/dd HH:mm:ss' }}</td>
                <td>
                  {{ workflow.close_time
                    ? (workflow.close_time | date:'yyyy/MM/dd HH:mm:ss')
                    : '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .workflow-page {
      color: #45566D;
    }

    .page-header, .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    h1, h2, p {
      margin-top: 0;
    }

    h1 {
      color: #45566D;
      margin-bottom: 8px;
    }

    h2 {
      font-size: 19px;
      margin-bottom: 6px;
    }

    .page-header p, .section-header p {
      color: #7b8798;
      margin-bottom: 0;
    }

    button {
      border: 0;
      border-radius: 10px;
      padding: 11px 18px;
      background: #739BC4;
      color: white;
      cursor: pointer;
      font-family: inherit;
    }

    button:hover {
      background: #5f88b2;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 15px;
      margin: 24px 0;
    }

    .stat-card, .panel {
      background: white;
      border: 1px solid #F8E8EE;
      border-radius: 14px;
      padding: 20px;
    }

    .stat-card span {
      display: block;
      color: #7b8798;
      margin-bottom: 12px;
    }

    .stat-card strong {
      font-size: 30px;
      color: #739BC4;
    }

    .panel {
      margin-bottom: 20px;
    }

    .section-header {
      margin-bottom: 20px;
    }

    a {
      color: #739BC4;
      text-decoration: none;
      font-weight: 600;
    }

    a:hover {
      color: #C65F7B;
    }

    .conversation-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .conversation-stats div {
      background: #FFF7FA;
      border-radius: 12px;
      padding: 18px;
    }

    .conversation-stats strong {
      display: block;
      font-size: 25px;
      color: #C65F7B;
      margin-bottom: 6px;
    }

    .conversation-stats span {
      color: #7b8798;
      font-size: 13px;
    }

    .table-wrap {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 550px;
    }

    th, td {
      padding: 13px;
      text-align: right;
      border-bottom: 1px solid #F8E8EE;
    }

    th {
      background: #EAF2FA;
      color: #45566D;
    }

    .status {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 8px;
      font-size: 12px;
    }

    .pending {
      background: #FFF0F4;
      color: #C65F7B;
    }

    .progress {
      background: #EAF2FA;
      color: #527CA5;
    }

    .completed {
      background: #E8F0F8;
      color: #527CA5;
    }

    .rejected {
      background: #FCE8E8;
      color: #B94B58;
    }

    .error {
      color: #B94B58;
      margin: 15px 0;
    }

    .note {
      color: #8993A2;
      font-size: 12px;
      margin-top: 18px;
    }

    @media (max-width: 750px) {
      .stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .conversation-stats {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class WorkflowsComponent implements OnInit {
  tasks: any[] = [];
  conversations: any[] = [];
  temporalWorkflows: any[] = [];

  loading = true;
  temporalLoading = true;

  error = '';
  temporalError = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
  this.loading = true;
  this.temporalLoading = true;
  this.error = '';
  this.temporalError = '';

  this.api.get<any[]>('/tasks').subscribe({
    next: data => {
      this.tasks = data || [];
      this.loading = false;
    },
    error: () => {
      this.error = 'دریافت وظایف با خطا مواجه شد.';
      this.loading = false;
    }
  });

  this.api.get<any[]>('/conversations').subscribe({
    next: data => {
      this.conversations = data || [];
    },
    error: () => {
      this.error = 'دریافت گفتگوها با خطا مواجه شد.';
    }
  });

  this.api.get<{ items: any[]; total: number }>('/workflows').subscribe({
    next: response => {
      this.temporalWorkflows = response?.items || [];
      this.temporalLoading = false;
    },
    error: () => {
      this.temporalError = 'دریافت تاریخچه گردش‌کارهای Temporal با خطا مواجه شد.';
      this.temporalLoading = false;
    }
  });
}

  get pendingCount(): number {
    return this.tasks.filter(t => t.status === 'pending').length;
  }

  get inProgressCount(): number {
    return this.tasks.filter(t => t.status === 'in_progress').length;
  }

  get completedCount(): number {
    return this.tasks.filter(t => t.status === 'completed').length;
  }

  get openConversations(): number {
    return this.conversations.filter(c => c.status === 'open').length;
  }

  get humanConversations(): number {
    return this.conversations.filter(c => c.assigned_to_human).length;
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'در انتظار',
      in_progress: 'در حال انجام',
      completed: 'تکمیل‌شده',
      rejected: 'ردشده'
    };
    return labels[status] || status || 'نامشخص';
  }

  priorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      urgent: 'فوری',
      high: 'زیاد',
      normal: 'عادی',
      low: 'کم'
    };
    return labels[priority] || priority || 'عادی';
  }
  workflowTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    AppointmentReminderWorkflow: 'یادآوری نوبت',
    AgentTurnWorkflow: 'پردازش گفتگوی هوشمند'
  };

  return labels[type] || type || 'نامشخص';
}

temporalStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    RUNNING: 'در حال اجرا',
    COMPLETED: 'تکمیل‌شده',
    FAILED: 'ناموفق',
    CANCELED: 'لغوشده',
    TERMINATED: 'متوقف‌شده',
    CONTINUED_AS_NEW: 'ادامه‌یافته',
    TIMED_OUT: 'پایان زمان'
  };

  return labels[status] || status || 'نامشخص';
}
}
