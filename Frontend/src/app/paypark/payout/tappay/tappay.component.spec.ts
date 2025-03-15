import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TappayComponent } from './tappay.component';

describe('TappayComponent', () => {
  let component: TappayComponent;
  let fixture: ComponentFixture<TappayComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TappayComponent]
    });
    fixture = TestBed.createComponent(TappayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
