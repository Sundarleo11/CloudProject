import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { PensionApiService } from '../../core/api/pension-api.service';
import { PensionDetail } from '../../interface/PensionDetail';
import { PensionerInput } from '../../interface/PensionerInput';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';

@Component({
  selector: 'app-pension-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, DataTableComponent],
  templateUrl: './pension-detail.component.html',
  styleUrls: ['./pension-detail.component.scss']
})
export class PensionDetailComponent {
  form: FormGroup;
  rows: PensionDetail[] = [];
  loading = false;
  submitted = false;
  errorMessage = '';
  readonly columns: TableColumn[] = [
    { key: 'name', label: 'Name' },
    { key: 'dateOfBirth', label: 'Date of Birth' },
    { key: 'pan', label: 'PAN' },
    { key: 'pensionType', label: 'Pension Type' },
    { key: 'pensionAmount', label: 'Pension Amount' }
  ];

  constructor(formBuilder: FormBuilder, private api: PensionApiService) {
    this.form = formBuilder.group({
      aadharNumber: ['', [Validators.required, Validators.pattern('^[0-9]{12}$')]],
      name: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      pan: ['', Validators.required],
      pensionType: ['', Validators.required]
    });
  }

  calculate(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value;
    const input: PensionerInput = {
      aadharNumber: Number(value.aadharNumber),
      name: value.name,
      dateOfBirth: value.dateOfBirth,
      pan: value.pan,
      pensionType: value.pensionType
    };

    this.loading = true;
    this.submitted = true;
    this.errorMessage = '';
    this.rows = [];
    this.api.getPensionDetail(input).subscribe(
      result => {
        this.rows = result ? [result] : [];
        this.loading = false;
      },
      () => {
        this.errorMessage = 'Unable to calculate pension details. Please check the entered information.';
        this.loading = false;
      }
    );
  }
}
