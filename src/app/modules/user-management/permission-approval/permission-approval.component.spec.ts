import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermissionApprovalComponent } from './permission-approval.component';

describe('PermissionApprovalComponent', () => {
  let component: PermissionApprovalComponent;
  let fixture: ComponentFixture<PermissionApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermissionApprovalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PermissionApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
