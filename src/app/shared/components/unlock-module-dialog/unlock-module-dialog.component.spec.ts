import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnlockModuleDialogComponent } from './unlock-module-dialog.component';

describe('UnlockModuleDialogComponent', () => {
  let component: UnlockModuleDialogComponent;
  let fixture: ComponentFixture<UnlockModuleDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnlockModuleDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnlockModuleDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
