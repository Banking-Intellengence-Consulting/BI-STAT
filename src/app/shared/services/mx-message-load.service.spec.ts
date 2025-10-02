import { TestBed } from '@angular/core/testing';

import { MxMessageLoadService } from './mx-message-load.service';

describe('MxMessageLoadService', () => {
  let service: MxMessageLoadService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MxMessageLoadService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
