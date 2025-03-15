import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { APIService } from '../../services/api.service';
import { LocalStoreService } from '../../services/local-store.service';
import { MisService } from '../../services/mis.service';

@Component({
  selector: 'app-transaction',
  templateUrl: './transaction.component.html',
  styleUrls: ['./transaction.component.scss'],
  providers: [MessageService, ConfirmationService],
})
export class TransactionComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading = [false,false,false,false];
  gatewayList: any;
  clientList: any;
  pgAccountList: any = [];
  pg = {
    Disabled: false,
    Group: null,
    Selected: false,
    Text: "All PG",
    Value: ""
  };
  client = {
    Disabled: false,
    Group: null,
    Selected: false,
    Text: "All Client",
    Value: ""
  };
  order_id = '';
  from_date = '';
  to_date = '';
  pgaccount: any = {};
  mainList = [];
  userType = '';
  userData = '';
  isRakUser = '0';
  totalRecords=0 
  total:any={TotRecords:0,successCount:0,successAmount:0};
  isOld=false;
  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private ls: LocalStoreService,
    private apiService: APIService,
    private misService: MisService,
    private cd: ChangeDetectorRef,
    private service: MessageService,
    private confirmationService: ConfirmationService,
  ) { }
  ngOnInit() {

        
    let user = this.ls.getItem('user');
    if (user) {
      this.userType = user.userType;
      this.userData = user.client;
      this.isRakUser = user.isRakUser;
    }
    this.GetGatewayList();
    this.GetClientList();
  }
  GetGatewayList() {
    this.apiService.GetPGAccountList().subscribe((data: any) => {
      const newElement = {
        Disabled: false,
        Group: null,
        Selected: false,
        Text: "All PG",
        Value: ""
      };
      this.gatewayList = [newElement, ...data];
    });
  }
  GetClientList() {
    this.apiService.GetClientList().subscribe((data: any) => {
      const newElement = {
        Disabled: false,
        Group: null,
        Selected: false,
        Text: "All Client",
        Value: ""
      };
      this.clientList = [newElement, ...data];

    });
  }

  GetList(pageNumber: number, pageSize: number, sortColumn: string) {
    debugger
    this.isOld=true;
    let model = {
      Client: this.client.Value,
      FromDate:this.apiService.formatDateToYYYYMMDD(this.from_date),
      ToDate:this.apiService.formatDateToYYYYMMDD(this.to_date),
      PG: this.pg?.Value ? this.pg.Value : '',
      search:this.order_id,
      PGaccount: this.pgaccount?.Value ? this.pgaccount.Value : '',
      Sort:sortColumn,
      Start:pageNumber,
      Length:pageSize
    }
    this.loading[0] = true;
    let fromDate = new Date(model.FromDate);
    let toDate = new Date(model.ToDate);
    this.isOld=(fromDate < new Date("2024-10-30") && toDate < new Date("2024-10-30"))?true:false;
    this.misService.GetList(model).subscribe((data: any) => {
      this.mainList = data.data;
      this.totalRecords= data.TotRecords;
      this.total.TotRecords = data.TotRecords;
      this.total.successAmount = data.successAmount;
      this.total.successCount = data.successCount;
      this.loading[0]  = false;

    });
  }

  GetPGAccount() {
    this.pgAccountList = [];
    this.apiService.GetPGAccount(this.pg.Value).subscribe((data: any) => {
      const newElement = {
        Disabled: false,
        Group: null,
        Selected: false,
        Text: "All PG Account",
        Value: ""
      };
      this.pgAccountList = [newElement, ...data];

    });
  }
  exportToExcel() {
    let model = {
      Client: this.client.Value,
      FromDate:this.apiService.formatDateToYYYYMMDD(this.from_date),
      ToDate:this.apiService.formatDateToYYYYMMDD(this.to_date),
      PG: this.pg?.Value ? this.pg.Value : '',
      search:this.order_id,
      PGaccount: this.pgaccount?.Value ? this.pgaccount.Value : '',
      Sort:'cdate',
      Start:0,
      Length:this.totalRecords,
      IsExcel:1
    }
    this.loading[3]=true;
    this.misService.GetList(model).subscribe((data: any) => {
      debugger
      let lst:any;
      if (this.userType=='SuperAdmin' || this.userType=='Admin') {
        lst = data.map(item => ({
          ['Date']: item.cdate,
          ['Order ID']: item.order_id,
          ['Txn Amount']: item.amount,
          ['Fees']: item.PG_Fee,
          ['Settl. Amount']: item.settel_amount,
          ['UTR']: item.utr,
          ['Status']: item.status,
          ['PayMode']: item.pay_mode,
          ['Remark']: item.reason,
        }));
      }
      else {
        lst = data.map(item => ({
          ['Date']: item.cdate,
          ['Order ID']: item.order_id,
          ['Txn Amount']: item.amount,
          ['Fees']: item.PG_Fee,
          ['Settl. Amount']: item.settel_amount,
          ['UTR']: item.utr,
          ['Status']: item.status,
          ['PG']: item.PG,
          ['Client']: item.client,
          ['PayMode']: item.pay_mode,
          ['Remark']: item.reason,
        }));
      }
      
    const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
    const uniqueFilename = `transaction_${timestamp}.xls`; // Append timestamp to the filename
    this.apiService.exportexcel(lst, uniqueFilename);
    
    this.loading[3]=false;
    })
    
  }

  UpdateRefundStatus(event: any,id:any) {

    this.loading[2]=true;
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to proceed for customer refund?',
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon:"none",
      rejectIcon:"none",
      rejectButtonStyleClass:"p-button-text",
      accept: () => {
        
        const model={
          id:id
        }
        this.misService.UpdateRefundStatus(model).subscribe((data: any) => {
if(data.isvalid){
          this.service.add({ severity: 'success', summary: 'Success', detail: data.msg });
}
else{
  this.service.add({ severity: 'error', summary: 'Error', detail: data.msg });
}
        });
        this.loading[2]=false;
      },
      reject: () => {
        this.loading[2]=false;
      }
      
  });
  }
  ResendPayinWebhook(event: any,id:any) {
    
    this.loading[1]=true;
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Are you sure you want to send webhook?',
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptIcon:"none",
      rejectIcon:"none",
      rejectButtonStyleClass:"p-button-text",
      accept: () => {
        
        const model={
          id:id
        }
        this.misService.ResendPayinWebhook(model).subscribe((data: any) => {
if(data.isvalid){
          this.service.add({ severity: 'success', summary: 'Success', detail: data.msg });
}
else{
  this.service.add({ severity: 'error', summary: 'Error', detail: data.msg });
}
this.loading[1]=true;
        });

      },
      reject: () => {
        this.loading[1]=false;
      }
      
  });

  }
  onPageChange(event: any): void {
   
    this.GetList(event.first, event.rows, 'cdate');
  }

  getSeverity(status: any) {
    if (status=="SUCCESS" || status=="successful" || status == "COMPLETED" || status == "Captured" || status == "Transaction Successfull" || status == "Transaction Success"){
      return 'success';
    }
    else if(status.toUpperCase()=='PENDING'){
      return 'warning';
    }
    else if(status.toUpperCase()=='FAILED'){
      return 'danger';
    }
    else {
      return 'info';
    }
      
    }
}
