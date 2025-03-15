import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayinReconcileReportListComponent } from './payin-reconcile-report-list.component';

describe('PayinReconcileReportListComponent', () => {
  let component: PayinReconcileReportListComponent;
  let fixture: ComponentFixture<PayinReconcileReportListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PayinReconcileReportListComponent]
    });
    fixture = TestBed.createComponent(PayinReconcileReportListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
