import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { BlankComponent } from './blank/blank.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { ProcessPaymentComponent } from './process-payment/process-payment.component';
import { SuccessfulPaymentComponent } from './successful-payment/successful-payment.component';

const routes: Routes = [
  {path: '', component: BlankComponent},
  {path: 'payment/:enc-params', component: ProcessPaymentComponent},
  {path: ':enc-params', component: ProcessPaymentComponent},
  {path: 'successful-payment', component: SuccessfulPaymentComponent},
  {path: '**', component: PageNotFoundComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {})],
  exports: [RouterModule]
})
export class AppRoutingModule { }
