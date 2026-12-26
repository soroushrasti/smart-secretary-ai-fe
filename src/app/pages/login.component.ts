import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../core/auth.service';
@Component({standalone:true,imports:[FormsModule,NgIf,RouterLink],template:`
<div class="login-wrap"><a class="reg-icon" routerLink="/register" title="ثبت‌نام" aria-label="ثبت‌نام">&#128100;&#43; ثبت‌نام</a><form class="panel" (ngSubmit)="submit()"><h1>{{title}}</h1>
<label>شناسه کلینیک</label><input name="tenant_slug" [(ngModel)]="tenantSlug" placeholder="مثلاً demo-clinic" required>
<label>ایمیل</label><input name="email" type="email" [(ngModel)]="email" required>
<label>رمز عبور</label><input name="password" type="password" [(ngModel)]="password" required><a [routerLink]="['/forgot-password']" [queryParams]="{tenant_slug: tenantSlug}">فراموشی رمز عبور؟</a>
<p class="error" *ngIf="error">{{error}}</p><button [disabled]="loading">{{loading?'در حال ورود...':'ورود'}}</button>
<a routerLink="/register">حساب ندارید؟ ثبت‌نام</a></form></div>`,styles:[`.login-wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #F8E8EE;
}

.panel {
  width: min(420px, 90vw);
  background: white;
  padding: 32px;
  border-radius: 18px;
  box-shadow: 0 10px 40px rgba(175, 203, 232, 0.25);
  display: grid;
  gap: 12px;
}

input {
  padding: 12px;
  border: 1px solid #F8E8EE;
  border-radius: 8px;
  outline: none;
}

input:focus {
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

.error {
  color: #b91c1c;
}

.reg-icon {
  position: fixed;
  top: 16px;
  left: 16px;
  background: white;
  padding: 10px 14px;
  border-radius: 999px;
  text-decoration: none;
  color: #C985A0;
  box-shadow: 0 2px 10px rgba(175, 203, 232, 0.25);
}`]})
export class LoginComponent{
 tenantSlug='demo-clinic';email='';password='';error='';loading=false;
 title='ورود به پنل مدیریت';
 constructor(private auth:AuthService,private router:Router,private route:ActivatedRoute){
  this.tenantSlug = this.route.snapshot.queryParamMap.get('tenant_slug') || 'demo-clinic';
  const role=this.route.snapshot.queryParamMap.get('role');
  this.title=role==='patient'?'ورود به پنل بیمار':role==='doctor'?'ورود به پنل پزشک':'ورود به پنل مدیریت';
 }
 submit(){this.loading=true;this.error='';this.auth.login(this.email,this.password,this.tenantSlug).subscribe({next:role=>this.router.navigate([this.auth.homeFor(role)]),error:()=>{this.error='ایمیل یا رمز عبور صحیح نیست یا سرور در دسترس نیست.';this.loading=false;}});}
}


