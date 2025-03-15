import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchedularCountComponent } from './schedular-count.component';

describe('SchedularCountComponent', () => {
  let component: SchedularCountComponent;
  let fixture: ComponentFixture<SchedularCountComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SchedularCountComponent]
    });
    fixture = TestBed.createComponent(SchedularCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
