import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopayStatusCheckComponent } from './popay-status-check.component';

describe('PopayStatusCheckComponent', () => {
  let component: PopayStatusCheckComponent;
  let fixture: ComponentFixture<PopayStatusCheckComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PopayStatusCheckComponent]
    });
    fixture = TestBed.createComponent(PopayStatusCheckComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
