import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { PensionApiService } from '../../core/api/pension-api.service';
import { ProcessPensionInput } from '../../interface/ProcessPensionInput';
import { ProcessPensionResponse } from '../../interface/ProcessPensionResponse';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';

interface ProcessPensionResult extends ProcessPensionResponse {
  aadharNumber: number;
}

@Component({
  selector: 'app-process-pension',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, DataTableComponent],
  templateUrl: './process-pension.component.html',
  styleUrls: ['./process-pension.component.scss']
})
export class ProcessPensionComponent {
  form: FormGroup;
  rows: ProcessPensionResult[] = [];
  loading = false;
  submitted = false;
  errorMessage = '';
  readonly columns: TableColumn[] = [
    { key: 'aadharNumber', label: 'Aadhaar Number', maskAadhaar: true },
    { key: 'processPensionStatusCode', label: 'Process Status' }
  ];

  constructor(formBuilder: FormBuilder, private api: PensionApiService) {
    this.form = formBuilder.group({
      aadharNumber: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
      pensionAmount: ['', [Validators.required, Validators.min(0)]],
      bankCharge: ['', [Validators.required, Validators.min(0)]]
    });
  }

  process(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value;
    const input: ProcessPensionInput = {
      aadharNumber: Number(value.aadharNumber),
      pensionAmount: Number(value.pensionAmount),
      bankCharge: Number(value.bankCharge)
    };

    this.loading = true;
    this.submitted = true;
    this.errorMessage = '';
    this.rows = [];
    this.api.processPension(input).subscribe(
      response => {
        this.rows = response ? [{
          aadharNumber: input.aadharNumber,
          processPensionStatusCode: response.processPensionStatusCode
        }] : [];
        this.loading = false;
      },
      () => {
        this.errorMessage = 'Unable to process the pension request. Please verify the details and try again.';
        this.loading = false;
      }
    );
  }
}
