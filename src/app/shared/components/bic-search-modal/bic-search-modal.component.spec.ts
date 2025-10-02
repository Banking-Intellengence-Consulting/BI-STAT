import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BicSearchModalComponent } from './bic-search-modal.component';

describe('BicSearchModalComponent', () => {
  let component: BicSearchModalComponent;
  let fixture: ComponentFixture<BicSearchModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BicSearchModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BicSearchModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
