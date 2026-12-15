import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({providedIn:'root'})
export class AuthService {
  token = signal<string | null>(localStorage.getItem('ssa_token'));
  constructor(private http:HttpClient, private router:Router) {}
  login(email:string,password:string,tenant_slug:string) {
    return this.http.post<{access_token:string}>(`${environment.apiUrl}/auth/login`,{email,password,tenant_slug})
      .pipe(tap(r=>{localStorage.setItem('ssa_token',r.access_token);this.token.set(r.access_token);}));
  }
  logout(){localStorage.removeItem('ssa_token');this.token.set(null);this.router.navigate(['/login']);}
  isLoggedIn(){return !!this.token();}
}
