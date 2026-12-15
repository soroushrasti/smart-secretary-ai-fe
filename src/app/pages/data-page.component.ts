import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgFor, NgIf, NgSwitch, NgSwitchCase, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
@Component({standalone:true,imports:[NgFor,NgIf,NgSwitch,NgSwitchCase,DatePipe,FormsModule],template:`
<h1>{{title}}</h1><div class="panel" *ngIf="kind!=='conversation' && kind!=='audit' && kind!=='notifications' && kind!=='tasks'">
<h2>افزودن مورد جدید</h2><form (ngSubmit)="create()">
<ng-container [ngSwitch]="kind">
<div *ngSwitchCase="'doctor'"><input name="name" [(ngModel)]="form.full_name" placeholder="نام پزشک" required><input name="specialty" [(ngModel)]="form.specialty" placeholder="تخصص"></div>
<div *ngSwitchCase="'service'"><input name="name" [(ngModel)]="form.name" placeholder="نام خدمت" required><input name="duration" type="number" [(ngModel)]="form.duration_minutes" placeholder="مدت (دقیقه)"><input name="price" type="number" [(ngModel)]="form.price" placeholder="قیمت"></div>
<div *ngSwitchCase="'patient'"><input name="name" [(ngModel)]="form.full_name" placeholder="نام مراجعه‌کننده" required><input name="phone" [(ngModel)]="form.phone" placeholder="شماره تماس" required><input name="email" [(ngModel)]="form.email" placeholder="ایمیل"></div>
<div *ngSwitchCase="'appointment'"><input name="patient_id" [(ngModel)]="form.patient_id" placeholder="شناسه مراجعه‌کننده" required><input name="doctor_id" [(ngModel)]="form.doctor_id" placeholder="شناسه پزشک" required><input name="service_id" [(ngModel)]="form.service_id" placeholder="شناسه خدمت" required><input name="start_at" type="datetime-local" [(ngModel)]="form.start_at" required><input name="notes" [(ngModel)]="form.notes" placeholder="توضیحات"></div>
<div *ngSwitchCase="'hours'"><input name="doctor" [(ngModel)]="form.doctor_id" placeholder="شناسه پزشک" required><input name="weekday" type="number" min="0" max="6" [(ngModel)]="form.weekday" placeholder="روز هفته (دوشنبه=۰)"><input name="start" [(ngModel)]="form.start_time" placeholder="شروع 09:00"><input name="end" [(ngModel)]="form.end_time" placeholder="پایان 17:00"><input name="slot" type="number" [(ngModel)]="form.slot_minutes" placeholder="فاصله نوبت"></div>
<div *ngSwitchCase="'integrations'"><select name="provider" [(ngModel)]="form.provider"><option value="telegram">Telegram</option><option value="sms">SMS</option><option value="email">Email</option></select><label><input type="checkbox" name="active" [(ngModel)]="form.is_active"> فعال</label></div>
</ng-container><button>ثبت</button></form></div>
<div class="panel"><div class="toolbar"><h2>فهرست</h2><button class="secondary" (click)="load()">به‌روزرسانی</button></div>
<p *ngIf="!items.length">موردی برای نمایش وجود ندارد.</p><div class="table-wrap"><table *ngIf="items.length"><thead><tr><th *ngFor="let key of columns">{{labels[key]||key}}</th><th *ngIf="kind==='appointment'||kind==='doctor'">عملیات</th></tr></thead>
<tbody><tr *ngFor="let item of items"><td *ngFor="let key of columns">{{format(item[key])}}</td>
<td *ngIf="kind==='appointment'"><button class="secondary" (click)="reschedule(item)" *ngIf="item.status!=='cancelled'">تغییر زمان</button> <button class="danger" (click)="cancel(item.id)" *ngIf="item.status!=='cancelled'">لغو نوبت</button></td><td *ngIf="kind==='doctor'"><button class="secondary" *ngIf="!item.is_active" (click)="approve(item.id)">تأیید پزشک</button></td><td *ngIf="kind==='conversation'"><button class="secondary" (click)="handoff(item.id)" *ngIf="!item.assigned_to_human">ارجاع به اپراتور</button></td></tr></tbody></table></div></div>
<p class="error" *ngIf="error">{{error}}</p>`,
styles:[`.panel{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:20px;margin:18px 0}form{display:flex;gap:10px;flex-wrap:wrap}input{padding:11px;border:1px solid #cbd5e1;border-radius:8px;min-width:160px}button{background:#1d4ed8;color:white;border:0;border-radius:8px;padding:11px 16px;cursor:pointer}.secondary{background:#475569}.danger{background:#b91c1c}.toolbar{display:flex;justify-content:space-between;align-items:center}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse}td,th{text-align:right;padding:12px;border-bottom:1px solid #e2e8f0}.error{color:#b91c1c}`]})
export class DataPageComponent implements OnInit{
 title='';endpoint='';kind='';items:any[]=[];form:any={duration_minutes:30,price:0};error='';
 columns:string[]=[];labels:any={full_name:'نام',specialty:'تخصص',name:'عنوان',duration_minutes:'مدت (دقیقه)',price:'قیمت',phone:'تلفن',email:'ایمیل',start_at:'زمان شروع',end_at:'زمان پایان',status:'وضعیت',notes:'یادداشت',channel:'کانال',assigned_to_human:'ارجاع به اپراتور',weekday:'روز هفته',start_time:'شروع',end_time:'پایان',slot_minutes:'فاصله نوبت',provider:'ارائه‌دهنده',is_active:'فعال'};
 constructor(private route:ActivatedRoute,private api:ApiService){}
 ngOnInit(){const d=this.route.snapshot.data;this.title=d['title'];this.endpoint=d['endpoint'];this.kind=d['kind'];this.columns=({doctor:['full_name','specialty','is_active'],service:['name','duration_minutes','price'],patient:['full_name','phone','email'],appointment:['start_at','end_at','status','notes'],conversation:['channel','status','assigned_to_human'],hours:['doctor_id','weekday','start_time','end_time','slot_minutes'],integrations:['provider','is_active'],tasks:['title','status','priority','description'],audit:['action','entity_type','entity_id','created_at'],notifications:['channel','recipient','status','error']} as any)[this.kind]||[];this.form={duration_minutes:30,price:0,slot_minutes:30,weekday:0,is_active:false};this.load();}
 load(){this.api.get<any[]>(this.endpoint).subscribe({next:x=>this.items=x,error:()=>this.error='بارگذاری اطلاعات ناموفق بود.'});}
 create(){this.error='';const payload={...this.form};if(this.kind==='appointment'&&payload.start_at)payload.start_at=new Date(payload.start_at).toISOString();this.api.post(this.endpoint,payload).subscribe({next:()=>{this.form={duration_minutes:30,price:0,slot_minutes:30,weekday:0,is_active:false};this.load();},error:e=>this.error=e.error?.detail||'ثبت اطلاعات ناموفق بود.'});}
 cancel(id:string){if(confirm('از لغو این نوبت مطمئن هستید؟'))this.api.patch(`/appointments/${id}/cancel`).subscribe(()=>this.load());}
 reschedule(item:any){const value=prompt('زمان جدید را وارد کنید (مثلاً 2026-12-15T10:30:00+03:30):',item.start_at);if(value)this.api.post(`/appointments/${item.id}/reschedule`,{start_at:new Date(value).toISOString()}).subscribe({next:()=>this.load(),error:e=>this.error=e.error?.detail||'تغییر زمان ناموفق بود.'});}
 approve(id:string){this.api.post(`/doctors/${id}/approve`,{}).subscribe({next:()=>this.load(),error:e=>this.error=e.error?.detail||'تأیید ناموفق بود.'});}
 handoff(id:string){this.api.post(`/conversations/${id}/handoff`,{}).subscribe(()=>this.load());}
 format(v:any){if(typeof v==='boolean')return v?'بله':'خیر';return v??'—';}
}
