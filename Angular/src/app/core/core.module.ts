import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { AppLayoutComponent } from './layout/app-layout.component';
import { ProfileComponent } from './pages/profile.component';
import { NotFoundComponent } from './pages/not-found.component';

@NgModule({
  declarations: [AppLayoutComponent, ProfileComponent, NotFoundComponent],
  imports: [SharedModule, RouterModule],
  exports: [AppLayoutComponent, ProfileComponent, NotFoundComponent]
})
export class CoreModule { }
