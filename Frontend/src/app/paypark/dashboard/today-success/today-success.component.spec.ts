import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TodaySuccessComponent } from './today-success.component';

describe('TodaySuccessComponent', () => {
  let component: TodaySuccessComponent;
  let fixture: ComponentFixture<TodaySuccessComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TodaySuccessComponent]
    });
    fixture = TestBed.createComponent(TodaySuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
