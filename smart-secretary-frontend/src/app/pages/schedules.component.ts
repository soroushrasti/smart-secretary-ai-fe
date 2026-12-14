import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
@Component({standalone:true,imports:[NgFor,NgIf,FormsModule],template:`
<h1>برنامه کاری پزشکان</h1>
<section class="panel"><h2>تعریف ساعت کاری هفتگی</h2>
<form (ngSubmit)="save()">
<select name="doctor" [(ngModel)]="form.doctor_id" required><option value="">انتخاب پزشک</option><option *ngFor="let d of doctors" [value]="d.id">{{d.full_name}}</option></select>
<select name="weekday" [(ngModel)]="form.weekday"><option *ngFor="let d of weekdays;let i=index" [value]="i">{{d}}</option></select>
<input name="start" type="time" [(ngModel)]="form.start_time" required>
<input name="end" type="time" [(ngModel)]="form.end_time" required>
<input name="slot" type="number" min="5" max="240" [(ngModel)]="form.slot_minutes">
<button>ثبت برنامه</button></form></section>
<section class="panel"><h2>برنامه‌های ثبت‌شده</h2><table><thead><tr><th>پزشک</th><th>روز</th><th>از</th><th>تا</th><th>مدت اسلات</th><th></th></tr></thead>
<tbody><tr *ngFor="let s of schedules"><td>{{doctorName(s.doctor_id)}}</td><td>{{weekdays[s.weekday]}}</td><td>{{s.start_time}}</td><td>{{s.end_time}}</td><td>{{s.slot_minutes}}</td><td><button class="danger" (click)="remove(s.id)">غیرفعال</button></td></tr></tbody></table></section>
<p class="error">{{error}}</p>`,
styles:[`.panel{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:20px;margin:18px 0}form{display:flex;gap:10px;flex-wrap:wrap}input,select{padding:10px;border:1px solid #cbd5e1;border-radius:8px}button{background:#1d4ed8;color:white;border:0;border-radius:8px;padding:10px 14px}.danger{background:#b91c1c}table{width:100%;border-collapse:collapse}td,th{text-align:right;padding:10px;border-bottom:1px solid #e2e8f0}.error{color:#b91c1c}`]})
export class SchedulesComponent implements OnInit{
 doctors:any[]=[];schedules:any[]=[];error='';weekdays=['دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه','یکشنبه'];
 form:any={doctor_id:'',weekday:0,start_time:'09:00',end_time:'17:00',slot_minutes:30};
 constructor(private api:ApiService){}
 ngOnInit(){this.load();this.api.get<any[]>('/doctors').subscribe(x=>this.doctors=x);}
 load(){this.api.get<any[]>('/schedules').subscribe(x=>this.schedules=x);}
 doctorName(id:string){return this.doctors.find(x=>x.id===id)?.full_name||id;}
 save(){this.error='';this.api.post('/schedules',this.form).subscribe({next:()=>this.load(),error:e=>this.error=e.error?.detail||'خطا در ثبت برنامه'});}
 remove(id:string){this.api.delete(`/schedules/${id}`).subscribe(()=>this.load());}
}
