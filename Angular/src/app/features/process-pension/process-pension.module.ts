import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../shared/shared.module';
import { ProcessPensionComponent } from './process-pension.component';

@NgModule({
  declarations: [ProcessPensionComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([{ path: '', component: ProcessPensionComponent }])
  ]
})
export class ProcessPensionModule { }
