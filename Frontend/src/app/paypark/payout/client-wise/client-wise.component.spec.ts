import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientWiseComponent } from './client-wise.component';

describe('ClientWiseComponent', () => {
  let component: ClientWiseComponent;
  let fixture: ComponentFixture<ClientWiseComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ClientWiseComponent]
    });
    fixture = TestBed.createComponent(ClientWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
