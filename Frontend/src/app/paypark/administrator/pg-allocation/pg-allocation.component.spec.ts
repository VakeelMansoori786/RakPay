import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PgAllocationComponent } from './pg-allocation.component';

describe('PgAllocationComponent', () => {
  let component: PgAllocationComponent;
  let fixture: ComponentFixture<PgAllocationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PgAllocationComponent]
    });
    fixture = TestBed.createComponent(PgAllocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
