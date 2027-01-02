import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { PensionDetail } from '../../interface/PensionDetail';
import { PensionerDetail } from '../../interface/PensionerDetail';
import { PensionerInput } from '../../interface/PensionerInput';
import { ProcessPensionInput } from '../../interface/ProcessPensionInput';
import { ProcessPensionResponse } from '../../interface/ProcessPensionResponse';

@Injectable({
  providedIn: 'root'
})
export class PensionApiService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  getPensionerDetails(): Observable<PensionerDetail[]> {
    return this.http.get<PensionerDetail[]>(this.apiBaseUrl + '/pensioner/api/getAllPensioner');
  }

  getPensionerByAadhaar(aadhaarNumber: string): Observable<PensionerDetail> {
    return this.http.get<PensionerDetail>(
      this.apiBaseUrl + '/pensioner/api/PensionerDetailByAadhaar/' + encodeURIComponent(aadhaarNumber)
    );
  }

  getPensionDetail(input: PensionerInput): Observable<PensionDetail> {
    return this.http.post<PensionDetail>(this.apiBaseUrl + '/process/api/PensionDetail', input);
  }

  processPension(input: ProcessPensionInput): Observable<ProcessPensionResponse> {
    return this.http.post<ProcessPensionResponse>(this.apiBaseUrl + '/process/api/ProcessPension', input);
  }

  disbursePension(input: ProcessPensionInput): Observable<ProcessPensionResponse> {
    return this.http.post<ProcessPensionResponse>(this.apiBaseUrl + '/disbursement/api/disbursePension', input);
  }
}
