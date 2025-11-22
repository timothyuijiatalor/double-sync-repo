import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { SuccessfulPaymentComponent } from './successful-payment.component';

describe('SuccessfulPaymentComponent', () => {
  let component: SuccessfulPaymentComponent;
  let fixture: ComponentFixture<SuccessfulPaymentComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SuccessfulPaymentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SuccessfulPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
