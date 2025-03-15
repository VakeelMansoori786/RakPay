import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RushComponent } from './rush.component';

describe('RushComponent', () => {
  let component: RushComponent;
  let fixture: ComponentFixture<RushComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RushComponent]
    });
    fixture = TestBed.createComponent(RushComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
