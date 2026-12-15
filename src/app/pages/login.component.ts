import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
@Component({standalone:true,imports:[FormsModule,NgIf],template:`
<div class="login-wrap"><form class="panel" (ngSubmit)="submit()"><h1>ورود به پنل مدیریت</h1>
<label>شناسه کلینیک</label><input name="tenant_slug" [(ngModel)]="tenantSlug" placeholder="مثلاً demo-clinic" required>
<label>ایمیل</label><input name="email" type="email" [(ngModel)]="email" required>
<label>رمز عبور</label><input name="password" type="password" [(ngModel)]="password" required>
<p class="error" *ngIf="error">{{error}}</p><button [disabled]="loading">{{loading?'در حال ورود...':'ورود'}}</button>
</form></div>`,styles:[`.login-wrap{min-height:100vh;display:grid;place-items:center;background:#eff6ff}.panel{width:min(420px,90vw);background:white;padding:32px;border-radius:18px;box-shadow:0 10px 40px #0f172a18;display:grid;gap:12px}input{padding:12px;border:1px solid #cbd5e1;border-radius:8px}button{padding:13px;background:#1d4ed8;color:white;border:0;border-radius:8px}.error{color:#b91c1c}`]})
export class LoginComponent{
 tenantSlug='demo-clinic';email='';password='';error='';loading=false;
 constructor(private auth:AuthService,private router:Router){}
 submit(){this.loading=true;this.error='';this.auth.login(this.email,this.password,this.tenantSlug).subscribe({next:()=>this.router.navigate(['/']),error:()=>{this.error='ایمیل یا رمز عبور صحیح نیست یا سرور در دسترس نیست.';this.loading=false;}});}
}
