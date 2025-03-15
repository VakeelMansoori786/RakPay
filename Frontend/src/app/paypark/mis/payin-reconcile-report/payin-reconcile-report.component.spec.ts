import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayinReconcilReportComponent } from './payin-reconcile-report.component';

describe('PayinReconcilReportComponent', () => {
  let component: PayinReconcilReportComponent;
  let fixture: ComponentFixture<PayinReconcilReportComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PayinReconcilReportComponent]
    });
    fixture = TestBed.createComponent(PayinReconcilReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
