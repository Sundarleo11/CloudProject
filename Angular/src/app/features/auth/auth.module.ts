import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { LoginComponent } from './login.component';
import { UnauthorizedComponent } from './unauthorized.component';

@NgModule({
  declarations: [LoginComponent, UnauthorizedComponent],
  imports: [SharedModule, RouterModule],
  exports: [LoginComponent, UnauthorizedComponent]
})
export class AuthModule { }
