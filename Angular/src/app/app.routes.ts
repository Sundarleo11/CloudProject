import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';
import { AppLayoutComponent } from './core/layout/app-layout.component';
import { NotFoundComponent } from './core/pages/not-found.component';
import { ProfileComponent } from './core/pages/profile.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./features/auth/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES)
      },
      {
        path: 'pensionerDetails',
        loadChildren: () => import('./features/pensioner-details/pensioner-details.routes')
          .then(m => m.PENSIONER_DETAILS_ROUTES)
      },
      {
        path: 'pensionDisbursement',
        loadChildren: () => import('./features/pension-disbursement/pension-disbursement.routes')
          .then(m => m.PENSION_DISBURSEMENT_ROUTES)
      },
      {
        path: 'pensionDetail',
        loadChildren: () => import('./features/pension-detail/pension-detail.routes')
          .then(m => m.PENSION_DETAIL_ROUTES)
      },
      {
        path: 'processPension',
        loadChildren: () => import('./features/process-pension/process-pension.routes')
          .then(m => m.PROCESS_PENSION_ROUTES)
      },
      {
        path: 'pensionerByAadhaar',
        loadChildren: () => import('./features/pensioner-by-aadhaar/pensioner-by-aadhaar.routes')
          .then(m => m.PENSIONER_BY_AADHAAR_ROUTES)
      },
      { path: 'pensionerByAaadhar', redirectTo: 'pensionerByAadhaar', pathMatch: 'full' },
      { path: 'home', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'profile', component: ProfileComponent },
      { path: 'not-found', component: NotFoundComponent }
    ]
  },
  { path: '**', redirectTo: 'not-found' }
];
