import { Routes } from '@angular/router';

export const PROCESS_PENSION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./process-pension.component').then(m => m.ProcessPensionComponent)
  }
];
