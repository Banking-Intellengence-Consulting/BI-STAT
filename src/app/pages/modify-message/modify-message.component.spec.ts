import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModifyMessageComponent } from './modify-message.component';

describe('ModifyMessageComponent', () => {
  let component: ModifyMessageComponent;
  let fixture: ComponentFixture<ModifyMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModifyMessageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModifyMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
