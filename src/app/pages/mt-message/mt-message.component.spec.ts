import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MtMessageComponent } from './mt-message.component';

describe('MtMessageComponent', () => {
  let component: MtMessageComponent;
  let fixture: ComponentFixture<MtMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MtMessageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MtMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
