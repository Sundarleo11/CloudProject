import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PensionerByAadhaarComponent } from './pensioner-by-aadhaar.component';

@NgModule({
  declarations: [PensionerByAadhaarComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([{ path: '', component: PensionerByAadhaarComponent }])
  ]
})
export class PensionerByAadhaarModule { }
