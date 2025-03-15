import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopayPop1Component } from './popay-pop1.component';

describe('PopayPop1Component', () => {
  let component: PopayPop1Component;
  let fixture: ComponentFixture<PopayPop1Component>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PopayPop1Component]
    });
    fixture = TestBed.createComponent(PopayPop1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
