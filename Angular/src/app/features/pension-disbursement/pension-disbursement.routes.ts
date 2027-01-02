import { Routes } from '@angular/router';

export const PENSION_DISBURSEMENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pension-disbursement.component').then(m => m.PensionDisbursementComponent)
  }
];
