import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiPGComponent } from './multi-pg.component';

describe('MultiPGComponent', () => {
  let component: MultiPGComponent;
  let fixture: ComponentFixture<MultiPGComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MultiPGComponent]
    });
    fixture = TestBed.createComponent(MultiPGComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
