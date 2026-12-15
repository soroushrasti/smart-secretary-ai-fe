import { Component, OnInit } from '@angular/core';
import { NgIf, NgFor, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
@Component({standalone:true,imports:[NgIf,NgFor,DatePipe,FormsModule],template:`
<div class="page"><header><h1>پرتال {{me?.role==='doctor'?'پزشک':'بیمار'}}<span *ngIf="me"> — {{me.full_name}}</span></h1><button class="secondary" (click)="auth.logout()">خروج</button></header>
<p class="warn" *ngIf="me?.role==='doctor' && me?.profile && !me.profile.approved">حساب شما در انتظار تأیید کلینیک است؛ تا آن زمان بیماران نمی‌توانند از شما نوبت بگیرند.</p>
<section class="panel" *ngIf="me?.role==='patient'"><h2>رزرو نوبت</h2>
<div class="row"><select [(ngModel)]="doctorId"><option value="" disabled>پزشک</option><option *ngFor="let d of doctors" [value]="d.id">{{d.full_name}} {{d.specialty?'— '+d.specialty:''}}</option></select>
<select [(ngModel)]="serviceId"><option value="" disabled>خدمت</option><option *ngFor="let s of services" [value]="s.id">{{s.name}} ({{s.duration_minutes}} دقیقه)</option></select>
<input type="date" [(ngModel)]="day"><button (click)="findSlots()" [disabled]="!doctorId||!serviceId||!day">زمان‌های آزاد</button></div>
<p *ngIf="searched&&!slots.length">زمان آزادی یافت نشد.</p>
<div class="slots"><button *ngFor="let s of slots" class="slot" (click)="book(s.start_at)">{{s.start_at|date:'HH:mm'}}</button></div></section>
<section class="panel"><h2>نوبت‌های من</h2><p *ngIf="!appointments.length">نوبتی وجود ندارد.</p>
<table *ngIf="appointments.length"><thead><tr><th>زمان</th><th>وضعیت</th><th></th></tr></thead><tbody>
<tr *ngFor="let a of appointments"><td>{{a.start_at|date:'short'}}</td><td>{{a.status}}</td>
<td><button class="danger" *ngIf="me?.role==='patient'&&a.status!=='cancelled'" (click)="cancel(a.id)">لغو</button></td></tr></tbody></table></section>
<p class="error" *ngIf="error">{{error}}</p></div>`,
styles:[`.page{max-width:900px;margin:0 auto;padding:24px}header{display:flex;justify-content:space-between;align-items:center}.panel{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:20px;margin:16px 0}.row{display:flex;gap:10px;flex-wrap:wrap}input,select{padding:11px;border:1px solid #cbd5e1;border-radius:8px}button{background:#1d4ed8;color:white;border:0;border-radius:8px;padding:11px 16px;cursor:pointer}button:disabled{opacity:.5}.secondary{background:#475569}.danger{background:#b91c1c}.slots{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.slot{background:#0f766e}table{width:100%;border-collapse:collapse}td,th{text-align:right;padding:10px;border-bottom:1px solid #e2e8f0}.warn{background:#fef3c7;padding:12px;border-radius:8px}.error{color:#b91c1c}`]})
export class PortalComponent implements OnInit{
 me:any=null;doctors:any[]=[];services:any[]=[];appointments:any[]=[];slots:any[]=[];
 doctorId='';serviceId='';day='';searched=false;error='';
 constructor(private api:ApiService,public auth:AuthService){}
 ngOnInit(){
  this.api.get('/portal/me').subscribe({next:m=>{this.me=m;if(m.role==='patient'){this.api.get<any[]>('/portal/doctors').subscribe(x=>this.doctors=x);this.api.get<any[]>('/portal/services').subscribe(x=>this.services=x);}this.load();},error:()=>this.auth.logout()});
 }
 load(){this.api.get<any[]>('/portal/appointments').subscribe(x=>this.appointments=x);}
 findSlots(){this.error='';this.api.get<any>(`/portal/availability?doctor_id=${this.doctorId}&service_id=${this.serviceId}&day=${this.day}`).subscribe({next:r=>{this.slots=r.slots;this.searched=true;},error:e=>this.error=e.error?.detail||'دریافت زمان‌ها ناموفق بود.'});}
 book(start_at:string){this.error='';this.api.post('/portal/appointments',{doctor_id:this.doctorId,service_id:this.serviceId,start_at}).subscribe({next:()=>{this.slots=[];this.searched=false;this.load();},error:e=>this.error=typeof e.error?.detail==='string'?e.error.detail:'رزرو ناموفق بود.'});}
 cancel(id:string){if(confirm('از لغو این نوبت مطمئن هستید؟'))this.api.patch(`/portal/appointments/${id}/cancel`).subscribe(()=>this.load());}
}
