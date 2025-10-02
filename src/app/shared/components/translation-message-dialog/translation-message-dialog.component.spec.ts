import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslationMessageDialogComponent } from './translation-message-dialog.component';

describe('TranslationMessageDialogComponent', () => {
  let component: TranslationMessageDialogComponent;
  let fixture: ComponentFixture<TranslationMessageDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslationMessageDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TranslationMessageDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
