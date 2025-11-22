import { Injectable } from '@angular/core';
import { ShareService } from './share.service';
import {
  FlutterwaveService,
  // InlinePaymentOptions,
  // PaymentSuccessResponse,
  AsyncPaymentOptions
} from "flutterwave-angular-v3";
import { ServerService } from './server.service';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  constructor(
    private _server: ServerService, 
    private _share: ShareService,
    private flutterwaveService: FlutterwaveService
  ) { 

  }

  async payWithFlutterwave({
    subAccounts, 
    transRef, 
    email, 
    amount, 
    currency, 
    redirectUrl, 
    paymentTitle='', 
    logoPath='', 
    merchantRef, 
    paymentOptions = [], 
    firstName = '',
    lastName = '',
    phone = ''
  }){       
    const meta = { counsumer_id: "", consumer_mac: "" };
    const flutterwavePublicKey: any = await this.getFlutterwaveApiKey(); 
    
    // const flutterwavePublicKey = "FLWPUBK-52add00c7c266cf1a357968ed81e4af2-X"; // datalab live
    // const flutterwavePublicKey = "FLWPUBK_TEST-c2da9f68245854839852327de0b1743a-X"; // datalab test
    
     const paymentData: AsyncPaymentOptions = {
      public_key: flutterwavePublicKey,
      tx_ref: transRef,
      amount,
      currency, 
      payment_options: paymentOptions.join(", "), 
      meta,      
      customer: {
        name: firstName+" "+lastName,
        email,
        phone_number: phone,
      },
      customizations: {
        title: paymentTitle,
        description: paymentTitle,
        logo: logoPath,
      },
      subaccounts: subAccounts,
    };

    // console.log('flut req3', paymentData);
    this.flutterwaveService.asyncInlinePay(paymentData).then((response: any) => {
      this.flutterwaveService.closePaymentModal(5);
      const {status, customer, currency, flw_ref  } = response;

      if(status === 'successful'){ // when payment is successful
        this._share.updateIsProcessing(true);
        this._server.doPaymentConfirmation(customer.email, currency, flw_ref, 'flutterwave').subscribe(data=>{
            if(data && typeof data === 'object' && data.hasOwnProperty('error') && !data.error && data.hasOwnProperty('data') && typeof data.data == 'object' && data.data.hasOwnProperty('amount') && data.data.amount != null){              
              this.getTransactionDetailsAndRedirect(flw_ref, merchantRef, redirectUrl, email);
            }        
          },error=>{
            console.error(error);
          }      
        );        
      }else{
        // alert('payment not successful');
      }
    });
  }

  getFlutterwaveApiKey(){
    let key: string;

    return new Promise(resolve=>{
      this._server.getFlutterwavePublicKey().subscribe(data=>{
          if(data != null && typeof data == 'object' && data.hasOwnProperty('code') && typeof data.code == 'string' && data.code.length > 0){
            key = data.code;
          }

          resolve(key);
        },error=>{

        },()=>{
        });
      })
      // return key;
  }

  encode(stringParam: string){
    let c1=0;
    let c2=0;
    let c3=0;
    let Base64={_keyStr:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",encode:function(e){var t="";var n,r,i,s,o,u,a;var f=0;e=Base64._utf8_encode(e);while(f<e.length){n=e.charCodeAt(f++);r=e.charCodeAt(f++);i=e.charCodeAt(f++);s=n>>2;o=(n&3)<<4|r>>4;u=(r&15)<<2|i>>6;a=i&63;if(isNaN(r)){u=a=64}else if(isNaN(i)){a=64}t=t+this._keyStr.charAt(s)+this._keyStr.charAt(o)+this._keyStr.charAt(u)+this._keyStr.charAt(a)}return t},decode:function(e){var t="";var n,r,i;var s,o,u,a;var f=0;e=e.replace(/[^A-Za-z0-9\+\/\=]/g,"");while(f<e.length){s=this._keyStr.indexOf(e.charAt(f++));o=this._keyStr.indexOf(e.charAt(f++));u=this._keyStr.indexOf(e.charAt(f++));a=this._keyStr.indexOf(e.charAt(f++));n=s<<2|o>>4;r=(o&15)<<4|u>>2;i=(u&3)<<6|a;t=t+String.fromCharCode(n);if(u!=64){t=t+String.fromCharCode(r)}if(a!=64){t=t+String.fromCharCode(i)}}t=Base64._utf8_decode(t);return t},_utf8_encode:function(e){e=e.replace(/\r\n/g,"\n");var t="";for(var n=0;n<e.length;n++){var r=e.charCodeAt(n);if(r<128){t+=String.fromCharCode(r)}else if(r>127&&r<2048){t+=String.fromCharCode(r>>6|192);t+=String.fromCharCode(r&63|128)}else{t+=String.fromCharCode(r>>12|224);t+=String.fromCharCode(r>>6&63|128);t+=String.fromCharCode(r&63|128)}}return t},_utf8_decode:function(e){var t="";var n=0;var r=c1=c2=0;while(n<e.length){r=e.charCodeAt(n);if(r<128){t+=String.fromCharCode(r);n++}else if(r>191&&r<224){c2=e.charCodeAt(n+1);t+=String.fromCharCode((r&31)<<6|c2&63);n+=2}else{c2=e.charCodeAt(n+1);c3=e.charCodeAt(n+2);t+=String.fromCharCode((r&15)<<12|(c2&63)<<6|c3&63);n+=3}}return t}}

    return Base64.encode(stringParam);
  }

  decode(encodedString: string){
    let c1=0;
    let c2=0;
    let c3=0;
    let Base64={_keyStr:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",encode:function(e){var t="";var n,r,i,s,o,u,a;var f=0;e=Base64._utf8_encode(e);while(f<e.length){n=e.charCodeAt(f++);r=e.charCodeAt(f++);i=e.charCodeAt(f++);s=n>>2;o=(n&3)<<4|r>>4;u=(r&15)<<2|i>>6;a=i&63;if(isNaN(r)){u=a=64}else if(isNaN(i)){a=64}t=t+this._keyStr.charAt(s)+this._keyStr.charAt(o)+this._keyStr.charAt(u)+this._keyStr.charAt(a)}return t},decode:function(e){var t="";var n,r,i;var s,o,u,a;var f=0;e=e.replace(/[^A-Za-z0-9\+\/\=]/g,"");while(f<e.length){s=this._keyStr.indexOf(e.charAt(f++));o=this._keyStr.indexOf(e.charAt(f++));u=this._keyStr.indexOf(e.charAt(f++));a=this._keyStr.indexOf(e.charAt(f++));n=s<<2|o>>4;r=(o&15)<<4|u>>2;i=(u&3)<<6|a;t=t+String.fromCharCode(n);if(u!=64){t=t+String.fromCharCode(r)}if(a!=64){t=t+String.fromCharCode(i)}}t=Base64._utf8_decode(t);return t},_utf8_encode:function(e){e=e.replace(/\r\n/g,"\n");var t="";for(var n=0;n<e.length;n++){var r=e.charCodeAt(n);if(r<128){t+=String.fromCharCode(r)}else if(r>127&&r<2048){t+=String.fromCharCode(r>>6|192);t+=String.fromCharCode(r&63|128)}else{t+=String.fromCharCode(r>>12|224);t+=String.fromCharCode(r>>6&63|128);t+=String.fromCharCode(r&63|128)}}return t},_utf8_decode:function(e){var t="";var n=0;var r=c1=c2=0;while(n<e.length){r=e.charCodeAt(n);if(r<128){t+=String.fromCharCode(r);n++}else if(r>191&&r<224){c2=e.charCodeAt(n+1);t+=String.fromCharCode((r&31)<<6|c2&63);n+=2}else{c2=e.charCodeAt(n+1);c3=e.charCodeAt(n+2);t+=String.fromCharCode((r&15)<<12|(c2&63)<<6|c3&63);n+=3}}return t}}

    return Base64.decode(encodedString); 
  }

  stopIntervalExec(res, msg: string = null){
    clearInterval(res);
    if(msg != null){
      alert(msg);
    }
  }

  getTransactionDetailsAndRedirect(flsPayRef, merchantRef, redirUrl, email){    
    this._server.getOneTransaction(flsPayRef, merchantRef).subscribe(resp=>{
      
      if(resp != null && typeof resp == 'object' && resp.hasOwnProperty('error') && !resp.error && resp.hasOwnProperty('data') && typeof resp.data == 'object' && resp.data.hasOwnProperty('merchant_trans_ref') && resp.data.merchant_trans_ref != null){
        window.location.href = redirUrl + '?status='+ resp.data.status +'&flsPayRef='+ resp.data.flspay_ref +'&merchantPayRef='+ resp.data.merchant_trans_ref+'&email='+email;
      }else{
        
      }      
    },error=>{
    },()=>{
    });
}

dialNumber(number){
  window.open('tel:'+number, '_self');
}

isDeviceMobileWidth(){
  if(window.matchMedia("(max-width: 767px)").matches){  // The viewport is less than 768 pixels wide              
      return true;
  } else{ // The viewport is at least 768 pixels wide
      return false;
  }
}

  convertEncryptedQueryStringsToObject(encryptedParams){
    let decodedParams = this.decode(encryptedParams);
    
    if(decodedParams.substring(0,1) === "?"){
      decodedParams = decodedParams.substring(1, decodedParams.length);
    }

    let objParams = JSON.parse('{"' + decodeURI(decodedParams).replace(/"/g, '\\"').replace(/&/g, '","').replace(/=/g,'":"') + '"}')

    return objParams;
  }

  loadScript(url: string, type: string) {
    let node = document.createElement('script');
    node.src = url;
    node.type = type;
    node.async = true;
    node.charset = 'utf-8';
    document.getElementsByTagName('head')[0].appendChild(node);
  }

  isFileLoaded(url){
    if(document.querySelector('script[src="'+ url +'"]')){
      return true;
    }else{
      return false;
    }
  }

  convertAmountToUSD(defaultCurrency, amount){
    return new Promise(resolve => {
      this._server.getCurrentExchangeRate().subscribe(res => {  
        if(res && typeof res === 'object' && res.hasOwnProperty('base') && res.base === 'USD' && res.hasOwnProperty('rates') && typeof res.rates === 'object'){
          const usdEquivalent = amount / res.rates[defaultCurrency];
          resolve(usdEquivalent);
        }else{
          resolve(null);
        }
      }, error => {
        console.error(error);
      });
    })
  }

}
