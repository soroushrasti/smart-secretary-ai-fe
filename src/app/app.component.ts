import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from './core/auth.service';
@Component({selector:'app-root',standalone:true,imports:[RouterOutlet,RouterLink,RouterLinkActive,NgIf],
template:`<div class="shell" *ngIf="auth.isLoggedIn() && auth.isStaff(); else publicView">
<aside class="sidebar"><div class="brand">✦ منشی هوشمند</div><a routerLink="/dashboard">داشبورد</a>
<a routerLink="/workflows">گردش‌کارها</a>
<a routerLink="/appointments">نوبت‌ها</a><a routerLink="/schedules">برنامه کاری</a><a routerLink="/patients">مراجعان</a><a routerLink="/documents">اسناد</a>
<a routerLink="/doctors">پزشکان</a><a routerLink="/services">خدمات</a>
<a routerLink="/conversations">گفتگوها</a><a routerLink="/integrations">اتصالات</a><a routerLink="/tasks">وظایف</a><a routerLink="/notifications">اعلان‌ها</a><a routerLink="/audit">گزارش رویدادها</a><button class="logout" (click)="auth.logout()">خروج</button></aside>
<main class="main"><router-outlet/></main></div><ng-template #publicView><router-outlet/></ng-template>`,
styleUrls:['./app.component.css']})
export class AppComponent {constructor(public auth:AuthService){}}
