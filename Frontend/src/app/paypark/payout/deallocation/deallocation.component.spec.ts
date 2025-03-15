import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeallocationComponent } from './deallocation.component';

describe('DeallocationComponent', () => {
  let component: DeallocationComponent;
  let fixture: ComponentFixture<DeallocationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeallocationComponent]
    });
    fixture = TestBed.createComponent(DeallocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
