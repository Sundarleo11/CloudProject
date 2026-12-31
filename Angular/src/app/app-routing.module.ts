import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuard } from './core/auth/auth.guard';
import { AppLayoutComponent } from './core/layout/app-layout.component';
import { NotFoundComponent } from './core/pages/not-found.component';
import { ProfileComponent } from './core/pages/profile.component';
import { LoginComponent } from './features/auth/login.component';
import { UnauthorizedComponent } from './features/auth/unauthorized.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: './features/dashboard/dashboard.module#DashboardModule'
      },
      {
        path: 'pensionerDetails',
        loadChildren: './features/pensioner-details/pensioner-details.module#PensionerDetailsModule'
      },
      {
        path: 'pensionDisbursement',
        loadChildren: './features/pension-disbursement/pension-disbursement.module#PensionDisbursementModule'
      },
      {
        path: 'pensionDetail',
        loadChildren: './features/pension-detail/pension-detail.module#PensionDetailModule'
      },
      {
        path: 'processPension',
        loadChildren: './features/process-pension/process-pension.module#ProcessPensionModule'
      },
      {
        path: 'pensionerByAadhaar',
        loadChildren: './features/pensioner-by-aadhaar/pensioner-by-aadhaar.module#PensionerByAadhaarModule'
      },
      { path: 'pensionerByAaadhar', redirectTo: 'pensionerByAadhaar', pathMatch: 'full' },
      { path: 'home', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'profile', component: ProfileComponent },
      { path: 'not-found', component: NotFoundComponent }
    ]
  },
  { path: '**', redirectTo: 'not-found' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
