import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopayPhonepeComponent } from './popay-phonepe.component';

describe('PopayPhonepeComponent', () => {
  let component: PopayPhonepeComponent;
  let fixture: ComponentFixture<PopayPhonepeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PopayPhonepeComponent]
    });
    fixture = TestBed.createComponent(PopayPhonepeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
