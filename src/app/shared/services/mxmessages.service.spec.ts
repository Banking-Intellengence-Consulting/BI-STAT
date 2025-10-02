import { TestBed } from '@angular/core/testing';

import { MxmessagesService } from './mxmessages.service';

describe('MxmessagesService', () => {
  let service: MxmessagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MxmessagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
