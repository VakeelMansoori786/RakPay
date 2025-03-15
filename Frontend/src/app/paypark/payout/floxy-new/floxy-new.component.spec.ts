import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FloxyNewComponent } from './floxy-new.component';

describe('FloxyNewComponent', () => {
  let component: FloxyNewComponent;
  let fixture: ComponentFixture<FloxyNewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FloxyNewComponent]
    });
    fixture = TestBed.createComponent(FloxyNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
