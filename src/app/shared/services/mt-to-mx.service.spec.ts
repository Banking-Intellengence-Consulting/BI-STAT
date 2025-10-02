import { TestBed } from '@angular/core/testing';

import { MtToMxService } from './mt-to-mx.service';

describe('MtToMxService', () => {
  let service: MtToMxService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MtToMxService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
