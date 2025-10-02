import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FixedLoanDepositComponent } from './fixed-loan-deposit.component';

describe('FixedLoanDepositComponent', () => {
  let component: FixedLoanDepositComponent;
  let fixture: ComponentFixture<FixedLoanDepositComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FixedLoanDepositComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FixedLoanDepositComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
