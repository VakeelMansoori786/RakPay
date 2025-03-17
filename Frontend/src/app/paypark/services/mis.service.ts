import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MisService {
  constructor(private httpClient:HttpClient) { }

  


  UploadPayin(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/MIS/UploadPayin`,model)
 }
 SaveReconcilePayinReport(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/MIS/SaveReconcilePayinReport`,model)
 }

 GetAccountSuccess(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/MIS/GetAccountSuccess`,model)
 }
 SaveReconcile(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/MIS/SaveReconcile`,model)
 }

 GetReconcilePayinList(){
  return this.httpClient.get(`${baseApiUrl}/api/MIS/GetReconcilePayinList`)
 }
 


 
 GetReconcilePayinDetail(id:any){
  return this.httpClient.get(`${baseApiUrl}/api/MIS/GetReconcilePayinDetail?id=${id}`)
 }

 
 ExecuteSelectQuery(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/MIS/ExecuteSelectQuery`,model)
 }

 
 UploadPayout(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/MIS/UploadPayout`,model)
 }


//#endregion

//#region Dashboard

//#region Transaction


GetList(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/Operation/Transaction/GetList`,model)
 }
 ResendPayinWebhook(model:any) {
   return this.httpClient.post(`${baseApiUrl}/api/Operation/Transaction/ResendPayinWebhook`,model)
  }
  UpdateRefundStatus(model:any) {
    return this.httpClient.post(`${baseApiUrl}/api/Operation/Transaction/UpdateRefundStatus`,model)
   }
 


//#region 

//#region Transaction
GetGeneralMasterList(model:any) {
  return this.httpClient.get(`${baseApiUrl}/api/Operation/GetGeneralMasterList?listName=${model}`)
 }
 GetWithdrawalList(model:any) {
   return this.httpClient.post(`${baseApiUrl}/api/Operation/Withdrawal/GetWithdrawalList`,model)
  }
  
 ResendPayoutWebhook(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/Operation/Withdrawal/ResendPayoutWebhook`,model)
 }
 CancelPendingPayout(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/Operation/Withdrawal/CancelPendingPayout`,model)
 }
 MakePayoutFailed(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/Operation/Withdrawal/MakePayoutFailed`,model)
 }
//#endregion
//#endregion
}
