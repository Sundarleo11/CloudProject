import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PensionDisbursementComponent } from './pension-disbursement.component';

@NgModule({
  declarations: [PensionDisbursementComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([{ path: '', component: PensionDisbursementComponent }])
  ]
})
export class PensionDisbursementModule { }
