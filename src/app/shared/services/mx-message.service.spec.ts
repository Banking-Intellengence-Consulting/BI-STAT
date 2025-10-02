import { TestBed } from '@angular/core/testing';

import { MxMessageService } from './mx-message.service';

describe('MxMessageService', () => {
  let service: MxMessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MxMessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
