import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

import { PensionApiService } from '../../core/api/pension-api.service';
import { PensionerDetail } from '../../interface/PensionerDetail';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';

@Component({
  selector: 'app-pensioner-details',
  standalone: true,
  imports: [CommonModule, ButtonModule, DataTableComponent],
  templateUrl: './pensioner-details.component.html',
  styleUrls: ['./pensioner-details.component.scss']
})
export class PensionerDetailsComponent implements OnInit {
  rows: PensionerDetail[] = [];
  loading = true;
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

  constructor(private api: PensionApiService) { }

  ngOnInit(): void {
    this.loadRows();
  }

  loadRows(): void {
    this.loading = true;
    this.errorMessage = '';
    this.api.getPensionerDetails().subscribe(
      rows => {
        this.rows = rows || [];
        this.loading = false;
      },
      () => {
        this.errorMessage = 'Unable to load pensioner details. Please try again.';
        this.loading = false;
      }
    );
  }
}
