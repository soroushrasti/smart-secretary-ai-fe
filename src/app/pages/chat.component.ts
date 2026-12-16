import { Component, ElementRef, OnInit, ViewChild, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';

interface Slot { index: number; start_at: string; label: string; }
interface Msg { role: 'user' | 'assistant'; content: string; slots?: Slot[]; doctor?: string; appointment?: any; pending?: boolean; }

/** Public front door: talk to the clinic's AI secretary (Temporal-backed agent) and book an appointment. */
@Component({
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, RouterLink],
  template: `
<div class="page">
  <header class="top">
    <div class="logo"><span class="spark">✦</span> منشی هوشمند</div>
    <nav><a routerLink="/register">ثبت‌نام</a><a routerLink="/login" class="ghost">ورود پرسنل</a></nav>
  </header>

  <section class="hero" *ngIf="messages().length===0">
    <h1>نوبت‌گیری با گفتگو، در چند ثانیه</h1>
    <p>فقط بنویسید چه پزشک یا تخصصی می‌خواهید؛ منشی هوشمند زمان‌های خالی را پیدا می‌کند و نوبت را برایتان رزرو می‌کند.</p>
    <div class="clinic-pick" *ngIf="clinics.length>1">
      <label>کلینیک</label>
      <select [(ngModel)]="slug" (change)="reset()"><option *ngFor="let c of clinics" [value]="c.slug">{{c.name}}</option></select>
    </div>
    <div class="chips"><button *ngFor="let s of suggestions" (click)="send(s)">{{s}}</button></div>
  </section>

  <main class="chat" #scroller>
    <div class="row" *ngFor="let m of messages()" [class.me]="m.role==='user'">
      <div class="avatar" *ngIf="m.role==='assistant'">✦</div>
      <div class="bubble" [class.typing]="m.pending">
        <ng-container *ngIf="!m.pending; else dots"><span class="text">{{m.content}}</span></ng-container>
        <ng-template #dots><span class="dot"></span><span class="dot"></span><span class="dot"></span></ng-template>
        <div class="slots" *ngIf="m.slots?.length">
          <button *ngFor="let s of m.slots" (click)="pick(s, m.doctor)"><b>{{s.index}}</b> {{s.label}}</button>
        </div>
        <div class="ticket" *ngIf="m.appointment">
          <div class="tick">✓ نوبت ثبت شد</div>
          <div>{{m.appointment.doctor}} · {{m.appointment.service}}</div>
          <div class="when">{{m.appointment.label}}</div>
        </div>
      </div>
    </div>
  </main>

  <form class="composer" (ngSubmit)="send(draft)">
    <input name="d" [(ngModel)]="draft" [disabled]="busy" autocomplete="off" placeholder="پیام خود را بنویسید… مثلاً «وقت دکتر پوست می‌خواهم»" />
    <button [disabled]="busy||!draft.trim()" aria-label="ارسال">➤</button>
  </form>
  <p class="foot">این دستیار فقط امور اداری و نوبت‌دهی را انجام می‌دهد و توصیهٔ درمانی ارائه نمی‌کند.</p>
</div>`,
  styles: [`
:host{display:block}
.page{min-height:100vh;display:flex;flex-direction:column;max-width:860px;margin:0 auto;padding:0 16px;background:
 radial-gradient(900px 400px at 85% -10%,#c7d2fe55,transparent),radial-gradient(700px 400px at 0% 0%,#a5f3fc44,transparent)}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 0}
.logo{font-weight:800;font-size:20px;color:#1e1b4b}.spark{color:#6366f1}
nav{display:flex;gap:10px}nav a{text-decoration:none;color:#4338ca;padding:8px 14px;border-radius:999px;font-size:14px}
nav a.ghost{background:#eef2ff}
.hero{text-align:center;padding:36px 0 8px}
.hero h1{font-size:clamp(26px,5vw,40px);font-weight:800;background:linear-gradient(90deg,#4338ca,#0ea5e9);-webkit-background-clip:text;background-clip:text;color:transparent;margin:0 0 12px}
.hero p{color:#475569;max-width:560px;margin:0 auto 22px;line-height:1.9}
.clinic-pick{display:inline-flex;gap:8px;align-items:center;margin-bottom:16px}
.clinic-pick select{padding:8px 12px;border-radius:10px;border:1px solid #c7d2fe;background:#fff;font:inherit}
.chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.chips button{background:#fff;border:1px solid #e0e7ff;color:#3730a3;padding:10px 16px;border-radius:999px;cursor:pointer;box-shadow:0 2px 8px #6366f114;transition:.15s}
.chips button:hover{transform:translateY(-2px);box-shadow:0 6px 16px #6366f133}
.chat{flex:1;display:flex;flex-direction:column;gap:14px;padding:18px 0;overflow-y:auto}
.row{display:flex;gap:10px;align-items:flex-end;animation:in .25s ease}.row.me{flex-direction:row-reverse}
.avatar{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#0ea5e9);color:#fff;display:grid;place-items:center;flex:none}
.bubble{max-width:78%;background:#fff;border:1px solid #e5e7eb;border-radius:18px 18px 18px 4px;padding:12px 16px;line-height:1.9;white-space:pre-wrap;box-shadow:0 2px 10px #0f172a0d}
.row.me .bubble{background:linear-gradient(135deg,#4f46e5,#6366f1);color:#fff;border:0;border-radius:18px 18px 4px 18px}
.slots{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.slots button{background:#eef2ff;border:1px solid #c7d2fe;color:#3730a3;border-radius:12px;padding:8px 12px;cursor:pointer;font:inherit;font-size:13px}
.slots button:hover{background:#e0e7ff}.slots b{background:#4f46e5;color:#fff;border-radius:6px;padding:0 6px;margin-left:6px}
.ticket{margin-top:10px;border:1px dashed #34d399;background:#ecfdf5;color:#065f46;border-radius:14px;padding:12px 14px}
.tick{font-weight:700}.when{font-size:13px;opacity:.85}
.dot{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#94a3b8;animation:b 1s infinite}.dot:nth-child(2){animation-delay:.15s}.dot:nth-child(3){animation-delay:.3s}
.composer{position:sticky;bottom:12px;display:flex;gap:8px;background:#fff;border:1px solid #c7d2fe;border-radius:999px;padding:6px;box-shadow:0 10px 30px #4f46e522}
.composer input{flex:1;border:0;outline:0;padding:10px 16px;font:inherit;background:transparent;border-radius:999px}
.composer button{width:46px;height:46px;border:0;border-radius:50%;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;font-size:18px;cursor:pointer;transform:scaleX(-1)}
.composer button:disabled{opacity:.45;cursor:default}
.foot{text-align:center;color:#94a3b8;font-size:12px;margin:10px 0 16px}
@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes b{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
`]
})
export class ChatComponent implements OnInit {
  @ViewChild('scroller') scroller?: ElementRef<HTMLElement>;
  messages = signal<Msg[]>([]);
  clinics: { slug: string; name: string }[] = [];
  slug = localStorage.getItem('ssa_chat_clinic') || '';
  draft = ''; busy = false;
  convId: string | null = null; token: string | null = null;
  suggestions = ['وقت دکتر پوست می‌خواهم', 'چه پزشکانی دارید؟', 'نوبت من را لغو کن'];
  constructor(private api: ApiService) {}
  ngOnInit() {
    this.api.get<{ slug: string; name: string }[]>('/public/clinics').subscribe({
      next: c => { this.clinics = c; if (!c.find(x => x.slug === this.slug)) this.slug = c[0]?.slug || ''; this.restore(); },
      error: () => this.push({ role: 'assistant', content: 'ارتباط با سرور برقرار نشد.' })
    });
  }
  private restore() {
    const id = localStorage.getItem('ssa_chat_id'), t = localStorage.getItem('ssa_chat_token');
    if (!id || !t) return;
    this.api.get<Msg[]>(`/public/chat/${id}?token=${encodeURIComponent(t)}`).subscribe({
      next: h => { this.convId = id; this.token = t; this.messages.set(h); this.scroll(); },
      error: () => this.reset()
    });
  }
  reset() {
    this.convId = this.token = null; this.messages.set([]);
    localStorage.removeItem('ssa_chat_id'); localStorage.removeItem('ssa_chat_token');
    localStorage.setItem('ssa_chat_clinic', this.slug);
  }
  pick(s: Slot, doctor?: string) { this.send(`رزرو ${s.index}`); }
  private push(m: Msg) { this.messages.update(a => [...a, m]); this.scroll(); }
  private scroll() { setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }), 30); }
  send(text: string) {
    text = (text || '').trim();
    if (!text || this.busy || !this.slug) return;
    this.busy = true; this.draft = '';
    this.push({ role: 'user', content: text });
    this.push({ role: 'assistant', content: '', pending: true });
    this.api.post<any>('/public/chat', { clinic_slug: this.slug, message: text, conversation_id: this.convId, session_token: this.token }).subscribe({
      next: r => {
        this.convId = r.conversation_id; this.token = r.session_token;
        localStorage.setItem('ssa_chat_id', r.conversation_id); localStorage.setItem('ssa_chat_token', r.session_token);
        this.messages.update(a => [...a.slice(0, -1), { role: 'assistant', content: r.reply, slots: r.slots?.items, doctor: r.slots?.doctor, appointment: r.appointment }]);
        this.busy = false; this.scroll();
      },
      error: e => {
        const msg = e.status === 429 ? 'پیام‌های زیادی ارسال شد؛ کمی صبر کنید.' : 'خطا در ارتباط با منشی هوشمند. دوباره تلاش کنید.';
        this.messages.update(a => [...a.slice(0, -1), { role: 'assistant', content: msg }]); this.busy = false;
      }
    });
  }
}
