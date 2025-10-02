import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MtNakDirectoryComponent } from './mt-nak-directory.component';

describe('MtNakDirectoryComponent', () => {
  let component: MtNakDirectoryComponent;
  let fixture: ComponentFixture<MtNakDirectoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MtNakDirectoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MtNakDirectoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
