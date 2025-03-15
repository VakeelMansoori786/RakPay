import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PayoutService {
  constructor(private httpClient:HttpClient) { }

  


  GetPayoutPG() {
  return this.httpClient.get(`${baseApiUrl}/api/Payout/GetPayoutPG`)
 }
 GetPayoutAccount(model:any) {
 return this.httpClient.get(`${baseApiUrl}/api/Payout/GetPayoutAccount?pg=`+model)
}
 GetPayoutCount(model:any) {
 return this.httpClient.post(`${baseApiUrl}/api/Payout/GetPayoutCount`,model)
}
 Allocation(model:any) {
 return this.httpClient.post(`${baseApiUrl}/api/Payout/Allocation`,model)
}
Deallocation(model:any) {
return this.httpClient.post(`${baseApiUrl}/api/Payout/Deallocation`,model)
}
GetPendingCount(model:any) {
return this.httpClient.post(`${baseApiUrl}/api/Payout/GetPendingCount`,model)
}
GetPendingByDate(model:any) {
return this.httpClient.post(`${baseApiUrl}/api/Payout/GetPendingByDate`,model)
}
GetStatus(model:any) {
return this.httpClient.post(`${baseApiUrl}/api/Payout/GetStatus`,model)
}

GetClientWise() {
  return this.httpClient.get(`${baseApiUrl}/api/Payout/GetClientWise`)
 }

 GetWebhookpushLog(model:any) {
  return this.httpClient.get(`${baseApiUrl}/api/Payout/GetWebhookpushLog?limit=`+model)
 }
//#endregion


FloxyNewPayout() {
  return this.httpClient.get(`${baseApiUrl}/api/Payout/FloxyNewPayout`)
 }

 FloxyStatus(model:any){
  
 }
}
