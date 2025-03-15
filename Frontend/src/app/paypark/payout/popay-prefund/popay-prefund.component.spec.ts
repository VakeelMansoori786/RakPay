import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopayPrefundComponent } from './popay-prefund.component';

describe('PopayPrefundComponent', () => {
  let component: PopayPrefundComponent;
  let fixture: ComponentFixture<PopayPrefundComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PopayPrefundComponent]
    });
    fixture = TestBed.createComponent(PopayPrefundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
