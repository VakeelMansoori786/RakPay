import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WpayComponent } from './wpay.component';

describe('WpayComponent', () => {
  let component: WpayComponent;
  let fixture: ComponentFixture<WpayComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [WpayComponent]
    });
    fixture = TestBed.createComponent(WpayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
