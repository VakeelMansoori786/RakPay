import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CycleLRamtComponent } from './cycle-lramt.component';

describe('CycleLRamtComponent', () => {
  let component: CycleLRamtComponent;
  let fixture: ComponentFixture<CycleLRamtComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CycleLRamtComponent]
    });
    fixture = TestBed.createComponent(CycleLRamtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
