import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopayBellComponent } from './popay-bell.component';

describe('PopayBellComponent', () => {
  let component: PopayBellComponent;
  let fixture: ComponentFixture<PopayBellComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PopayBellComponent]
    });
    fixture = TestBed.createComponent(PopayBellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
