import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppHdrViewerComponent } from './app-hdr-viewer.component';

describe('AppHdrViewerComponent', () => {
  let component: AppHdrViewerComponent;
  let fixture: ComponentFixture<AppHdrViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppHdrViewerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppHdrViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
