import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ShareService {
  private isProcessing = new BehaviorSubject<boolean>(false);
  isProcessing$ = this.isProcessing.asObservable();

  constructor() { }

  updateIsProcessing(isProcessing: boolean = false){
    this.isProcessing.next(isProcessing);
  }
}
