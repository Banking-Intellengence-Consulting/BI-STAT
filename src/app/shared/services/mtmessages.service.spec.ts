import { TestBed } from '@angular/core/testing';

import { MTMessagesService } from './mtmessages.service';

describe('MTMessagesService', () => {
  let service: MTMessagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MTMessagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
