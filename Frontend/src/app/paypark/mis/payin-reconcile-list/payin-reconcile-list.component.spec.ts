import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayinReconcileListComponent } from './payin-reconcile-list.component';

describe('PayinReconcileListComponent', () => {
  let component: PayinReconcileListComponent;
  let fixture: ComponentFixture<PayinReconcileListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PayinReconcileListComponent]
    });
    fixture = TestBed.createComponent(PayinReconcileListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
