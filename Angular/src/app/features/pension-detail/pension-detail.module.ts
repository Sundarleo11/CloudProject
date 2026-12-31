import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PensionDetailComponent } from './pension-detail.component';

@NgModule({
  declarations: [PensionDetailComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([{ path: '', component: PensionDetailComponent }])
  ]
})
export class PensionDetailModule { }
