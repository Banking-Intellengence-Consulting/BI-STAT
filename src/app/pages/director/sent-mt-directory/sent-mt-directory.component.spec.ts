import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SentMtDirectoryComponent } from './sent-mt-directory.component';

describe('SentMtDirectoryComponent', () => {
  let component: SentMtDirectoryComponent;
  let fixture: ComponentFixture<SentMtDirectoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SentMtDirectoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SentMtDirectoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
