import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebhookLogComponent } from './webhook-log.component';

describe('WebhookLogComponent', () => {
  let component: WebhookLogComponent;
  let fixture: ComponentFixture<WebhookLogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [WebhookLogComponent]
    });
    fixture = TestBed.createComponent(WebhookLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
