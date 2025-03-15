import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WpayStatusCheckComponent } from './wpay-status-check.component';

describe('WpayStatusCheckComponent', () => {
  let component: WpayStatusCheckComponent;
  let fixture: ComponentFixture<WpayStatusCheckComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [WpayStatusCheckComponent]
    });
    fixture = TestBed.createComponent(WpayStatusCheckComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
