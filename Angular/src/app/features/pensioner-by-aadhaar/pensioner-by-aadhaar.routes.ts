import { Routes } from '@angular/router';

export const PENSIONER_BY_AADHAAR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pensioner-by-aadhaar.component').then(m => m.PensionerByAadhaarComponent)
  }
];
