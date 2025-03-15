import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeritComponent } from './merit.component';

describe('MeritComponent', () => {
  let component: MeritComponent;
  let fixture: ComponentFixture<MeritComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeritComponent]
    });
    fixture = TestBed.createComponent(MeritComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
