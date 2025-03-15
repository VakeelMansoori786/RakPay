import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmountGRTComponent } from './amount-grt.component';

describe('AmountGRTComponent', () => {
  let component: AmountGRTComponent;
  let fixture: ComponentFixture<AmountGRTComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AmountGRTComponent]
    });
    fixture = TestBed.createComponent(AmountGRTComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
