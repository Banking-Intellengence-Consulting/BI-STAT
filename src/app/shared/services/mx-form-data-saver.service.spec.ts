import { TestBed } from '@angular/core/testing';

import { MxFormDataSaverService } from './mx-form-data-saver.service';

describe('MxFormDataSaverService', () => {
  let service: MxFormDataSaverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MxFormDataSaverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
