import { TestBed } from '@angular/core/testing';

import { MtMessageLoadService } from './mt-message-load.service';

describe('MtMessageLoadService', () => {
  let service: MtMessageLoadService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MtMessageLoadService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
