import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-loading',
  templateUrl: './loading.component.html',
})
export class LoadingComponent implements OnInit {
  @Input() public parentData;
  
  loadingMsg: string = null;;

  constructor() {

  }
 
  ngOnInit(): void {
    if(this.parentData != null){
      this.loadingMsg = 'Processing ' + this.parentData + '...';
    }else{
      this.loadingMsg = 'Processing...'; 
    }

  }


}
