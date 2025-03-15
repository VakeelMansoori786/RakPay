import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { baseApiUrl } from 'src/environments/environment';
import * as XLSX from 'xlsx';
@Injectable({
  providedIn: 'root'
})
export class APIService {
  private carouselItem:any;
  constructor(private httpClient:HttpClient) { }

  
//#region Dashboard
GetPGAccountList() {
  return this.httpClient.get(`${baseApiUrl}/api/Home/GetPGAccountList`)
 }
 GetClientList() {
   return this.httpClient.get(`${baseApiUrl}/api/Home/GetClientList`)
  }
  GetPGAccount(pgname:string) {
    return this.httpClient.get(`${baseApiUrl}/api/Home/GetPGAccount?pgname=`+pgname)
   }
   GetDashboardData(client:string,pg:string,pgaccount:string,buttonId:string) {
     return this.httpClient.get(`${baseApiUrl}/api/Home/GetDashboardData?client=${client}&pg=${pg}&pgaccount=${pgaccount}&buttonId=${buttonId}`)
    }
    GetDashboardTransaction(client:string,pg:string,pgaccount:string,buttonId:string) {
      return this.httpClient.get(`${baseApiUrl}/api/Home/GetDashboardTransaction?client=${client}&pg=${pg}&pgaccount=${pgaccount}&buttonId=${buttonId}`)
     }
     GetDashboardPayout(client:string,pg:string,pgaccount:string,buttonId:string) {
       return this.httpClient.get(`${baseApiUrl}/api/Home/GetDashboardPayout?client=${client}&pg=${pg}&pgaccount=${pgaccount}&buttonId=${buttonId}`)
      }
      GetDashboardTransactionDetail(client:string,pg:string,pgaccount:string,buttonId:string) {
        return this.httpClient.get(`${baseApiUrl}/api/Home/GetDashboardTransactionDetail?client=${client}&pg=${pg}&pgaccount=${pgaccount}&buttonId=${buttonId}`)
       }
 
       GetPayoutBalanceForDashboard(client:string) {
        return this.httpClient.get(`${baseApiUrl}/api/Home/GetPayoutBalanceForDashboard?client=${client}`)
       }
       LoadChartData(client:string,pg:string) {
        return this.httpClient.get(`${baseApiUrl}/api/Home/LoadChartData?client=${client}&pg=${pg}`)
       }
       LoadSuccessChartData(client:string) {
        return this.httpClient.get(`${baseApiUrl}/api/Home/LoadSuccessChartData?client=${client}`)
       }
       GetPayinReport(pg:string,pgaccount:string) {
        return this.httpClient.get(`${baseApiUrl}/api/Home/GetPayinReport?pg=${pg}&pgaccount=${pgaccount}`)
       }
       GetRushReport(reporttype:string) {
        return this.httpClient.get(`${baseApiUrl}/api/Home/GetRushReport?reporttype=${reporttype}`)
       }
       GetSuccssCalCulateReport() {
        return this.httpClient.get(`${baseApiUrl}/api/Home/GetSuccssCalCulateReport`)
       }
       GetSuccssCalCulateReportByPg(model:any) {
        return this.httpClient.post(`${baseApiUrl}/api/Home/GetSuccssCalCulateReportByPg`,model)
       }

//#endregion

//#region Administrator

GetMultiPG() {
  return this.httpClient.get(`${baseApiUrl}/api/Administrator/GetMultiPG`)
 }

 UpdateMultiPG(model:any) {
  return this.httpClient.post(`${baseApiUrl}/api/Administrator/UpdateMultiPG`,model)
 }
//#endregion

formatDateToYYYYMMDD(date:any) {
  if (!date) {
    return ''; // Return an empty string if the input is blank
}
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Add leading zero
  const day = String(date.getDate()).padStart(2, '0');        // Add leading zero
  return `${year}-${month}-${day}`;
}

 exportexcel(list:any,fileName:any) {
  /* pass here the table id */
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(list);
  /* generate workbook and add the worksheet */
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  /* save to file */
  XLSX.writeFile(wb,fileName);
}

}
