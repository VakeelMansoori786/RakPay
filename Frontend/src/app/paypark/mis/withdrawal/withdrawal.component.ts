import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { APIService } from '../../services/api.service';
import { LocalStoreService } from '../../services/local-store.service';
import { MisService } from '../../services/mis.service';

@Component({
  selector: 'app-withdrawal',
  templateUrl: './withdrawal.component.html',
  styleUrls: ['./withdrawal.component.scss'],
    providers: [MessageService,ConfirmationService],
})
export class WithdrawalComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading = [false,false,false,false,false];
  gatewayList:any;
  clientList:any;
  statusList:any;
  pgAccountList: any = [];
  mainList = [];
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
  status = {
    Disabled: false,
    Group: null,
    Selected: false,
    Text: "All Status",
    Value: ""
  };
  order_id='';
  from_date:any;
  to_date:any;
  userType='';
  userData='';
  isRakUser='0';
  dateType={Text:'Created Date',Value:'cdate'};
  dateTypeList:any=[
    {Text:'Created Date',Value:'cdate'},
    {Text:'Update Date',Value:'update_date'},
  ]
  pgaccount: any = {};
  totalRecords=0 
  total:any={payoutCount:0,payoutAmount:0,settlementCount:0,settlementAmount:0};
  isOld=false;
    constructor(
        private formBuilder:FormBuilder,
          private route: ActivatedRoute,
          private router: Router,
          private ls:LocalStoreService,
          private apiService:APIService,
              private misService: MisService,
          private cd: ChangeDetectorRef,
          private confirmationService: ConfirmationService,
          private service: MessageService, public layoutService: LayoutService
          ) { }
          ngOnInit() {
            let user= this.ls.getItem('user');
            if(user){
              this.userType=user.userType;
              this.userData=user.client;
              this.isRakUser=user.isRakUser;
            }
      this.GetGatewayList();
      this.GetClientList();
      this.GetGeneralMasterList();
    }
    GetGatewayList(){
      this.apiService.GetPGAccountList().subscribe((data:any) => {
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
    GetClientList(){
      this.apiService.GetClientList().subscribe((data:any) => {
        const newElement = {
          disabled: false,
          group: null,
          selected: false,
          Text: "All Client",
          Value: ""
        };
        this.clientList = [newElement, ...data];
        this.cd.detectChanges();
  
      });
    }

    GetGeneralMasterList(){
      this.misService.GetGeneralMasterList('WithdrawalStatus').subscribe((data:any) => {
        const newElement = {
          Disabled: false,
          Group: null,
          Selected: false,
          Text: "All Status",
          Value: ""
        };
        this.statusList = [newElement, ...data];
  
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
  
  GetWithdrawalList(pageNumber: number, pageSize: number, sortColumn: string) {
    this.isOld=true;
    let model = {
      Client: this.client?.Value ? this.client.Value : '',
      FromDate:this.apiService.formatDateToYYYYMMDD(this.from_date),
      ToDate:this.apiService.formatDateToYYYYMMDD(this.to_date),
      PG: this.pg?.Value ? this.pg.Value : '',
      search:this.order_id,
      datetype:this.dateType?.Value ? this.dateType.Value : '',
      status:this.status?.Value ? this.status.Value : '',
      client:this.client?.Value ? this.client.Value : '',
      pgaccount:this.pgaccount?.Value ? this.pgaccount.Value : '',
      Sort:sortColumn,
      Start:pageNumber,
      Length:pageSize
    }
    debugger
    let fromDate = new Date(model.FromDate);
let toDate = new Date(model.ToDate);
this.isOld=(fromDate < new Date("2024-10-10") && toDate < new Date("2024-10-10"))?true:false;
    this.loading[0] = true;
    this.misService.GetWithdrawalList(model).subscribe((data: any) => {
      debugger
      this.mainList = data.data;
      this.totalRecords=data.TotRecords;
      this.total.payoutCount = data.PayoutCount;
      this.total.payoutAmount = data.PayoutAmount;
      this.total.settlementCount = data.SettleCount;
      this.total.settlementAmount = data.ManualAmount;
      this.loading[0]  = false;

    });
  }
  exportToExcel() {
    let model = {
      Client: this.client?.Value ? this.client.Value : '',
      FromDate:this.apiService.formatDateToYYYYMMDD(this.from_date),
      ToDate:this.apiService.formatDateToYYYYMMDD(this.to_date),
      PG: this.pg?.Value ? this.pg.Value : '',
      search:this.order_id,
      datetype:this.dateType?.Value ? this.dateType.Value : '',
      status:this.status?.Value ? this.status.Value : '',
      client:this.client?.Value ? this.client.Value : '',
      pgaccount:this.pgaccount?.Value ? this.pgaccount.Value : '',
      Sort:'cdate',
      Start:0,
      Length:this.totalRecords,
      IsExcel:1
    }
    this.loading[1] = true;
    this.misService.GetWithdrawalList(model).subscribe((data: any) => {
      let lst:any;
       if (this.userType=='SuperAdmin' || this.userType=='Admin') {

        lst =  data.map(item => ({
          ['Txn Date']: item.cdate,
          ['Order ID']: item.order_id,
          ['Account No']: item.amount,
          ['Benificiary Name']: item.PG_Fee,
          ['Amount']: item.settel_amount,
          ['UTR']: item.utr,
          ['Status']: item.status,
          ['PayMode']: item.pay_mode,
          ['Remark']: item.reason,
        }));
      }
      else {
        lst =  data.map(item => ({
          ['Txn Date']: item.cdate,
          ['Order ID']: item.order_id,
          ['Account No']: item.amount,
          ['Benificiary Name']: item.PG_Fee,
          ['Amount']: item.settel_amount,
          ['UTR']: item.utr,
          ['Status']: item.status,
          ['PG']: item.PG,
          ['Client']: item.client,
          ['PayMode']: item.pay_mode,
          ['Remark']: item.reason,
        }));
      }
      const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
      const uniqueFilename = `withdraw_${timestamp}.xls`; // Append timestamp to the filename
  
      this.apiService.exportexcel(lst, uniqueFilename);

      this.loading[1]  = false;

    });


   
  }
 
  onPageChange(event: any): void {
   debugger
    this.GetWithdrawalList(event.first, event.rows, 'cdate');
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

CancelPendingPayout(event: any,id:any) {

  this.loading[2]=true;
  this.confirmationService.confirm({
    target: event.target as EventTarget,
    message: 'Are you sure you want to cancel?',
    header: 'Confirmation',
    icon: 'pi pi-exclamation-triangle',
    acceptIcon:"none",
    rejectIcon:"none",
    rejectButtonStyleClass:"p-button-text",
    accept: () => {
      
      const model={
        id:id
      }
      this.misService.CancelPendingPayout(model).subscribe((data: any) => {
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
ResendPayoutWebhook(event: any,id:any) {
  
  this.loading[3]=true;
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
      this.misService.ResendPayoutWebhook(model).subscribe((data: any) => {
if(data.isvalid){
        this.service.add({ severity: 'success', summary: 'Success', detail: data.msg });
}
else{
this.service.add({ severity: 'error', summary: 'Error', detail: data.msg });
}
this.loading[3]=true;
      });

    },
    reject: () => {
      this.loading[3]=false;
    }
    
});

}
MakePayoutFailed(event: any,id:any) {
  
  this.loading[4]=true;
  this.confirmationService.confirm({
    target: event.target as EventTarget,
    message: 'Are you sure you want to make payout failed?',
    header: 'Confirmation',
    icon: 'pi pi-exclamation-triangle',
    acceptIcon:"none",
    rejectIcon:"none",
    rejectButtonStyleClass:"p-button-text",
    accept: () => {
      
      const model={
        id:id
      }
      this.misService.MakePayoutFailed(model).subscribe((data: any) => {
if(data.isvalid){
        this.service.add({ severity: 'success', summary: 'Success', detail: data.msg });
}
else{
this.service.add({ severity: 'error', summary: 'Error', detail: data.msg });
}
this.loading[4]=true;
      });

    },
    reject: () => {
      this.loading[4]=false;
    }
    
});

}
}
