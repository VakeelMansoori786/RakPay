import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PayinReconcileComponent } from './payin-reconcile.component';


describe('ReconcileComponent', () => {
  let component: PayinReconcileComponent;
  let fixture: ComponentFixture<PayinReconcileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PayinReconcileComponent]
    });
    fixture = TestBed.createComponent(PayinReconcileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
