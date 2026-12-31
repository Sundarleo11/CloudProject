import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';
import { PensionApiService } from './pension-api.service';
import { PensionerInput } from '../../interface/PensionerInput';
import { ProcessPensionInput } from '../../interface/ProcessPensionInput';

describe('PensionApiService', () => {
  let api: PensionApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PensionApiService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    api = TestBed.inject(PensionApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets the pensioner list from the existing endpoint', () => {
    api.getPensionerDetails().subscribe();

    const request = http.expectOne(environment.apiBaseUrl + '/pensioner/api/getAllPensioner');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('gets a pensioner by the encoded Aadhaar number', () => {
    api.getPensionerByAadhaar('123456789012').subscribe();

    const request = http.expectOne(environment.apiBaseUrl + '/pensioner/api/PensionerDetailByAadhaar/123456789012');
    expect(request.request.method).toBe('GET');
    request.flush({});
  });

  it('posts the existing pension-detail payload', () => {
    const input: PensionerInput = {
      aadharNumber: 123456789012,
      name: 'Test User',
      dateOfBirth: '1980-01-01',
      pan: 'ABCDE1234F',
      pensionType: 'Self'
    };

    api.getPensionDetail(input).subscribe();

    const request = http.expectOne(environment.apiBaseUrl + '/process/api/PensionDetail');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
    request.flush({});
  });

  it('posts the existing process-pension payload', () => {
    const input: ProcessPensionInput = {
      aadharNumber: 123456789012,
      pensionAmount: 12500,
      bankCharge: 500
    };

    api.processPension(input).subscribe();

    const request = http.expectOne(environment.apiBaseUrl + '/process/api/ProcessPension');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
    request.flush({});
  });

  it('posts the existing disbursement payload', () => {
    const input: ProcessPensionInput = {
      aadharNumber: 123456789012,
      pensionAmount: 12500,
      bankCharge: 500
    };

    api.disbursePension(input).subscribe();

    const request = http.expectOne(environment.apiBaseUrl + '/disbursement/api/disbursePension');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(input);
    request.flush({});
  });
});
