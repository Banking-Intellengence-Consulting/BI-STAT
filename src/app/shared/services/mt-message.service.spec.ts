import { TestBed } from '@angular/core/testing';

import { MtMessageService } from './mt-message.service';

describe('MtMessageService', () => {
  let service: MtMessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MtMessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
