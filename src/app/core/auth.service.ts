import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, switchMap, tap, map } from 'rxjs';
import { environment } from '../../environments/environment';
export type Role = 'admin' | 'secretary' | 'doctor' | 'patient';
export interface RegisterResult { access_token: string; role: Role; tenant_slug: string; }
const API_URL = (window as any).__env?.apiUrl || environment.apiUrl;
@Injectable({providedIn:'root'})
export class AuthService {
  token = signal<string | null>(localStorage.getItem('ssa_token'));
  role = signal<Role | null>(localStorage.getItem('ssa_role') as Role | null);
  constructor(private http:HttpClient, private router:Router) {}
  private store(token:string, role:Role){
    localStorage.setItem('ssa_token',token);localStorage.setItem('ssa_role',role);
    this.token.set(token);this.role.set(role);
  }
  /** Login, then read the role so the app can route staff vs. doctor/patient. */
  login(email:string,password:string,tenant_slug:string):Observable<Role> {
    return this.http.post<{access_token:string}>(`${API_URL}/auth/login`,{email,password,tenant_slug}).pipe(
      switchMap(r=>this.http.get<{role:Role}>(`${API_URL}/auth/me`,{headers:{Authorization:`Bearer ${r.access_token}`}}).pipe(
        tap(me=>this.store(r.access_token,me.role)),map(me=>me.role))));
  }
  registerClinic(body:{clinic_name:string;full_name:string;email:string;password:string}){return this.register('clinic',body);}
  registerDoctor(body:{tenant_slug:string;full_name:string;email:string;password:string;specialty:string}){return this.register('doctor',body);}
  registerPatient(body:{tenant_slug:string;full_name:string;email:string;password:string;phone:string}){return this.register('patient',body);}
  private register(kind:string,body:any){
    return this.http.post<RegisterResult>(`${API_URL}/auth/register/${kind}`,body).pipe(tap(r=>this.store(r.access_token,r.role)));
  }
  clinics(){return this.http.get<{name:string;slug:string}[]>(`${API_URL}/auth/clinics`);}
  homeFor(role:Role|null){return role==='admin'||role==='secretary'?'/dashboard':'/portal';}
  isStaff(){const r=this.role();return r==='admin'||r==='secretary';}
  logout(){localStorage.removeItem('ssa_token');localStorage.removeItem('ssa_role');this.token.set(null);this.role.set(null);this.router.navigate(['/login']);}
  isLoggedIn(){return !!this.token();}
}
