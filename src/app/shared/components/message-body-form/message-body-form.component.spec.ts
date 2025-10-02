import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageBodyFormComponent } from './message-body-form.component';

describe('MessageBodyFormComponent', () => {
  let component: MessageBodyFormComponent;
  let fixture: ComponentFixture<MessageBodyFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessageBodyFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageBodyFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
