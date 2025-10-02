import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MxApprovalComponent } from './mx-approval.component';

describe('MxApprovalComponent', () => {
  let component: MxApprovalComponent;
  let fixture: ComponentFixture<MxApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MxApprovalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MxApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
