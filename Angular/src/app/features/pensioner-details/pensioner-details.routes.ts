import { Routes } from '@angular/router';

export const PENSIONER_DETAILS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pensioner-details.component').then(m => m.PensionerDetailsComponent)
  }
];
