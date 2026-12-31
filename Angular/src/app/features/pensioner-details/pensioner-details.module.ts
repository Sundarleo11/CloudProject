import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { PensionerDetailsComponent } from './pensioner-details.component';

@NgModule({
  declarations: [PensionerDetailsComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([{ path: '', component: PensionerDetailsComponent }])
  ]
})
export class PensionerDetailsModule { }
