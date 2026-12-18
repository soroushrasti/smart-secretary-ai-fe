import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { CardComponent } from '../shared/components/card/card.component';
@Component({standalone:true,imports:[NgFor,NgIf,DatePipe,CardComponent],template:`
<h1>داشبورد کلینیک</h1><p class="muted">نمای کلی فعالیت‌های منشی هوشمند</p>
<div class="stats">
  <app-card
    title="نوبت‌های ثبت‌شده"
    [value]="appointments.length">
  </app-card>

  <app-card
    title="مراجعان"
    [value]="patients.length">
  </app-card>

  <app-card
    title="پزشکان"
    [value]="doctors.length">
  </app-card>

  <app-card
    title="گفتگوها"
    [value]="conversations.length">
  </app-card>
</div>
<section class="panel"><h2>آخرین نوبت‌ها</h2><p *ngIf="!appointments.length">هنوز نوبتی ثبت نشده است.</p>
<div class="table-wrap"><table><thead><tr><th>شروع</th><th>وضعیت</th><th>یادداشت</th></tr></thead><tbody>
<tr *ngFor="let a of appointments"><td>{{a.start_at | date:'short'}}</td><td>{{a.status}}</td><td>{{a.notes || '—'}}</td></tr>
</tbody></table></div></section>`,
styles:[`
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 16px;
  margin: 24px 0;
}

.stat, .panel {
  background: white;
  border: 1px solid #F8E8EE;
  border-radius: 14px;
  padding: 20px;
}

.stat span {
  display: block;
  color: #64748b;
}

.stat strong {
  font-size: 30px;
  color: #739BC4;
}

.muted {
  color: #64748b;
}

.table-wrap {
  overflow: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

td, th {
  text-align: right;
  padding: 12px;
  border-bottom: 1px solid #F8E8EE;
}

th {
  background: #EAF2FA;
  color: #45566D;
}

tr:hover {
  background: #F8E8EE;
}
`]})
export class DashboardComponent implements OnInit{
 appointments:any[]=[];patients:any[]=[];doctors:any[]=[];conversations:any[]=[];
 constructor(private api:ApiService){}
 ngOnInit(){this.api.get<any[]>('/appointments').subscribe(x=>this.appointments=x);this.api.get<any[]>('/patients').subscribe(x=>this.patients=x);this.api.get<any[]>('/doctors').subscribe(x=>this.doctors=x);this.api.get<any[]>('/conversations').subscribe(x=>this.conversations=x);}
}
