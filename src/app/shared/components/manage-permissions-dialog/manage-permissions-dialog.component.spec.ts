import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManagePermissionsDialogComponent } from './manage-permissions-dialog.component';

describe('ManagePermissionsDialogComponent', () => {
  let component: ManagePermissionsDialogComponent;
  let fixture: ComponentFixture<ManagePermissionsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManagePermissionsDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManagePermissionsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
