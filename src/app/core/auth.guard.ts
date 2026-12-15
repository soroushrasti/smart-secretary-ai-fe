import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
/** Staff-only pages (dashboard, patients, ...). Doctors/patients are sent to /portal. */
export const authGuard:CanActivateFn=()=>{
  const auth=inject(AuthService),router=inject(Router);
  if(!auth.isLoggedIn())return router.parseUrl('/login');
  return auth.isStaff()?true:router.parseUrl('/portal');
};
/** Any logged-in user. */
export const loggedInGuard:CanActivateFn=()=>{
  const auth=inject(AuthService);
  return auth.isLoggedIn()?true:inject(Router).parseUrl('/login');
};
