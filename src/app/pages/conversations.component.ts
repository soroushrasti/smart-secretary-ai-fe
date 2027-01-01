import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
@Component({standalone:true,imports:[NgFor,NgIf,DatePipe,FormsModule],template:`
<div class="layout"><aside class="panel list"><h2>گفتگوها</h2><button class="secondary" (click)="load()">به‌روزرسانی</button><button class="conversation" *ngFor="let c of conversations" (click)="open(c)" [class.active]="selected?.id===c.id"><strong>{{c.channel}} · {{c.external_id||'گفتگوی وب'}}</strong><small>{{c.status}} · {{c.assigned_to_human?'ارجاع‌شده به اپراتور':'در صف منشی هوشمند'}}</small></button></aside>
<main class="panel chat"><h2>{{selected?'گفتگو':'شروع گفتگوی جدید'}}</h2><div class="messages" *ngIf="selected"><div *ngFor="let m of messages" class="bubble" [class.out]="m.direction==='outbound'"><small>{{m.direction==='inbound'?'مراجع':'پاسخ' }} · {{m.created_at|date:'short'}}</small><p>{{m.content}}</p></div></div><p *ngIf="!selected" class="muted">پیام جدید را بنویسید تا یک گفتگو ساخته شود.</p><form (ngSubmit)="send()"><textarea name="message" [(ngModel)]="draft" rows="3" placeholder="متن پیام..." required></textarea><button [disabled]="!draft.trim()">ارسال</button><button type="button" class="secondary" *ngIf="selected&&!selected.assigned_to_human" (click)="handoff()">ارجاع به اپراتور</button></form><p class="error">{{error}}</p></main></div>`,styles:[`
:host {
  display: block;
  direction: rtl;
  color: #45566B;
}

.layout {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 18px;
  align-items: stretch;
}

.panel {
  background: #FFF7FA;
  border: 1px solid #F0DCE5;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 4px 18px rgba(115, 155, 196, 0.08);
}

.panel h2 {
  color: #52677F;
  font-size: 20px;
  font-weight: 700;
  margin: 0 0 18px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 80vh;
  overflow-y: auto;
  background: #FFFFFF;
}

.conversation {
  width: 100%;
  text-align: right;
  background: #F8F4F7;
  color: #52677F;
  border: 1px solid #EADDE5;
  padding: 14px;
  border-radius: 12px;
  cursor: pointer;
  transition: all .2s ease;
  font: inherit;
}

.conversation:hover {
  background: #F8E8EE;
  border-color: #E8AFC1;
  transform: translateY(-1px);
}

.conversation.active {
  border: 1.5px solid #739BC4;
  background: #EAF2FA;
  box-shadow: 0 2px 8px rgba(115, 155, 196, .12);
}

.conversation strong {
  display: block;
  color: #52677F;
  font-size: 14px;
}

.conversation small {
  display: block;
  color: #8495A8;
  margin-top: 7px;
  font-size: 12px;
}

.chat {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
}

.messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 8px;
  background: #FFF9FB;
  border-radius: 14px;
}

.bubble {
  max-width: 85%;
  background: #F8E8EE;
  color: #684E5A;
  padding: 13px 16px;
  border-radius: 15px 15px 15px 4px;
  align-self: flex-start;
  white-space: pre-wrap;
  box-shadow: 0 2px 7px rgba(198, 95, 123, .07);
  overflow-wrap: anywhere;
}

.bubble.out {
  background: #DCE7F2;
  color: #405B78;
  align-self: flex-end;
  border-radius: 15px 15px 4px 15px;
  box-shadow: 0 2px 7px rgba(115, 155, 196, .09);
}

.bubble p {
  margin: 7px 0 0;
  line-height: 1.8;
}

.bubble small {
  color: #8292A4;
  font-size: 11px;
}

.muted {
  color: #94A3B8;
  padding: 18px;
  text-align: center;
}

form {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  flex-wrap: wrap;
  margin-top: 16px;
}

textarea {
  flex: 1;
  min-width: 220px;
  padding: 14px;
  border: 1px solid #DCE3EC;
  border-radius: 12px;
  background: #FFF7FA;
  color: #45566B;
  font: inherit;
  resize: vertical;
  outline: none;
  transition: border-color .2s, box-shadow .2s;
}

textarea:focus {
  border-color: #A9C5E0;
  box-shadow: 0 0 0 3px rgba(169, 197, 224, .2);
}

textarea::placeholder {
  color: #A0AAB7;
}

button {
  background: #739BC4;
  color: white;
  border: 0;
  border-radius: 10px;
  padding: 11px 18px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: all .2s ease;
}

button:hover:not(:disabled) {
  background: #5F87B1;
  transform: translateY(-1px);
}

button:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.secondary {
  background: #D98B9B;
  color: white;
}

.secondary:hover:not(:disabled) {
  background: #C97889;
}

.error {
  color: #C65F7B;
  font-size: 13px;
  margin-top: 10px;
}

@media(max-width:800px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .list {
    max-height: 260px;
  }

  .chat {
    min-height: 60vh;
  }

  .bubble {
    max-width: 95%;
  }

  textarea {
    min-width: 100%;
  }
}
`]})
export class ConversationsComponent implements OnInit{
 conversations:any[]=[];messages:any[]=[];selected:any=null;draft='';error='';
 constructor(private api:ApiService){}
 ngOnInit(){this.load();}
 load(){this.api.get<any[]>('/conversations').subscribe({next:x=>this.conversations=x,error:()=>this.error='بارگذاری گفتگوها ناموفق بود.'});}
 open(c:any){this.selected=c;this.api.get<any[]>(`/conversations/${c.id}/messages`).subscribe({next:x=>this.messages=x,error:()=>this.error='بارگذاری پیام‌ها ناموفق بود.'});}
 send(){const text=this.draft.trim();if(!text)return;this.error='';if(this.selected?.assigned_to_human){this.api.post(`/conversations/${this.selected.id}/messages`,{content:text}).subscribe({next:()=>{this.draft='';this.open(this.selected);},error:e=>this.error=e.error?.detail||'ارسال پیام ناموفق بود.'});return;}const body:any={message:text,channel:'web'};if(this.selected)body.conversation_id=this.selected.id;this.api.post<any>('/agent/message',body).subscribe({next:r=>{this.draft='';this.load();this.api.get<any[]>(`/conversations/${r.conversation_id}/messages`).subscribe(x=>{this.messages=x;this.api.get<any[]>('/conversations').subscribe(rows=>{this.conversations=rows;this.selected=rows.find(y=>y.id===r.conversation_id)||this.selected;});});},error:e=>this.error=e.error?.detail||'ارسال پیام ناموفق بود.'});}
 handoff(){if(!this.selected)return;this.api.post(`/conversations/${this.selected.id}/handoff`,{}).subscribe(()=>{this.selected.assigned_to_human=true;this.load();});}
}
