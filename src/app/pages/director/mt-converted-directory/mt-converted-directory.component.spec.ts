import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MtConvertedDirectoryComponent } from './mt-converted-directory.component';

describe('MtConvertedDirectoryComponent', () => {
  let component: MtConvertedDirectoryComponent;
  let fixture: ComponentFixture<MtConvertedDirectoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MtConvertedDirectoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MtConvertedDirectoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
