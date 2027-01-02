import { Routes } from '@angular/router';

export const PENSION_DETAIL_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pension-detail.component').then(m => m.PensionDetailComponent)
  }
];
