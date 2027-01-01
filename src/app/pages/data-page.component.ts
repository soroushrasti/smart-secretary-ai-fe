import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgFor, NgIf, NgSwitch, NgSwitchCase, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { ButtonComponent } from '../shared/components/button/button.component';
import { AlertComponent } from '../shared/components/alert/alert.component';
import { BadgeComponent } from '../shared/components/badge/badge.component';
import { InputComponent } from '../shared/components/input/input.component';
import { ModalComponent } from '../shared/components/modal/modal.component';
@Component({standalone:true,imports: [
  NgFor,
  NgIf,
  NgSwitch,
  NgSwitchCase,
  DatePipe,
  FormsModule,
  ButtonComponent,
  AlertComponent,
  BadgeComponent,
  InputComponent,
  ModalComponent
],template:`
<h1>{{title}}</h1><div class="panel" *ngIf="kind!=='conversation' && kind!=='audit' && kind!=='notifications' && kind!=='tasks'">
<h2>افزودن مورد جدید</h2><form (ngSubmit)="create()">
<ng-container [ngSwitch]="kind">
<div *ngSwitchCase="'doctor'"><app-input
  name="name"
  label="نام پزشک"
  placeholder="نام پزشک"
  [(value)]="form.full_name"
  [required]="true">
</app-input><input name="specialty" [(ngModel)]="form.specialty" placeholder="تخصص"></div>
<div *ngSwitchCase="'service'"><input name="name" [(ngModel)]="form.name" placeholder="نام خدمت" required><input name="duration" type="number" [(ngModel)]="form.duration_minutes" placeholder="مدت (دقیقه)"><input name="price" type="number" [(ngModel)]="form.price" placeholder="قیمت"></div>
<div *ngSwitchCase="'patient'"><input name="name" [(ngModel)]="form.full_name" placeholder="نام مراجعه‌کننده" required><input name="phone" [(ngModel)]="form.phone" placeholder="شماره تماس" required><input name="email" [(ngModel)]="form.email" placeholder="ایمیل"></div>
<div *ngSwitchCase="'appointment'"><input name="patient_id" [(ngModel)]="form.patient_id" placeholder="شناسه مراجعه‌کننده" required><input name="doctor_id" [(ngModel)]="form.doctor_id" placeholder="شناسه پزشک" required><input name="service_id" [(ngModel)]="form.service_id" placeholder="شناسه خدمت" required><input name="start_at" type="datetime-local" [(ngModel)]="form.start_at" required><input name="notes" [(ngModel)]="form.notes" placeholder="توضیحات"></div>
<div *ngSwitchCase="'hours'"><input name="doctor" [(ngModel)]="form.doctor_id" placeholder="شناسه پزشک" required><input name="weekday" type="number" min="0" max="6" [(ngModel)]="form.weekday" placeholder="روز هفته (دوشنبه=۰)"><input name="start" [(ngModel)]="form.start_time" placeholder="شروع 09:00"><input name="end" [(ngModel)]="form.end_time" placeholder="پایان 17:00"><input name="slot" type="number" [(ngModel)]="form.slot_minutes" placeholder="فاصله نوبت"></div>
<div *ngSwitchCase="'integrations'"><select name="provider" [(ngModel)]="form.provider"><option value="telegram">Telegram</option><option value="sms">SMS</option><option value="email">Email</option></select><label><input type="checkbox" name="active" [(ngModel)]="form.is_active"> فعال</label></div>
</ng-container>
<app-button text="ثبت" type="submit"></app-button>
</form></div>
<div *ngIf="kind === 'tasks'" class="task-stats">
  <div class="stat-card">
    <span>همه وظایف</span>
    <strong>{{taskStats.all}}</strong>
  </div>

  <div class="stat-card">
    <span>در انتظار</span>
    <strong>{{taskStats.pending}}</strong>
  </div>

  <div class="stat-card">
    <span>در حال انجام</span>
    <strong>{{taskStats.inProgress}}</strong>
  </div>

  <div class="stat-card">
    <span>تکمیل‌شده</span>
    <strong>{{taskStats.completed}}</strong>
  </div>
</div>
<div *ngIf="kind === 'doctor'" class="approval-panel">
  <div class="approval-header">
    <div>
      <h2>درخواست‌های تأیید پزشکان</h2>
      <p>پزشکانی که هنوز توسط مدیریت کلینیک تأیید نشده‌اند.</p>
    </div>

    <div class="approval-count">
      {{pendingDoctors.length}}
      <span>در انتظار تأیید</span>
    </div>
  </div>

  <div *ngIf="pendingDoctors.length === 0" class="empty-approvals">
    در حال حاضر درخواست تأییدنشده‌ای وجود ندارد.
  </div>

  <div *ngFor="let doctor of pendingDoctors" class="approval-card">
    <div>
      <strong>{{doctor.full_name}}</strong>
      <span>{{doctor.specialty || 'تخصص ثبت نشده'}}</span>
    </div>

    <button
      type="button"
      class="secondary"
      (click)="approve(doctor.id)">
      تأیید پزشک
    </button>
  </div>
</div>
<div class="panel"><div class="toolbar"><h2>فهرست</h2><button class="secondary" (click)="load()">به‌روزرسانی</button></div>
<div *ngIf="kind === 'tasks'" class="toolbar">
  <select name="taskStatusFilter" [(ngModel)]="taskStatusFilter" (ngModelChange)="saveTaskFilters()">
    <option value="all">همه وضعیت‌ها</option>
    <option value="pending">در انتظار</option>
    <option value="in_progress">در حال انجام</option>
    <option value="completed">تکمیل‌شده</option>
    <option value="rejected">ردشده</option>
  </select>

  <select name="taskPriorityFilter" [(ngModel)]="taskPriorityFilter" (ngModelChange)="saveTaskFilters()">
    <option value="all">همه اولویت‌ها</option>
    <option value="low">کم</option>
    <option value="normal">عادی</option>
    <option value="high">زیاد</option>
    <option value="urgent">فوری</option>
  </select>
</div>
<input
  *ngIf="kind === 'patient'"
  type="text"
  name="patientSearch"
  [(ngModel)]="searchTerm"
  placeholder="جست‌وجو بر اساس نام، تلفن یا ایمیل"
/>
<p *ngIf="!filteredItems.length">
  {{ searchTerm ? 'موردی با این مشخصات پیدا نشد.' : 'موردی برای نمایش وجود ندارد.' }}
</p><div class="table-wrap"><table *ngIf="filteredItems.length"><thead><tr><th *ngFor="let key of columns">{{labels[key]||key}}</th><th *ngIf="kind==='appointment'||kind==='doctor'||kind==='patient'||kind==='service'||kind==='tasks'||kind==='conversation'">عملیات</th></tr></thead>
<tbody><tr *ngFor="let item of filteredItems"><td *ngFor="let key of columns">
  <ng-container *ngIf="key === 'status'; else normalValue">
    <app-badge
      [text]="format(item[key])"
      [type]="item[key] === 'confirmed' ? 'success' :
              item[key] === 'cancelled' ? 'error' :
              item[key] === 'pending' ? 'warning' : 'neutral'">
    </app-badge>
  </ng-container>

  <ng-template #normalValue>
    {{format(item[key])}}
  </ng-template>
</td>
<td *ngIf="kind==='appointment'"><button class="secondary" (click)="reschedule(item)" *ngIf="item.status!=='cancelled'">تغییر زمان</button> <button class="danger" (click)="cancel(item.id)" *ngIf="item.status!=='cancelled'">لغو نوبت</button></td><td *ngIf="kind==='doctor'">
  <button
    type="button"
    class="edit-btn"
    (click)="startEditDoctor(item)">
    ویرایش
  </button>

  <button
    type="button"
    class="secondary"
    *ngIf="!item.is_active"
    (click)="approve(item.id)">
    تأیید پزشک
  </button>
</td><td *ngIf="kind==='patient'">
  <button type="button" class="edit-btn" (click)="startEditPatient(item)">ویرایش</button>
  <button type="button" class="secondary" (click)="openPatientProfile(item)">مشاهده پروفایل</button>
</td>
<td *ngIf="kind==='service'">
  <button type="button" class="edit-btn" (click)="startEditService(item)">ویرایش</button>
</td><td *ngIf="kind==='tasks'">
  <select
    [ngModel]="item.status"
    (ngModelChange)="updateTaskStatus(item, $event)">
    <option value="pending">در انتظار</option>
    <option value="in_progress">در حال انجام</option>
    <option value="completed">تکمیل‌شده</option>
    <option value="rejected">ردشده</option>
  </select>
</td>
<td *ngIf="kind==='conversation'">
  <button
    type="button"
    class="edit-btn"
    (click)="openConversation(item)">
    مشاهده مکالمه
  </button>

  <button
    type="button"
    class="secondary"
    (click)="handoff(item.id)"
    *ngIf="!item.assigned_to_human">
    ارجاع به اپراتور
  </button>
</td></tr></tbody></table></div></div>
<app-modal
  title="گفت‌وگو با مخاطب"
  [isOpen]="conversationOpen"
  (closed)="closeConversation()">

  <div class="conversation-box">

    <div class="conversation-info" *ngIf="selectedConversation">
      <span>کانال: {{ selectedConversation.channel }}</span>
      <span>وضعیت: {{ format(selectedConversation.status) }}</span>
    </div>

    <div class="messages-area">

      <p *ngIf="messagesLoading">در حال دریافت پیام‌ها...</p>

      <p *ngIf="!messagesLoading && messages.length === 0">
        هنوز پیامی برای این مکالمه ثبت نشده است.
      </p>

      <div
        *ngFor="let message of messages"
        class="message-bubble"
        [class.outgoing]="message.direction === 'outbound'">

        <span class="message-sender">
          {{ message.direction === 'outbound' ? 'اپراتور' : 'مخاطب' }}
        </span>

        <p>{{ message.content }}</p>

        <small>{{ message.created_at | date:'yyyy/MM/dd HH:mm' }}</small>

      </div>

    </div>

    <div class="send-message-area">
      <textarea
        [(ngModel)]="newMessage"
        placeholder="پیام خود را بنویسید..."
        rows="3">
      </textarea>

      <button
        type="button"
        class="primary"
        [disabled]="sendingMessage || !newMessage.trim()"
        (click)="sendMessage()">
        {{ sendingMessage ? 'در حال ارسال...' : 'ارسال پیام' }}
      </button>
    </div>

  </div>

</app-modal>
<app-alert
  *ngIf="error"
  type="error"
  [message]="error">
</app-alert>
<app-modal
  title="تغییر زمان نوبت"
  [isOpen]="modalOpen"
  (closed)="modalOpen = false">

  <label>زمان جدید نوبت</label>

  <input
    type="datetime-local"
    [(ngModel)]="newStartAt">

  <button
    type="button"
    (click)="saveReschedule()">
    ذخیره زمان جدید
  </button>
  </app-modal>

<app-modal
  title="ویرایش اطلاعات مراجعه‌کننده"
  [isOpen]="patientEditOpen"
  (closed)="cancelPatientEdit()">

  <form (ngSubmit)="savePatientEdit()">
    <input
      name="editName"
      [(ngModel)]="patientEditForm.full_name"
      placeholder="نام مراجعه‌کننده"
      required>

    <input
      name="editPhone"
      [(ngModel)]="patientEditForm.phone"
      placeholder="شماره تماس"
      required>

    <input
      name="editEmail"
      [(ngModel)]="patientEditForm.email"
      placeholder="ایمیل">

    
    <textarea
      name="editNotes"
      [(ngModel)]="patientEditForm.notes"
      placeholder="یادداشت‌های مراجعه‌کننده"
      rows="4">
    </textarea><button type="submit" class="edit-btn">
      ذخیره تغییرات
    </button>

    <button
      type="button"
      class="secondary"
      (click)="cancelPatientEdit()">
      انصراف
    </button>
  </form>
</app-modal>
<app-modal
  title="ویرایش اطلاعات پزشک"
  [isOpen]="doctorEditOpen"
  (closed)="cancelDoctorEdit()">

  <form (ngSubmit)="saveDoctorEdit()">
    <input
      name="doctorEditName"
      [(ngModel)]="doctorEditForm.full_name"
      placeholder="نام پزشک"
      required>

    <input
      name="doctorEditSpecialty"
      [(ngModel)]="doctorEditForm.specialty"
      placeholder="تخصص">

    <button type="submit" class="edit-btn">
      ذخیره تغییرات
    </button>

    <button
      type="button"
      class="secondary"
      (click)="cancelDoctorEdit()">
      انصراف
    </button>
  </form>
</app-modal>
<app-modal
  title="ویرایش خدمت"
  [isOpen]="serviceEditOpen"
  (closed)="cancelServiceEdit()">

  <form (ngSubmit)="saveServiceEdit()">

    <label>نام خدمت</label>
    <input
      name="serviceEditName"
      [(ngModel)]="serviceEditForm.name"
      placeholder="نام خدمت"
      required>

    <label>مدت زمان (دقیقه)</label>
    <input
      type="number"
      name="serviceEditDuration"
      [(ngModel)]="serviceEditForm.duration_minutes"
      min="5"
      max="480"
      required>

    <label>قیمت</label>
    <input
      type="number"
      name="serviceEditPrice"
      [(ngModel)]="serviceEditForm.price"
      min="0"
      required>

    <label>توضیحات</label>
    <textarea
      name="serviceEditDescription"
      [(ngModel)]="serviceEditForm.description">
    </textarea>

    <button type="submit" class="primary">
      ذخیره تغییرات
    </button>

    <button
      type="button"
      class="secondary"
      (click)="cancelServiceEdit()">
      انصراف
    </button>

  </form>
</app-modal>
`,
styles:[`
.panel {
  background: #ffffff;
  border: 1px solid #F8E8EE;
  border-radius: 16px;
  padding: 20px;
  margin: 18px 0;
  box-shadow: 0 3px 12px rgba(115, 155, 196, 0.06);
}
.conversation-box {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.conversation-info {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 12px;
  background: #EAF2FA;
  border-radius: 12px;
  color: #739BC4;
}

.messages-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 350px;
  overflow-y: auto;
  padding: 16px;
  background: #FFF7FA;
  border: 1px solid #F8E8EE;
  border-radius: 12px;
  min-height: 180px;
}

.message-bubble {
  align-self: flex-start;
  max-width: 80%;
  background: white;
  border: 1px solid #F8E8EE;
  border-radius: 14px 14px 14px 4px;
  padding: 12px 16px;
  color: #45566D;
  overflow-wrap: anywhere;
}

.message-bubble.outgoing {
  align-self: flex-end;
  background: #DCE7F2;
  border-color: #A9C5E0;
  border-radius: 14px 14px 4px 14px;
}

.message-bubble p {
  margin: 8px 0;
  line-height: 1.8;
}

.message-sender {
  color: #C65F7B;
  font-weight: bold;
  font-size: 13px;
}

.message-bubble small {
  color: #739BC4;
  font-size: 11px;
}

.send-message-area {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.send-message-area textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  border: 1px solid #DCE7F2;
  border-radius: 12px;
  padding: 12px;
  font-family: inherit;
  line-height: 1.8;
}

.send-message-area button {
  align-self: flex-start;
}

@media (max-width: 600px) {
  .message-bubble {
    max-width: 95%;
  }

  .conversation-info {
    flex-direction: column;
  }

  .send-message-area button {
    width: 100%;
  }
}
.approval-panel {
  background: #FFF7FA;
  border: 1px solid #F8E8EE;
  border-radius: 16px;
  padding: 24px;
  margin: 24px 0;
}

.approval-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
}

.approval-header h2 {
  color: #739BC4;
  margin: 0 0 12px;
}

.approval-header p {
  color: #667085;
  margin: 0;
  line-height: 1.8;
}

.approval-count {
  background: #DCE7F2;
  color: #739BC4;
  border-radius: 14px;
  padding: 16px 24px;
  min-width: 130px;
  font-size: 24px;
  font-weight: bold;
  text-align: center;
  line-height: 1.8;
}

.approval-count span {
  display: block;
  font-size: 13px;
  font-weight: normal;
}

.approval-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  background: white;
  border: 1px solid #F8E8EE;
  border-radius: 14px;
  padding: 20px;
  margin-top: 14px;
}

.approval-card strong {
  display: block;
  color: #C65F7B;
  margin-bottom: 10px;
  font-size: 16px;
}

.approval-card span {
  display: block;
  color: #739BC4;
  font-size: 14px;
}

.empty-approvals {
  color: #739BC4;
  text-align: center;
  padding: 24px;
  line-height: 2;
}

@media (max-width: 600px) {
  .approval-header,
  .approval-card {
    flex-direction: column;
    align-items: stretch;
  }

  .approval-count {
    width: auto;
  }
}
  .task-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin: 18px 0;
}

.stat-card {
  background: #FFF7FA;
  border: 1px solid #F8E8EE;
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #739BC4;
}

.stat-card strong {
  font-size: 26px;
  color: #C65F7B;
}

@media (max-width: 700px) {
  .task-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

form {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

input, select {
  padding: 11px 14px;
  border: 1px solid #DCE7F2;
  border-radius: 9px;
  min-width: 160px;
  color: #45566D;
  background: #ffffff;
}

input:focus, select:focus {
  outline: none;
  border-color: #A9C5E0;
  box-shadow: 0 0 0 3px rgba(169, 197, 224, 0.18);
}

button {
  background: #739BC4;
  color: white;
  border: 0;
  border-radius: 9px;
  padding: 11px 16px;
  cursor: pointer;
}

button:hover {
  opacity: 0.88;
}

.edit-btn {
  background: #E8AFC1;
  color: #ffffff;
}

.secondary {
  background: #A9C5E0;
  color: #34495E;
}

.danger {
  background: #D98B9B;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-wrap {
  overflow: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  background: #EAF2FA;
  color: #45566D;
}

td, th {
  text-align: right;
  padding: 12px;
  border-bottom: 1px solid #F8E8EE;
}

tbody tr:hover {
  background: #FFF7FA;
}

.error {
  color: #C65F7B;
}
`]})
export class DataPageComponent implements OnInit{
 title='';endpoint='';kind='';items:any[]=[];form:any={duration_minutes:30,price:0};error='';
 searchTerm = '';
taskStatusFilter = 'all';
taskPriorityFilter = 'all';
 modalOpen = false;
selectedAppointment: any = null;
newStartAt = '';
editingPatient: any = null;
patientEditForm: any = {
  full_name: '',
  phone: '',
  email: '',
  notes: ''
};
patientEditOpen = false;
editingDoctor: any = null;

doctorEditForm: any = {
  full_name: '',
  specialty: ''
};

doctorEditOpen = false;
editingService: any = null;

serviceEditForm: any = {
  name: '',
  duration_minutes: 30,
  price: 0,
  description: ''
};

serviceEditOpen = false;
conversationOpen = false;
selectedConversation: any = null;
messages: any[] = [];
newMessage = '';
messagesLoading = false;
sendingMessage = false;
 columns:string[]=[];labels:any={full_name:'نام',specialty:'تخصص',name:'عنوان',duration_minutes:'مدت (دقیقه)',price:'قیمت',phone:'تلفن',email:'ایمیل',start_at:'زمان شروع',end_at:'زمان پایان',status:'وضعیت',notes:'یادداشت',channel:'کانال',assigned_to_human:'ارجاع به اپراتور',weekday:'روز هفته',start_time:'شروع',end_time:'پایان',slot_minutes:'فاصله نوبت',provider:'ارائه‌دهنده',is_active:'فعال'};
 get pendingDoctors(): any[] {
  if (this.kind !== 'doctor') {
    return [];
  }

  return this.items.filter(doctor => !doctor.is_active);
}
 get taskStats() {
  return {
    all: this.items.length,
    pending: this.items.filter(item => item.status === 'pending').length,
    inProgress: this.items.filter(item => item.status === 'in_progress').length,
    completed: this.items.filter(item => item.status === 'completed').length
  };
}
 get filteredItems(): any[] {
  let result = this.items;

  if (this.kind === 'tasks') {
    if (this.taskStatusFilter !== 'all') {
      result = result.filter(item => item.status === this.taskStatusFilter);
    }

    if (this.taskPriorityFilter !== 'all') {
      result = result.filter(item => item.priority === this.taskPriorityFilter);
    }

return [...result].sort((a, b) => {
  const priorityOrder: any = {
    urgent: 1,
    high: 2,
    normal: 3,
    low: 4
  };

  return (priorityOrder[a.priority] ?? 5) -
         (priorityOrder[b.priority] ?? 5);
});  }

  const q = this.searchTerm.trim().toLowerCase();
  if (!q) return result;

  return result.filter(item =>
    [item.full_name, item.phone, item.email]
      .some(value => String(value ?? '').toLowerCase().includes(q))
  );
}
 constructor(private route:ActivatedRoute,private api:ApiService,private router:Router){}
 ngOnInit(){const d=this.route.snapshot.data;this.title=d['title'];this.endpoint=d['endpoint'];this.kind=d['kind'];this.columns=({doctor:['full_name','specialty','is_active'],service:['name','duration_minutes','price'],patient:['full_name','phone','email'],appointment:['start_at','end_at','status','notes'],conversation:['channel','status','assigned_to_human'],hours:['doctor_id','weekday','start_time','end_time','slot_minutes'],integrations:['provider','is_active'],tasks:['title','status','priority','description'],audit:['action','entity_type','entity_id','created_at'],notifications:['channel','recipient','status','error']} as any)[this.kind]||[];this.form={duration_minutes:30,price:0,slot_minutes:30,weekday:0,is_active:false};this.restoreTaskFilters();this.load();}
 saveTaskFilters() {
  localStorage.setItem('taskStatusFilter', this.taskStatusFilter);
  localStorage.setItem('taskPriorityFilter', this.taskPriorityFilter);
}

restoreTaskFilters() {
  const status = localStorage.getItem('taskStatusFilter');
  const priority = localStorage.getItem('taskPriorityFilter');

  if (['all', 'pending', 'in_progress', 'completed', 'rejected'].includes(status || '')) {
    this.taskStatusFilter = status!;
  }

  if (['all', 'low', 'normal', 'high', 'urgent'].includes(priority || '')) {
    this.taskPriorityFilter = priority!;
  }
}

 load(){this.api.get<any[]>(this.endpoint).subscribe({next:x=>this.items=x,error:()=>this.error='بارگذاری اطلاعات ناموفق بود.'});}
 create(){this.error='';const payload={...this.form};if(this.kind==='appointment'&&payload.start_at)payload.start_at=new Date(payload.start_at).toISOString();this.api.post(this.endpoint,payload).subscribe({next:()=>{this.form={duration_minutes:30,price:0,slot_minutes:30,weekday:0,is_active:false};this.restoreTaskFilters();this.load();},error:e=>this.error=e.error?.detail||'ثبت اطلاعات ناموفق بود.'
});}
 cancel(id:string){if(confirm('از لغو این نوبت مطمئن هستید؟'))this.api.patch(`/appointments/${id}/cancel`).subscribe(()=>this.load());}
reschedule(item: any) {
  this.selectedAppointment = item;

  const date = new Date(item.start_at);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  this.newStartAt = localDate.toISOString().slice(0, 16);
  this.modalOpen = true;
}
saveReschedule() {
  if (!this.selectedAppointment || !this.newStartAt) return;

  this.api.post(
    `/appointments/${this.selectedAppointment.id}/reschedule`,
    {
      start_at: new Date(this.newStartAt).toISOString()
    }
  ).subscribe({
    next: () => {
      this.modalOpen = false;
      this.selectedAppointment = null;
      this.newStartAt = '';
      this.load();
    },
    error: (err) => {
      this.error = err?.error?.detail || 'خطا در تغییر زمان نوبت';
    }
  });
}

updateTaskStatus(item: any, status: string) {
  this.error = '';
  this.api.patch(`/tasks/${item.id}`, { status }).subscribe({
    next: () => this.load(),
    error: (err) => {
      this.error = err?.error?.detail || 'تغییر وضعیت وظیفه ناموفق بود.';
    }
  });
}

approve(id:string){this.api.post(`/doctors/${id}/approve`,{}).subscribe({next:()=>this.load(),error:e=>this.error=e.error?.detail||'تأیید ناموفق بود.'});}
 openConversation(item: any) {
  this.selectedConversation = item;
  this.conversationOpen = true;
  this.messages = [];
  this.loadMessages();
}

closeConversation() {
  this.conversationOpen = false;
  this.selectedConversation = null;
  this.messages = [];
  this.newMessage = '';
}

loadMessages() {
  if (!this.selectedConversation) return;

  this.messagesLoading = true;

  this.api.get<any[]>(
    `/conversations/${this.selectedConversation.id}/messages`
  ).subscribe({
    next: (data) => {
      this.messages = data;
      this.messagesLoading = false;
    },
    error: (err) => {
      this.error = err?.error?.detail || 'بارگذاری پیام‌ها ناموفق بود.';
      this.messagesLoading = false;
    }
  });
}

sendMessage() {
  const content = this.newMessage.trim();

  if (!content || !this.selectedConversation || this.sendingMessage) {
    return;
  }

  this.sendingMessage = true;

  this.api.post(
    `/conversations/${this.selectedConversation.id}/messages`,
    { content }
  ).subscribe({
    next: () => {
      this.newMessage = '';
      this.sendingMessage = false;
      this.loadMessages();
    },
    error: (err) => {
      this.error = err?.error?.detail || 'ارسال پیام ناموفق بود.';
      this.sendingMessage = false;
    }
  });
}
handoff(id:string){this.api.post(`/conversations/${id}/handoff`,{}).subscribe(()=>this.load());}
 format(v:any){if(typeof v==='boolean')return v?'بله':'خیر';return v??'—';}
 openPatientProfile(item: any) {
  this.router.navigate(['/patients', item.id]);
 }
 startEditPatient(item: any) {
  this.editingPatient = item;

  this.patientEditForm = {
    full_name: item.full_name || '',
    phone: item.phone || '',
    email: item.email || '',
    notes: item.notes || ''
  };

  this.patientEditOpen = true;
}

savePatientEdit() {
  if (!this.editingPatient) return;

  this.api.patch(
    `/patients/${this.editingPatient.id}`,
    this.patientEditForm
  ).subscribe({
    next: () => {
      this.patientEditOpen = false;
      this.editingPatient = null;
      this.load();
    },
    error: (err) => {
      this.error = err?.error?.detail || 'ویرایش اطلاعات مراجع ناموفق بود.';
    }
  });
}

cancelPatientEdit() {
  this.patientEditOpen = false;
  this.editingPatient = null;
}
startEditDoctor(item: any) {
  this.editingDoctor = item;

  this.doctorEditForm = {
    full_name: item.full_name || '',
    specialty: item.specialty || ''
  };

  this.doctorEditOpen = true;
}

saveDoctorEdit() {
  if (!this.editingDoctor) return;

  this.api.patch(
    `/doctors/${this.editingDoctor.id}`,
    this.doctorEditForm
  ).subscribe({
    next: () => {
      this.doctorEditOpen = false;
      this.editingDoctor = null;
      this.load();
    },
    error: (err) => {
      this.error = err?.error?.detail || 'ویرایش اطلاعات پزشک ناموفق بود.';
    }
  });
}

cancelDoctorEdit() {
  this.doctorEditOpen = false;
  this.editingDoctor = null;
}
startEditService(item: any) {
  this.editingService = item;

  this.serviceEditForm = {
    name: item.name || '',
    duration_minutes: item.duration_minutes ?? 30,
    price: item.price ?? 0,
    description: item.description || ''
  };

  this.serviceEditOpen = true;
}

saveServiceEdit() {
  if (!this.editingService) return;

  this.api.patch(
    `/services/${this.editingService.id}`,
    this.serviceEditForm
  ).subscribe({
    next: () => {
      this.serviceEditOpen = false;
      this.editingService = null;
      this.load();
    },
    error: err => {
      this.error = err?.error?.detail || 'ویرایش خدمت ناموفق بود.';
    }
  });
}

cancelServiceEdit() {
  this.serviceEditOpen = false;
  this.editingService = null;
}
}