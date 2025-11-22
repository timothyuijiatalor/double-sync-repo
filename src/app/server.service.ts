import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { basic } from './interfaces';

@Injectable({
  providedIn: 'root'
})
export class ServerService {
  serverUrl: string = environment.baseUrl;  
  defPageNum: number = 1;
  defPageSize: number = 10;

  constructor(private _http: HttpClient) {}

  addTransaction({merchantCode, currency, itemCodes, quantities, amount, email, lastName, firstName, phone, country, merchantRef, paymentType, defaultCurrency = null, defaultAmount = null}){
    let param={
        currency,
        itemCodes:itemCodes,
        code: merchantCode !== null && merchantRef !== '' ? merchantCode: null,
        amount:amount,
        item_amounts: amount,
        email:email,
        quantities:quantities,
        channel:"web",
        type: paymentType,
        lastname:lastName,
        firstname:firstName,
        phone: phone,
        country: country,
        thirdPartyTransactionReference: merchantRef,
        ...(defaultCurrency && {defaultCurrency}),
        ...(defaultAmount && {defaultAmount}),
    };

    return this._http.post<any>(this.serverUrl + '/transaction/add', param);
  }
  
  doPaymentConfirmation(email, currency, flsPayRef, gatewayName){
    var param = {        
      email:email,
      currency:currency,
      flsPayRef:flsPayRef,
      gatewayName:gatewayName
   };
   return this._http.post<any>(this.serverUrl + '/transaction/addConfirmation', param);
  }

  getFlutterwavePublicKey(){
    return this._http.get<any>(this.serverUrl + '/merchant/getPublicKey?gateway=flutterwave');
   }

  getPaymentItems(divCode){
    let param = { 
      code: divCode,
      channel:'web',
      defaultNational: '1',
      currency:'NGN'
    };
    return this._http.get(this.serverUrl + '/paymentitem/getAll', {params: param});
  }

  getCoralPayInstitutions(){
    return this._http.get<any>(this.serverUrl + '/merchant/getInstitutionCodes');
  }

  getCoralPayPaymentCode(txRef, bankCode){
    let param = {
      flsPayRef : txRef,
      bankCode : bankCode,
      gatewayName : 'coralpay',
      type : '0',
      reqType : 'getPayRefCode'
    }

    return this._http.get<basic>(this.serverUrl + '/transaction/getPayReferenceCodeM', {params: param});
  }

  
  getUSSDTransactionStatus(email, transRef){
    let param = {
      email: email,
      flsPayRef: transRef
    }
    return this._http.get<basic>(this.serverUrl +'/transaction/user/getOne', {params: param});
  }

  getOneTransaction(flsTransRef, merchantRef){
    let param = { flsPayRef: flsTransRef};

    if(merchantRef != null)
      param['merchantPayRef'] = merchantRef
      
    return this._http.get<any>(this.serverUrl +'/transaction/getOne', {params: param});
  }

  getCurrentExchangeRate(){      
    return this._http.get<any>('https://openexchangerates.org/api/latest.json?app_id=7cd52c25eb544616be002920ee866319');
  }

} // end of class ServerService
