import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferenceStatusComponent } from './reference-status.component';

describe('ReferenceStatusComponent', () => {
  let component: ReferenceStatusComponent;
  let fixture: ComponentFixture<ReferenceStatusComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReferenceStatusComponent]
    });
    fixture = TestBed.createComponent(ReferenceStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
