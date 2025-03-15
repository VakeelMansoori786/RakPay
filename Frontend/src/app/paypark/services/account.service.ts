import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AccountService {

  constructor(private httpClient:HttpClient) { }
  GetAccountList(){
   return this.httpClient.get(`${baseApiUrl}/api/Account/GetAccountList`)
  }
  GetBankList(){
   return this.httpClient.get(`${baseApiUrl}/api/Account/GetBankList`)
  }

  SaveAmountTransfer(model:any) {
    return this.httpClient.post(`${baseApiUrl}/api/Account/SaveAmountTransfer`,model)
   }
  SaveAmountTransferDetail(model:any) {
    return this.httpClient.post(`${baseApiUrl}/api/Account/SaveAmountTransferDetail`,model)
   }
   SaveBank(model:any) {
     return this.httpClient.post(`${baseApiUrl}/api/Account/SaveBank`,model)
    }
    SaveAccount(model:any) {
      return this.httpClient.post(`${baseApiUrl}/api/Account/SaveAccount`,model)
     }
   GetCompleteAmount(){
     return this.httpClient.get(`${baseApiUrl}/api/Account/GetCompleteAmount`)
    }
 
    GetAmountTransfer(id:any){
    return this.httpClient.get(`${baseApiUrl}/api/Account/GetAmountTransfer?Id=${id}`)
   }
   GetAmountTransferList(){
    return this.httpClient.get(`${baseApiUrl}/api/Account/GetAmountTransferList`)
   }
   GetAmountTransferOutside(id:any){
   return this.httpClient.get(`${baseApiUrl}/api/Account/GetAmountTransferOutside?account_transfer_id=${id}`)
  }
  GetAmountTransferPopayPrefund(id:any){
  return this.httpClient.get(`${baseApiUrl}/api/Account/GetAmountTransferPopayPrefund?account_transfer_id=${id}`)
 }
 GetAmountTransferRishi(id:any){
 return this.httpClient.get(`${baseApiUrl}/api/Account/GetAmountTransferRishi?account_transfer_id=${id}`)
}

GetAccountTransferTodayId(){
  return this.httpClient.get(`${baseApiUrl}/api/Account/GetAccountTransferTodayId`)
 }
}
