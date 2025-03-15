import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PayinService {
  constructor(private httpClient:HttpClient) { }

  


  GetOrder(model:any) {
  return this.httpClient.get(`${baseApiUrl}/api/Payin/GetOrder?order_id=`+model)
 }
 GetMasterTransaction(model:any) {
 return this.httpClient.get(`${baseApiUrl}/api/Payin/GetMasterTransaction?utr=`+model)
}
//#endregion


}
