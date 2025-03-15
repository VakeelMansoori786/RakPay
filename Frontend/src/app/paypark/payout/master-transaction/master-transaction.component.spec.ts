import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterTransactionComponent } from './master-transaction.component';

describe('MasterTransactionComponent', () => {
  let component: MasterTransactionComponent;
  let fixture: ComponentFixture<MasterTransactionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MasterTransactionComponent]
    });
    fixture = TestBed.createComponent(MasterTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
