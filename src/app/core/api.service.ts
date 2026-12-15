import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
declare global { interface Window { __env?: { apiUrl?: string } } }
const API_URL = window.__env?.apiUrl || environment.apiUrl;
@Injectable({providedIn:'root'})
export class ApiService {
  constructor(private http:HttpClient){}
  get<T=any>(path:string){return this.http.get<T>(`${API_URL}${path}`);}
  post<T=any>(path:string,body:any){return this.http.post<T>(`${API_URL}${path}`,body);}
  patch<T=any>(path:string,body:any={}){return this.http.patch<T>(`${API_URL}${path}`,body);}
  delete<T=any>(path:string){return this.http.delete<T>(`${API_URL}${path}`);}
  uploadDocument(form:FormData){return this.http.post<any>(`${API_URL}/documents`,form);}
  downloadDocument(id:string){return this.http.get(`${API_URL}/documents/${id}/download`,{responseType:'blob'});}
}
