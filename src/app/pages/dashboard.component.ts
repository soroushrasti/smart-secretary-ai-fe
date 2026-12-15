import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
@Component({standalone:true,imports:[NgFor,NgIf,DatePipe],template:`
<h1>داشبورد کلینیک</h1><p class="muted">نمای کلی فعالیت‌های منشی هوشمند</p>
<div class="stats"><div class="stat"><span>نوبت‌های ثبت‌شده</span><strong>{{appointments.length}}</strong></div>
<div class="stat"><span>مراجعان</span><strong>{{patients.length}}</strong></div>
<div class="stat"><span>پزشکان</span><strong>{{doctors.length}}</strong></div>
<div class="stat"><span>گفتگوها</span><strong>{{conversations.length}}</strong></div></div>
<section class="panel"><h2>آخرین نوبت‌ها</h2><p *ngIf="!appointments.length">هنوز نوبتی ثبت نشده است.</p>
<div class="table-wrap"><table><thead><tr><th>شروع</th><th>وضعیت</th><th>یادداشت</th></tr></thead><tbody>
<tr *ngFor="let a of appointments"><td>{{a.start_at | date:'short'}}</td><td>{{a.status}}</td><td>{{a.notes || '—'}}</td></tr>
</tbody></table></div></section>`,
styles:[`.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px;margin:24px 0}.stat,.panel{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:20px}.stat span{display:block;color:#64748b}.stat strong{font-size:30px}.muted{color:#64748b}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse}td,th{text-align:right;padding:12px;border-bottom:1px solid #e2e8f0}`]})
export class DashboardComponent implements OnInit{
 appointments:any[]=[];patients:any[]=[];doctors:any[]=[];conversations:any[]=[];
 constructor(private api:ApiService){}
 ngOnInit(){this.api.get<any[]>('/appointments').subscribe(x=>this.appointments=x);this.api.get<any[]>('/patients').subscribe(x=>this.patients=x);this.api.get<any[]>('/doctors').subscribe(x=>this.doctors=x);this.api.get<any[]>('/conversations').subscribe(x=>this.conversations=x);}
}
