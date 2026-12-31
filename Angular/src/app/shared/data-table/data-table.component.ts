import { Component, Input } from '@angular/core';

export interface TableColumn {
  key: string;
  label: string;
  maskAadhaar?: boolean;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent {
  @Input() rows: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() emptyMessage = 'No records found.';
  @Input() pageSize = 8;

  searchText = '';

  get filterFields(): string[] {
    return this.columns.map(column => column.key);
  }

  displayValue(row: any, column: TableColumn): string {
    const value = row[column.key];
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    const text = String(value);
    return column.maskAadhaar ? '********' + text.slice(-4) : text;
  }
}
