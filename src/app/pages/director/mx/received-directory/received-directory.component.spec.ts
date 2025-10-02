import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReceivedDirectoryComponent } from './received-directory.component';

describe('ReceivedDirectoryComponent', () => {
  let component: ReceivedDirectoryComponent;
  let fixture: ComponentFixture<ReceivedDirectoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReceivedDirectoryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReceivedDirectoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
