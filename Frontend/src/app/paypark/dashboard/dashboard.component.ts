import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { LocalStoreService } from '../services/local-store.service';
import { APIService } from '../services/api.service';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { LayoutService } from 'src/app/layout/service/app.layout.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
    providers: [MessageService,ConfirmationService],
  
})
export class DashboardComponent implements OnInit {

    @ViewChild('filter') filter!: ElementRef;
    
  loading = [false,false,false,false,false];
  gatewayList:any;
  pgAccountList:any=[];
  clientList:any;
  trans_count=0;
  trans_amount=0;
  payout_count=0;
  payout_amount=0;
  mainList:any;
  payoutCard:any={payoutBalance:'0',payoutAccountBalance:'0',availableBalance:'0'};
  visible=false;
  chartVisible=false;
  chartSRvisible=false; 
  payInVisible=false; 
  rushVisible=false; 
  successsVisible=false; 
   chartData: any;
   chartSRData: any;
    chartOptions: any;
      subscription!: Subscription;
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
  pgaccount= {
    Disabled: false,
    Group: null,
    Selected: false,
    Text: "All PG Account",
    Value: ""
  };
  ;buttonId='';
  userType='';
  userData='';
  isRakUser='0';
  counts:any={};
  constructor(
      private formBuilder:FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private ls:LocalStoreService,
        private apiService:APIService,
        private cd: ChangeDetectorRef,
        private service: MessageService, public layoutService: LayoutService
        ) {   }
        ngOnInit() {

      let user=    this.ls.getItem('user');
      if(user){
        this.userType=user.userType;
        this.userData=user.client;
        this.isRakUser=user.isRakUser;

      }
      if(this.isRakUser=='1'){
this.GetPayoutBalanceForRak();
      }
      else{
    this.GetGatewayList();
    this.GetClientList();
      }
    this.GetDashboardData();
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
        Disabled: false,
        Group: null,
        Selected: false,
        Text: "All Client",
        Value: ""
      };
      this.clientList = [newElement, ...data];

    });
  }
  GetPGAccount(){
    this.pgAccountList=[];
    this.apiService.GetPGAccount(this.pg.Value).subscribe((data:any) => {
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
  
  GetDashboardData(){
this.GetDashboardTransaction();
this.GetDashboardPayout();
this.GetDashboardTransactionDetail();

  }
  RefereshAll(){
    this.GetDashboardTransaction();
this.GetDashboardPayout();
this.GetDashboardTransactionDetail();
    if(this.isRakUser=='1'){
      this.GetPayoutBalanceForRak();
            }
  }
  GetDashboardTransaction(){
this.loading[0]=true;
    this.apiService.GetDashboardTransaction(this.client.Value,this.pg.Value,this.pgaccount.Value,this.buttonId).subscribe((data:any) => {
 
        this.trans_count=data.trans_count;
        this.trans_amount=data.trans_amount;
   

this.loading[0]=false;
    });
  }
  GetDashboardPayout(){
this.loading[0]=true;
    this.apiService.GetDashboardPayout(this.client.Value,this.pg.Value,this.pgaccount.Value,this.buttonId).subscribe((data:any) => {
    
        this.payout_count=data.payout_count;
        this.payout_amount=data.payout_amount;
      


this.loading[0]=false;
    });
  }
  GetDashboardTransactionDetail(){
this.loading[1]=true;
    this.apiService.GetDashboardTransactionDetail(this.client.Value,this.pg.Value,this.pgaccount.Value,this.buttonId).subscribe((data:any) => {
    
this.mainList=data;
this.counts.UPI=this.mainList.filter(x=>x.pay_mode=='UPI').length;
this.counts.Manual=this.mainList.filter(x=>x.pay_mode=='Manual').length;
this.counts.deposit=this.mainList.filter(x=>x.pay_mode=='Deposit').length;
this.loading[1]=false;
    });
  }
  GetPayoutBalanceForDashboard() {
  this.loading[2]=true;
  
          this.apiService.GetPayoutBalanceForDashboard(this.client.Value).subscribe((data:any) => {
            this.loading[2]=false;
          if(data.isvalid){
            this.visible = true;
           this.payoutCard.AvailableBalance=data.AvailableBalance;
           this.payoutCard.PayoutAccountBalance=data.PayoutAccountBalance;
           this.payoutCard.PayoutBalance=data.PayoutBalance;
          }
          else{
            this.service.add({ key: 'tst',severity: 'error', summary: 'Rejected', detail: data.msg, life: 3000 });
          }
         
          });
       
}

GetPayoutBalanceForRak() {
  this.loading[4]=true;
  
          this.apiService.GetPayoutBalanceForDashboard('').subscribe((data:any) => {
          
          if(data.isvalid){
           this.payoutCard.AvailableBalance=data.AvailableBalance;
           this.payoutCard.PayoutAccountBalance=data.PayoutAccountBalance;
           this.payoutCard.PayoutBalance=data.PayoutBalance;
    
          }
          else{
            this.service.add({ key: 'tst',severity: 'error', summary: 'Rejected', detail: data.msg, life: 3000 });
          }
          this.loading[4]=false;
         
          });
       
}
LoadChartData(){
      this.apiService.LoadChartData(this.client.Value,this.pg.Value).subscribe((data:any) => {
        const documentStyle = getComputedStyle(document.documentElement);
            const textColor = documentStyle.getPropertyValue('--p-text-color');
            const textColorSecondary = documentStyle.getPropertyValue('--p-text-muted-color');
            const surfaceBorder = documentStyle.getPropertyValue('--p-content-border-color');
        const transactions =data;
        this.chartData = {
          labels: transactions.map(t => t.txnHour), // Use txnHour as labels
          datasets: [
              {
                  label: 'Total Amount Per Hour',
                  data: transactions.map(t => t.totalAmount),
                  backgroundColor: documentStyle.getPropertyValue('--bluegray-700'),
                  borderColor: documentStyle.getPropertyValue('--bluegray-700'),
              },
              {
                  label: 'Total Collection Per Day',
                  data: transactions.map(t => t.totalSumDay), 
                  backgroundColor: documentStyle.getPropertyValue('--green-600'),
                  borderColor: documentStyle.getPropertyValue('--green-600')
              }
          ]
      };
      this.chartOptions = {
        maintainAspectRatio: false,
        aspectRatio: 0.8,
        plugins: {
            legend: {
                labels: {
                    color: textColor
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: textColorSecondary,
                    font: {
                        weight: 500
                    }
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            },
            y: {
                ticks: {
                    color: textColorSecondary
                },
                grid: {
                    color: surfaceBorder,
                    drawBorder: false
                }
            }
        }
    };
    this.chartVisible=true;
    this.cd.markForCheck()
      });
    }
    LoadSuccessChartData(){
      
     if(this.client.Value==''){
      this.service.add({ key: 'tst',severity: 'error', summary: 'Rejected', detail: 'Please select client', life: 3000 });
         
     }
     else{
      this.apiService.LoadSuccessChartData(this.client.Value).subscribe((data:any) => {
          
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--p-text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--p-text-muted-color');
        const surfaceBorder = documentStyle.getPropertyValue('--p-content-border-color');
    const transactions =data;
    this.chartSRData = {
      labels: transactions.map(t => t.Hour), // Use Hour for the labels (x-axis)
      datasets: [
          {
              label: 'Total Orders',
              data: [2], // Total_Orders data
              fill: false,
              backgroundColor: 'color-value-1',
              borderColor: 'color-value-1',
              tension: 0.4
          },
          {
              label: 'Success',
              data: [0], // Success data
              fill: false,
              backgroundColor: 'color-value-2',
              borderColor: 'color-value-2',
              tension: 0.4
          },
          {
              label: 'Failed',
              data: [0], // Failed data
              fill: false,
              backgroundColor: 'color-value-3',
              borderColor: 'color-value-3',
              tension: 0.4
          },
          {
              label: 'Success Rate',
              data: [0], // Success_Rate data
              fill: false,
              backgroundColor: 'color-value-4',
              borderColor: 'color-value-4',
              tension: 0.4
          }
      ]
  };
  this.chartOptions = {
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    plugins: {
        legend: {
            labels: {
                color: textColor
            }
        }
    },
    scales: {
        x: {
            ticks: {
                color: textColorSecondary,
                font: {
                    weight: 500
                }
            },
            grid: {
                color: surfaceBorder,
                drawBorder: false
            }
        },
        y: {
            ticks: {
                color: textColorSecondary
            },
            grid: {
                color: surfaceBorder,
                drawBorder: false
            }
        }
    }
};
this.chartSRvisible=true;
this.cd.markForCheck()
      });
     }
       
        }
        PayInReport(){
          this.payInVisible=true;
        }
        RushReport(){
          this.rushVisible=true;
        }
        SuccessReport(){
          this.successsVisible=true;
        }
  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
}

clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
}
GetButtonId(type:any){
  this.buttonId=type;
  this.GetDashboardData();
}
exportToExcel(data: any) {
  debugger
  const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
  const uniqueFilename = `dashboard_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(data, uniqueFilename);
}
}
