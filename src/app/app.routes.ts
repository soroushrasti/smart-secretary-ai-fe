import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login.component';
import { ForgotPasswordComponent } from './pages/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password.component';
import { DashboardComponent } from './pages/dashboard.component';
import { DataPageComponent } from './pages/data-page.component';
import { PatientProfileComponent } from './pages/patient-profile.component';
import { AppointmentCalendarComponent } from './pages/appointment-calendar.component';
import { SchedulesComponent } from './pages/schedules.component';
import { DocumentsComponent } from './pages/documents.component';
import { ConversationsComponent } from './pages/conversations.component';
import { RegisterComponent } from './pages/register.component';
import { PortalComponent } from './pages/portal.component';
import { ChatComponent } from './pages/chat.component';
import { authGuard, loggedInGuard } from './core/auth.guard';
import { WorkflowsComponent } from './pages/workflows.component';
export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'portal', component: PortalComponent, canActivate: [loggedInGuard] },
  { path: '', component: ChatComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'schedules', component: SchedulesComponent, canActivate: [authGuard] },
  { path: 'doctors', component: DataPageComponent, data: { title: 'پزشکان', endpoint: '/doctors', kind: 'doctor' }, canActivate: [authGuard] },
  { path: 'services', component: DataPageComponent, data: { title: 'خدمات', endpoint: '/services', kind: 'service' }, canActivate: [authGuard] },
  { path: 'patients/:id', component: PatientProfileComponent, canActivate: [authGuard] },
  { path: 'patients', component: DataPageComponent, data: { title: 'مراجعان', endpoint: '/patients', kind: 'patient' }, canActivate: [authGuard] },
  { path: 'appointments', component: AppointmentCalendarComponent, canActivate: [authGuard] },
  { path: 'conversations', component: ConversationsComponent, canActivate: [authGuard] },
  { path: 'documents', component: DocumentsComponent, canActivate: [authGuard] },
  { path: 'integrations', component: DataPageComponent, data: { title: 'اتصالات', endpoint: '/admin/integrations', kind: 'integrations' }, canActivate: [authGuard] },
  { path: 'tasks', component: DataPageComponent, data: { title: 'وظایف اپراتور', endpoint: '/tasks', kind: 'tasks' }, canActivate: [authGuard] },
  { path: 'audit', component: DataPageComponent, data: { title: 'گزارش رویدادها', endpoint: '/audit-logs', kind: 'audit' }, canActivate: [authGuard] },
  { path: 'notifications', component: DataPageComponent, data: { title: 'اعلان‌ها', endpoint: '/notifications', kind: 'notifications' }, canActivate: [authGuard] },
  { path: 'workflows', component: WorkflowsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];


