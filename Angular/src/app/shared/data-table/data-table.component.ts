import { Component, Input } from '@angular/core';

export interface TableColumn {
  key: string;
  label: string;
  maskAadhaar?: boolean;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.css']
})
export class DataTableComponent {
  @Input() rows: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() emptyMessage = 'No records found.';
  @Input() pageSize = 8;

  searchText = '';
  sortKey = '';
  sortAscending = true;
  page = 1;

  get filteredRows(): any[] {
    const query = this.searchText.trim().toLowerCase();
    const filtered = (this.rows || []).filter(row => {
      return !query || this.columns.some(column =>
        this.value(row, column.key).toLowerCase().indexOf(query) !== -1
      );
    });

    if (this.sortKey) {
      filtered.sort((left, right) => this.compare(left[this.sortKey], right[this.sortKey]));
      if (!this.sortAscending) {
        filtered.reverse();
      }
    }
    return filtered;
  }

  get visibleRows(): any[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
  }

  sortBy(column: TableColumn): void {
    if (this.sortKey === column.key) {
      this.sortAscending = !this.sortAscending;
    } else {
      this.sortKey = column.key;
      this.sortAscending = true;
    }
    this.page = 1;
  }

  displayValue(row: any, column: TableColumn): string {
    const value = row[column.key];
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    const text = String(value);
    return column.maskAadhaar ? '********' + text.slice(-4) : text;
  }

  value(row: any, key: string): string {
    const value = row[key];
    return value === null || value === undefined ? '' : String(value);
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  onSearchChange(): void {
    this.page = 1;
  }

  private compare(left: any, right: any): number {
    if (left === null || left === undefined) {
      return right === null || right === undefined ? 0 : -1;
    }
    if (right === null || right === undefined) {
      return 1;
    }
    if (typeof left === 'number' && typeof right === 'number') {
      return left - right;
    }
    return String(left).localeCompare(String(right));
  }
}
