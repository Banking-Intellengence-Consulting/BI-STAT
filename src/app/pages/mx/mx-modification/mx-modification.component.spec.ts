import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MxModificationComponent } from './mx-modification.component';

describe('MxModificationComponent', () => {
  let component: MxModificationComponent;
  let fixture: ComponentFixture<MxModificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MxModificationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MxModificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
