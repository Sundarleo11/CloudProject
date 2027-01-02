import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { PensionApiService } from '../../core/api/pension-api.service';
import { PensionerDetail } from '../../interface/PensionerDetail';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';

@Component({
  selector: 'app-pensioner-by-aadhaar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, DataTableComponent],
  templateUrl: './pensioner-by-aadhaar.component.html',
  styleUrls: ['./pensioner-by-aadhaar.component.scss']
})
export class PensionerByAadhaarComponent {
  form: FormGroup;
  rows: PensionerDetail[] = [];
  loading = false;
  searched = false;
  errorMessage = '';
  readonly columns: TableColumn[] = [
    { key: 'aadharNumber', label: 'Aadhaar Number', maskAadhaar: true },
    { key: 'name', label: 'Name' },
    { key: 'dateOfBirth', label: 'Date of Birth' },
    { key: 'pan', label: 'PAN' },
    { key: 'salaryEarned', label: 'Salary' },
    { key: 'allowances', label: 'Allowances' },
    { key: 'pensionType', label: 'Pension Type' },
    { key: 'bankName', label: 'Bank Name' },
    { key: 'accountNumber', label: 'Account Number' },
    { key: 'bankType', label: 'Bank Type' }
  ];

  constructor(formBuilder: FormBuilder, private api: PensionApiService) {
    this.form = formBuilder.group({
      aadharNumber: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]]
    });
  }

  search(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.searched = true;
    this.errorMessage = '';
    this.rows = [];
    this.api.getPensionerByAadhaar(String(this.form.controls.aadharNumber.value)).subscribe(
      row => {
        this.rows = row ? [row] : [];
        this.loading = false;
      },
      () => {
        this.errorMessage = 'Unable to find pensioner details for this Aadhaar number.';
        this.loading = false;
      }
    );
  }
}
