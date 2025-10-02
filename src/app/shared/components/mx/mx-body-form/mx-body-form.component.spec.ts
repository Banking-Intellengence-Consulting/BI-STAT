import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MxBodyFormComponent } from './mx-body-form.component';

describe('MxBodyFormComponent', () => {
  let component: MxBodyFormComponent;
  let fixture: ComponentFixture<MxBodyFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MxBodyFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MxBodyFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
