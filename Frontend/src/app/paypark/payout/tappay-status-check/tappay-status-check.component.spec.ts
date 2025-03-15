import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TappayStatusCheckComponent } from './tappay-status-check.component';

describe('TappayStatusCheckComponent', () => {
  let component: TappayStatusCheckComponent;
  let fixture: ComponentFixture<TappayStatusCheckComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TappayStatusCheckComponent]
    });
    fixture = TestBed.createComponent(TappayStatusCheckComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
