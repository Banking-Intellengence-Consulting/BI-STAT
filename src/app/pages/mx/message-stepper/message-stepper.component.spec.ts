import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageStepperComponent } from './message-stepper.component';

describe('MessageStepperComponent', () => {
  let component: MessageStepperComponent;
  let fixture: ComponentFixture<MessageStepperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessageStepperComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageStepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
