import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AmountTransferListComponent } from './amount-transfer-list.component';

describe('AmountTransferListComponent', () => {
  let component: AmountTransferListComponent;
  let fixture: ComponentFixture<AmountTransferListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AmountTransferListComponent]
    });
    fixture = TestBed.createComponent(AmountTransferListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
