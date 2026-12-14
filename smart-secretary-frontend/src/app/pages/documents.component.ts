import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
@Component({standalone:true,imports:[NgFor,NgIf,DatePipe,FormsModule],template:`
<h1>اسناد مراجعان</h1><p class="muted">فایل‌های PDF، JPEG و PNG تا ۱۰ مگابایت؛ دسترسی فقط برای کاربران مجاز همان کلینیک</p>
<section class="panel"><h2>بارگذاری سند</h2><form (ngSubmit)="upload()"><input type="text" name="patient" [(ngModel)]="patientId" placeholder="شناسه مراجعه‌کننده (اختیاری)"><input type="file" accept="application/pdf,image/jpeg,image/png" (change)="choose($event)" required><button [disabled]="!file">بارگذاری</button></form><p class="error">{{error}}</p><p class="success">{{success}}</p></section>
<section class="panel"><h2>فهرست اسناد</h2><button class="secondary" (click)="load()">به‌روزرسانی</button><p *ngIf="!items.length">سندی ثبت نشده است.</p><div class="table-wrap"><table *ngIf="items.length"><thead><tr><th>نام فایل</th><th>نوع</th><th>حجم</th><th>تاریخ</th><th></th></tr></thead><tbody><tr *ngFor="let x of items"><td>{{x.filename}}</td><td>{{x.content_type}}</td><td>{{(x.size_bytes/1024).toFixed(1)}} KB</td><td>{{x.created_at | date:'short'}}</td><td><button (click)="download(x)">دریافت</button></td></tr></tbody></table></div></section>`,styles:[`.panel{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:20px;margin:18px 0}form{display:flex;gap:12px;flex-wrap:wrap}input{padding:10px;border:1px solid #cbd5e1;border-radius:8px}button{background:#1d4ed8;color:white;border:0;border-radius:8px;padding:10px 14px;cursor:pointer}.secondary{background:#475569}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse}td,th{text-align:right;padding:10px;border-bottom:1px solid #e2e8f0}.muted{color:#64748b}.error{color:#b91c1c}.success{color:#047857}`]})
export class DocumentsComponent implements OnInit{
 items:any[]=[];file:File|null=null;patientId='';error='';success='';
 constructor(private api:ApiService){}
 ngOnInit(){this.load();}
 load(){this.api.get<any[]>('/documents').subscribe({next:x=>this.items=x,error:()=>this.error='بارگذاری اسناد ناموفق بود.'});}
 choose(event:Event){const input=event.target as HTMLInputElement;this.file=input.files?.[0]||null;}
 upload(){if(!this.file)return;this.error='';this.success='';const data=new FormData();data.append('file',this.file);if(this.patientId)data.append('patient_id',this.patientId);this.api.uploadDocument(data).subscribe({next:()=>{this.success='سند با موفقیت بارگذاری شد.';this.file=null;this.patientId='';this.load();},error:e=>this.error=e.error?.detail||'بارگذاری ناموفق بود.'});}
 download(doc:any){this.api.downloadDocument(doc.id).subscribe(blob=>{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=doc.filename;a.click();URL.revokeObjectURL(url);},()=>this.error='دریافت سند ناموفق بود.');}
}
