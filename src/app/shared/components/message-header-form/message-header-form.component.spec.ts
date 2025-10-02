import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageHeaderFormComponent } from './message-header-form.component';

describe('MessageHeaderFormComponent', () => {
  let component: MessageHeaderFormComponent;
  let fixture: ComponentFixture<MessageHeaderFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessageHeaderFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageHeaderFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
