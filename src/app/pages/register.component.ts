import { Component, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
type Kind='patient'|'doctor'|'clinic';
@Component({standalone:true,imports:[FormsModule,NgIf,NgFor,RouterLink],template:`
<div class="wrap"><form class="panel" (ngSubmit)="submit()">
<h1>ثبت‌نام</h1>
<div class="tabs"><button type="button" [class.on]="kind==='patient'" (click)="kind='patient'">بیمار</button>
<button type="button" [class.on]="kind==='doctor'" (click)="kind='doctor'">پزشک</button>
<button type="button" [class.on]="kind==='clinic'" (click)="kind='clinic'">کلینیک</button></div>
<ng-container *ngIf="kind!=='clinic'"><label>کلینیک</label>
<select name="slug" [(ngModel)]="f.tenant_slug" required><option value="" disabled>انتخاب کلینیک</option><option *ngFor="let c of clinics" [value]="c.slug">{{c.name}}</option></select></ng-container>
<label *ngIf="kind==='clinic'">نام کلینیک</label><input *ngIf="kind==='clinic'" name="clinic" [(ngModel)]="f.clinic_name" minlength="2" required>
<label>{{kind==='clinic'?'نام مدیر':'نام و نام خانوادگی'}}</label><input name="name" [(ngModel)]="f.full_name" minlength="2" required>
<label>ایمیل</label><input name="email" type="email" [(ngModel)]="f.email" required>
<label *ngIf="kind==='patient'">شماره تماس</label><input *ngIf="kind==='patient'" name="phone" [(ngModel)]="f.phone" minlength="5" required>
<label *ngIf="kind==='doctor'">تخصص</label><input *ngIf="kind==='doctor'" name="spec" [(ngModel)]="f.specialty">
<label>رمز عبور (حداقل ۸ کاراکتر)</label><input name="password" type="password" [(ngModel)]="f.password" minlength="8" maxlength="72" required>
<p class="hint" *ngIf="kind==='doctor'">حساب پزشک پس از تأیید کلینیک برای نوبت‌دهی فعال می‌شود.</p>
<p class="error" *ngIf="error">{{error}}</p>
<button [disabled]="loading">{{loading?'در حال ثبت...':'ثبت‌نام'}}</button>
<a [routerLink]="['/login']" [queryParams]="{role: kind}">حساب دارید؟ ورود</a></form></div>`,
styles:[`
.wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #F8E8EE;
  padding: 16px;
}

.panel {
  width: min(440px, 92vw);
  background: white;
  padding: 28px;
  border-radius: 18px;
  box-shadow: 0 10px 40px rgba(175, 203, 232, 0.25);
  display: grid;
  gap: 10px;
}

input, select {
  padding: 12px;
  border: 1px solid #F8E8EE;
  border-radius: 8px;
  outline: none;
}

input:focus, select:focus {
  border-color: #AFCBE8;
}

button {
  padding: 13px;
  background: #E8B8C8;
  color: #45566D;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

button:hover:not(:disabled) {
  background: #C985A0;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tabs {
  display: flex;
  gap: 6px;
}

.tabs button {
  flex: 1;
  background: #EAF2FA;
  color: #45566D;
}

.tabs button.on {
  background: #E8B8C8;
  color: #45566D;
}

.error {
  color: #b91c1c;
}

.hint {
  color: #64748b;
  font-size: 13px;
}
`]})
export class RegisterComponent implements OnInit{
 kind:Kind='patient';clinics:{name:string;slug:string}[]=[];error='';loading=false;
 f:any={tenant_slug:'',clinic_name:'',full_name:'',email:'',password:'',phone:'',specialty:''};
 constructor(private auth:AuthService,private router:Router){}
 ngOnInit(){this.auth.clinics().subscribe({next:c=>{this.clinics=c;if(c.length===1)this.f.tenant_slug=c[0].slug;},error:()=>this.error='دریافت فهرست کلینیک‌ها ناموفق بود.'});}
 submit(){
  this.loading=true;this.error='';const f=this.f;
  const req=this.kind==='clinic'?this.auth.registerClinic({clinic_name:f.clinic_name,full_name:f.full_name,email:f.email,password:f.password})
   :this.kind==='doctor'?this.auth.registerDoctor({tenant_slug:f.tenant_slug,full_name:f.full_name,email:f.email,password:f.password,specialty:f.specialty})
   :this.auth.registerPatient({tenant_slug:f.tenant_slug,full_name:f.full_name,email:f.email,password:f.password,phone:f.phone});
  req.subscribe({next:r=>this.router.navigate([this.auth.homeFor(r.role)]),error:e=>{
    const d=e.error?.detail;this.error=typeof d==='string'?d:(Array.isArray(d)?'اطلاعات واردشده معتبر نیست.':'ثبت‌نام ناموفق بود.');this.loading=false;}});
 }
}

