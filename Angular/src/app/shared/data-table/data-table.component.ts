import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';

export interface TableColumn {
  key: string;
  label: string;
  maskAadhaar?: boolean;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, FormsModule, InputTextModule, TableModule],
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent {
  @Input() rows: unknown[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() emptyMessage = 'No records found.';
  @Input() pageSize = 8;

  searchText = '';

  get filterFields(): string[] {
    return this.columns.map(column => column.key);
  }

  displayValue(row: unknown, column: TableColumn): string {
    const value = row !== null && typeof row === 'object'
      ? (row as Record<string, unknown>)[column.key]
      : undefined;
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    const text = String(value);
   // return column.maskAadhaar ? '********' + text.slice(-4) : text;
    return text;
  }
}
