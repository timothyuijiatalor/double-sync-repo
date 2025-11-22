import { ActivatedRoute } from '@angular/router';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  FlutterwaveService,
  InlinePaymentOptions,
  PaymentSuccessResponse,
} from "flutterwave-angular-v3";
import { ShareService } from './../share.service';
import { UtilityService } from './../utility.service';
import { ServerService } from './../server.service';


@Component({
  selector: 'app-process-payment',
  templateUrl: './process-payment.component.html',
})
export class ProcessPaymentComponent implements OnInit {
  @ViewChild('waiting_for_ussd_pay_confirm') waitingForUssdPayConfirmEl;
  @ViewChild('ussd_pay_response') ussdPayResponseEl;

  encryptedParams: string = '';
  decryptedParams: string = '';
  canShowPaymentButtons: boolean = false;
  errorMsg: string = '';
  successMsg: string = '';
  banks: any = null;
  paymentTransRef: string = '';
  emailAddr: string = '';
  merchantRef: string = '';
  ussdResponse: any = null;
  ussdLoadingMsg: string = '';
  redirUrl: string = '';
  isLoadingUSSDRefCode: boolean = false;
  loadingMsg: string = "Please wait";
  ussdInstructions: string = '';
  isProcessing: boolean = false;
  qpObj: any = {};
  canShowReloadButton: boolean = false;
  defaultCurrency: string = ''; // currency not NGN or USD
  defaultAmount: string = ''; // amount not NGN or USD

  constructor(
    public matDialog: MatDialog, 
    // private _router: Router, 
    private _activatedRoute: ActivatedRoute, 
    private _server: ServerService, 
    private _utility: UtilityService, 
    private _share: ShareService,
    private flutterwaveService: FlutterwaveService
  ) { }

  ngOnInit(): void {
      this._share.isProcessing$.subscribe(isProcessing=> this.isProcessing = isProcessing);

      this._activatedRoute.params.subscribe(params=>{
        let encryptedParams = params['enc-params'];

        let decodedParams = this._utility.decode(encryptedParams).replace('?', '');
        let lastNameToEndOfStr = decodedParams.substring(decodedParams.indexOf('lastName=')+9, decodedParams.length);
        this.qpObj['lastName'] = decodedParams.search('lastName=')>=0 ? lastNameToEndOfStr.substring(0, lastNameToEndOfStr.indexOf('&')) : '';

        let firstNameToEndOfStr = decodedParams.substring(decodedParams.indexOf('firstName=')+10, decodedParams.length);
        this.qpObj['firstName'] = decodedParams.search('firstName=')>=0 ? firstNameToEndOfStr.substring(0, firstNameToEndOfStr.indexOf('&')) : '';

        let paymentOptionsToEndOfStr = decodedParams.substring(decodedParams.indexOf('paymentOptions=')+15, decodedParams.length);
        let pOptions: any  = decodedParams.search('paymentOptions=')>=0 ? paymentOptionsToEndOfStr.substring(0, paymentOptionsToEndOfStr.indexOf('&')) : [];
        pOptions = pOptions || [];
        this.qpObj['paymentOptions'] = pOptions && Array.isArray(pOptions) ? pOptions : JSON.parse(pOptions);

        let itemCodesToEndOfStr = decodedParams.substring(decodedParams.indexOf('itemCodes=')+10, decodedParams.length);
        this.qpObj['itemCodes'] = decodedParams.search('itemCodes=')>=0 ? itemCodesToEndOfStr.substring(0, itemCodesToEndOfStr.indexOf('&') >=0 ? itemCodesToEndOfStr.indexOf('&') : itemCodesToEndOfStr.length) : '';

        if(!decodedParams.includes('itemCodes=') && decodedParams.includes('itemCode=')){
          itemCodesToEndOfStr = decodedParams.substring(decodedParams.indexOf('itemCode=')+9, decodedParams.length);
          this.qpObj['itemCodes'] = decodedParams.search('itemCode=')>=0 ? itemCodesToEndOfStr.substring(0, itemCodesToEndOfStr.indexOf('&') >=0 ? itemCodesToEndOfStr.indexOf('&') : itemCodesToEndOfStr.length) : '';
        }

        let phoneToEndOfStr = decodedParams.substring(decodedParams.indexOf('phone=')+6, decodedParams.length);
        this.qpObj['phone'] = decodedParams.search('phone=')>=0 ? phoneToEndOfStr.substring(0, phoneToEndOfStr.indexOf('&') >=0 ? phoneToEndOfStr.indexOf('&') : phoneToEndOfStr.length) : '';

        let emailToEndOfStr = decodedParams.substring(decodedParams.indexOf('email=')+6, decodedParams.length);
        this.qpObj['email'] = decodedParams.search('email=')>=0 ? emailToEndOfStr.substring(0, emailToEndOfStr.indexOf('&') >=0 ? emailToEndOfStr.indexOf('&') : emailToEndOfStr.length) : '';

        let countryToEndOfStr = decodedParams.substring(decodedParams.indexOf('country=')+8, decodedParams.length);
        this.qpObj['country'] = decodedParams.search('country=')>=0 ? countryToEndOfStr.substring(0, countryToEndOfStr.indexOf('&') >=0 ? countryToEndOfStr.indexOf('&') : countryToEndOfStr.length) : '';

        let amountToEndOfStr = decodedParams.substring(decodedParams.indexOf('amount=')+7, decodedParams.length);
        this.qpObj['amount'] = decodedParams.search('amount=')>=0 ? amountToEndOfStr.substring(0, amountToEndOfStr.indexOf('&') >=0 ? amountToEndOfStr.indexOf('&') : amountToEndOfStr.length) : '';

        let itemAmountsToEndOfStr = decodedParams.substring(decodedParams.indexOf('itemAmounts=')+12, decodedParams.length);
        this.qpObj['itemAmounts'] = decodedParams.search('itemAmounts=')>=0 ? itemAmountsToEndOfStr.substring(0, itemAmountsToEndOfStr.indexOf('&') >=0 ? amountToEndOfStr.indexOf('&') : amountToEndOfStr.length) : '';
        
        if(!decodedParams.includes('itemAmounts=') && decodedParams.includes('amount=')){
          this.qpObj['itemAmounts'] = this.qpObj.amount;
        }

        let currencyToEndOfStr = decodedParams.substring(decodedParams.indexOf('currency=')+9, decodedParams.length);
        this.qpObj['currency'] = decodedParams.search('currency=')>=0 ? currencyToEndOfStr.substring(0, currencyToEndOfStr.indexOf('&') >=0 ? currencyToEndOfStr.indexOf('&') : currencyToEndOfStr.length): '';

        let merchantCodeToEndOfStr = decodedParams.substring(decodedParams.indexOf('merchantCode=')+13, decodedParams.length);
        this.qpObj['merchantCode'] = merchantCodeToEndOfStr.substring(0, merchantCodeToEndOfStr.indexOf('&') >=0 ? merchantCodeToEndOfStr.indexOf('&') : merchantCodeToEndOfStr.length);

        if(!decodedParams.includes('merchantCode=') && decodedParams.includes('divCode=')){
          merchantCodeToEndOfStr = decodedParams.substring(decodedParams.indexOf('divCode=')+8, decodedParams.length);
          this.qpObj['merchantCode'] = merchantCodeToEndOfStr.substring(0, merchantCodeToEndOfStr.indexOf('&') >=0 ? merchantCodeToEndOfStr.indexOf('&') : merchantCodeToEndOfStr.length);  
        }

        let quantitiesToEndOfStr = decodedParams.substring(decodedParams.indexOf('quantities=')+11, decodedParams.length);
        this.qpObj['quantities'] = decodedParams.search('quantities=')>=0 ? quantitiesToEndOfStr.substring(0, quantitiesToEndOfStr.indexOf('&') >=0 ? quantitiesToEndOfStr.indexOf('&') : quantitiesToEndOfStr.length) : '';

        if(!decodedParams.includes('quantities')){
          this.qpObj['quantities'] = 1;
        }

        let redirectUrlToEndOfStr = decodedParams.substring(decodedParams.indexOf('redirectUrl=')+12, decodedParams.length);
        this.qpObj['redirectUrl'] = decodedParams.search('redirectUrl=')>=0 ? redirectUrlToEndOfStr.substring(0, redirectUrlToEndOfStr.indexOf('&') >=0 ? redirectUrlToEndOfStr.indexOf('&') : redirectUrlToEndOfStr.length) : '';

        if(!decodedParams.includes('redirectUrl') && decodedParams.includes('redirUrl')){
          let redirectUrlToEndOfStr = decodedParams.substring(decodedParams.indexOf('redirUrl=')+9, decodedParams.length);
          this.qpObj['redirectUrl'] = decodedParams.search('redirUrl=')>=0 ? redirectUrlToEndOfStr.substring(0, redirectUrlToEndOfStr.indexOf('&') >=0 ? redirectUrlToEndOfStr.indexOf('&') : redirectUrlToEndOfStr.length) : '';
        }

        let payTitleToEndOfStr = decodedParams.substring(decodedParams.indexOf('paymentTitle=')+13, decodedParams.length);
        this.qpObj['payTitle'] = decodedParams.search('paymentTitle=')>=0 ? payTitleToEndOfStr.substring(0, payTitleToEndOfStr.indexOf('&') >=0 ? payTitleToEndOfStr.indexOf('&') : payTitleToEndOfStr.length) : '';

        let logoPathToEndOfStr = decodedParams.substring(decodedParams.indexOf('logoPath=')+9, decodedParams.length);
        this.qpObj['logoPath'] = decodedParams.search('logoPath=')>=0 ? logoPathToEndOfStr.substring(0, logoPathToEndOfStr.indexOf('&') >=0 ? logoPathToEndOfStr.indexOf('&') : logoPathToEndOfStr.length) : '';

        let merchantRefToEndOfStr = decodedParams.substring(decodedParams.indexOf('merchantRef=')+12, decodedParams.length);
        this.qpObj['merchantRef'] = decodedParams.search('merchantRef=')>=0 ? merchantRefToEndOfStr.substring(0, merchantRefToEndOfStr.indexOf('&') >=0 ? merchantRefToEndOfStr.indexOf('&') : merchantRefToEndOfStr.length) : '';

        let typeToEndOfStr = decodedParams.substring(decodedParams.indexOf('type=')+5, decodedParams.length);
        this.qpObj['type']  = decodedParams.search('type=')>=0 ? typeToEndOfStr.substring(0, typeToEndOfStr.indexOf('&') >=0 ? typeToEndOfStr.indexOf('&') : typeToEndOfStr.length) : '';    

        if(this.qpObj.type.length > 4){
          this.qpObj.type = this.qpObj.type.substring(0,4);
        }

        let paymentTypeToEndOfStr = decodedParams.substring(decodedParams.indexOf('paymentType=')+12, decodedParams.length);
        this.qpObj['paymentType'] = decodedParams.search('paymentType=')>=0 ? paymentTypeToEndOfStr.substring(0, paymentTypeToEndOfStr.indexOf('&') >=0 ? paymentTypeToEndOfStr.indexOf('&') : paymentTypeToEndOfStr.length) : '';

        if(!decodedParams.includes('paymentType=')){
          this.qpObj['paymentType'] = '0';
        }
      
        this.qpObj.paymentType = this.qpObj.paymentType.trim();
        
        if(this.qpObj.hasOwnProperty('email') && this.qpObj.email != null && this.qpObj.hasOwnProperty('country') && this.qpObj.country != null && this.qpObj.hasOwnProperty('amount') && this.qpObj.amount != null && this.qpObj.hasOwnProperty('currency') && this.qpObj.currency != null && this.qpObj.hasOwnProperty('merchantCode') && this.qpObj.merchantCode != null && this.qpObj.hasOwnProperty('itemCodes') && this.qpObj.itemCodes != null && this.qpObj.hasOwnProperty('quantities') && this.qpObj.quantities != null && this.qpObj.hasOwnProperty('redirectUrl') && this.qpObj.redirectUrl != null){
          this.emailAddr = this.qpObj.email;
          this.merchantRef = this.qpObj.merchantRef ? this.qpObj.merchantRef : '';

          if(this.qpObj.hasOwnProperty('type') && !this.qpObj.type)
            this.canShowPaymentButtons = true;
          else
            this.addTransaction(this.qpObj);       
        }else{
          this.errorMsg = 'Some required fields are missing';
        }
      }); 
  }

  setType(type: string = ''){
    this.qpObj['type'] = type;    
    this.addTransaction(this.qpObj);
  }
  
  async addTransaction(qpObj: any = ''){
    if(this.checkForAllRequiredParams(qpObj)){
      let { amount, country, currency, email, firstName, itemCodes, lastName, logoPath, merchantCode, merchantRef, payTitle, paymentType, phone, quantities, redirectUrl, type, paymentOptions = [] } = this.qpObj;

      if(currency !== 'NGN' && currency !== 'USD'){
        this.defaultCurrency = currency;
        this.defaultAmount = amount;

        const usdEquivalentAmount = await this._utility.convertAmountToUSD(this.defaultCurrency, this.defaultAmount);

        if(usdEquivalentAmount){
          amount = usdEquivalentAmount;
          currency = 'USD';
        }
      }

      this.redirUrl = redirectUrl;
      this.isProcessing = true;

      this._server.addTransaction({merchantCode, currency, itemCodes: itemCodes.trim(), quantities, amount, email, lastName, firstName, phone, country, merchantRef, paymentType, defaultCurrency: this.defaultCurrency, defaultAmount: this.defaultAmount}).subscribe(async res=>{
        if(res && typeof res === 'object' && res.hasOwnProperty('error') && !res.error && res.hasOwnProperty('data') && Array.isArray(res.data) && res.data.length > 0){            
          const { data } = res;
          
          for(let i=0; i<data.length; i++){
            if(data[i].hasOwnProperty('transactionReference') && data[i].hasOwnProperty('orderReference')){
              this.paymentTransRef = data[i].transactionReference;              
            }            
          }

          for(let i=0; i<data.length; i++){
            let gateway = data[i];

            if(type === 'card' && gateway && typeof gateway === 'object' && gateway.hasOwnProperty('flutterwave')){                            
              const flutterwaveSubAcct = Array.isArray(gateway.flutterwave) ? gateway.flutterwave : [gateway.flutterwave];       
              this._utility.payWithFlutterwave({
                subAccounts: flutterwaveSubAcct, 
                transRef: this.paymentTransRef, 
                email, 
                amount, 
                currency, 
                redirectUrl, 
                paymentTitle: payTitle, 
                logoPath, 
                merchantRef, 
                paymentOptions,
                firstName,
                lastName,
                phone
              });            
            }else if(type === 'ussd' && gateway && typeof gateway === 'object' && gateway.hasOwnProperty('coralPay') && Array.isArray(gateway.coralPay) && gateway.coralPay.length > 0 && gateway.coralPay[0].id){
              this._server.getCoralPayInstitutions().subscribe(banks=>{
                if(banks != null && typeof banks == 'object' && banks.hasOwnProperty('data') && Array.isArray(banks.data) && banks.data.length > 0){        
                  this.banks = banks.data;
                  this.ussdInstructions = 'Please click on your bank to proceed';
                }
              },error=>{ 

              },()=>{

              });

            }else{
              console.log('no gateway match');
            }
          }          
        }else if(res && typeof res == 'object' && res.hasOwnProperty('error') && res.error && res.hasOwnProperty('data') && typeof res.data == 'string' && res.data.length > 0){
          this.errorMsg = res.data;
        }
          
      },error=>{
        console.error('e', error);
          if(error != null && typeof error == 'object' && error.hasOwnProperty('message') && typeof error.message == 'string' && error.message.length > 0){
            this.errorMsg = error.message;
          }else{
            this.errorMsg = "Error Adding Transaction";
          }
          this.isProcessing = false;
      },()=>{
          this.isProcessing = false;
      });
    }
  }

  makeUSSDPayment(bank: any = null){
    this.isLoadingUSSDRefCode = true;
    this.ussdInstructions = null;

    if(this.paymentTransRef !=null){
      let interval: any = null;

      this._server.getCoralPayPaymentCode(this.paymentTransRef, bank.bankCode).subscribe(resp=>{
  
        if(resp != null && typeof resp == 'object' && resp.hasOwnProperty('error') && !resp.error && resp.hasOwnProperty('data') && typeof resp.data == 'object' && resp.data.hasOwnProperty('UssdString') && resp.data.UssdString.length>0 ){
          this.ussdResponse = resp.data;
          let ussdCode = this.ussdResponse.UssdString.replace('#', '%23');
          // ussdCode = ussdCode.replace('#', '%23'); // encode #       
  
          if(this._utility.isDeviceMobileWidth()){
            this._utility.dialNumber(ussdCode); 
          }

          interval = setInterval(()=>{
            this.waitingForUssdPayConfirmEl.nativeElement.innerHTML = "Checking payment confirmation...";
            
            this._server.getUSSDTransactionStatus(this.emailAddr, this.paymentTransRef).subscribe(resp=>{
  
              if(typeof resp == 'object' && resp.hasOwnProperty('error') && !resp.error && resp.hasOwnProperty('data') && typeof resp.data == 'object' && resp.data.hasOwnProperty('status') && resp.data.status == "successful"){  
                this._utility.stopIntervalExec(interval, 'Payment has been confirmed');
                window.location.href = this.redirUrl + '?status='+ resp.data.status +'&flsPayRef='+ resp.data.flspay_reference +'&merchantPayRef='+ this.merchantRef;

                // alert('about to redirect to: ' + this.redirUrl)
              }else{
                this.waitingForUssdPayConfirmEl.nativeElement.innerHTML = "Waiting for you to conclude your transaction...";
              }
            },error=>{

            },()=>{

            });

          }, 3000); 
        }

      },error=>{

      },()=>{
        this.isLoadingUSSDRefCode = false;
      });

      setTimeout(()=>{
        this._utility.stopIntervalExec(interval);
        this._utility.getTransactionDetailsAndRedirect(this.paymentTransRef, this.merchantRef, this.redirUrl, this.emailAddr);
      }, 1000 * 60 * 3); // 1000 milliseconds * 60 * 3 = 3 minutes

    }else{

    }
  }
  
  reloadPage(){
    window.location.href = window.location.href;
  }

  checkForAllRequiredParams(qpObj){
    let errorMsg = null;

    if(qpObj.email == null || !qpObj.email) errorMsg += 'email address, ';
    if(qpObj.country == null) this.errorMsg = 'country, ';
    if(qpObj.amount == null) this.errorMsg = 'amount, ';
    if(qpObj.currency == null) this.errorMsg = 'currency, ';
    if(qpObj.merchantCode == null) this.errorMsg = 'merchant code, ';
    if(qpObj.itemCodes == null) this.errorMsg = 'item code, ';
    if(qpObj.redirectUrl == null) this.errorMsg = 'redirect url, ';
    if(qpObj.type == null) this.errorMsg = 'type';

    if(errorMsg != null)
      this.errorMsg = 'Please supply '+ errorMsg;

    return errorMsg == null;
  }
} // end of class ProcessPaymentComponent

