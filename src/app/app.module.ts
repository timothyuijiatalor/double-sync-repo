import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { LoadingComponent } from './loading/loading.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FlutterwaveModule } from "flutterwave-angular-v3"
import { AppComponent } from './app.component';
import { SuccessfulPaymentComponent } from './successful-payment/successful-payment.component';
import { ProcessPaymentComponent } from './process-payment/process-payment.component';
import { AppRoutingModule } from './app-routing.module';

@NgModule({ 
    declarations: [
        AppComponent,
        SuccessfulPaymentComponent,
        ProcessPaymentComponent,
        LoadingComponent
    ],
    bootstrap: [AppComponent], 
    imports: [
        BrowserModule,
        AppRoutingModule,
        MatButtonModule,
        MatDialogModule,
        BrowserAnimationsModule,
        FlutterwaveModule
    ], 
    providers: [provideHttpClient(withInterceptorsFromDi())] })
export class AppModule { }
