import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { PensionApiService } from '../../core/api/pension-api.service';
import { ProcessPensionResponse } from '../../interface/ProcessPensionResponse';
import { ProcessPensionInput } from '../../interface/ProcessPensionInput';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';

interface DisbursementResult extends ProcessPensionResponse {
  aadharNumber: number;
}

@Component({
  selector: 'app-pension-disbursement',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, DataTableComponent],
  templateUrl: './pension-disbursement.component.html',
  styleUrls: ['./pension-disbursement.component.scss']
})
export class PensionDisbursementComponent {
  form: FormGroup;
  rows: DisbursementResult[] = [];
  loading = false;
  submitted = false;
  errorMessage = '';
  readonly columns: TableColumn[] = [
    { key: 'aadharNumber', label: 'Aadhaar Number', maskAadhaar: true },
    { key: 'processPensionStatusCode', label: 'Disbursement Status' }
  ];

  constructor(formBuilder: FormBuilder, private api: PensionApiService) {
    this.form = formBuilder.group({
      aadharNumber: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
      pensionAmount: ['', [Validators.required, Validators.min(0)]],
      bankCharge: ['', [Validators.required, Validators.min(0)]]
    });
  }

  disburse(): void {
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
    this.api.disbursePension(input).subscribe(
      response => {
        this.rows = response ? [{
          aadharNumber: input.aadharNumber,
          processPensionStatusCode: response.processPensionStatusCode
        }] : [];
        this.loading = false;
      },
      () => {
        this.errorMessage = 'Unable to disburse the pension. Please verify the details and try again.';
        this.loading = false;
      }
    );
  }
}
