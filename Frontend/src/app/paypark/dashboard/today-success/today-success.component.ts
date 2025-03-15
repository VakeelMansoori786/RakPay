import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { LocalStoreService } from '../../services/local-store.service';
import { APIService } from '../../services/api.service';
import { LayoutService } from 'src/app/layout/service/app.layout.service';


@Component({
  selector: 'app-today-success',
  templateUrl: './today-success.component.html',
  styleUrls: ['./today-success.component.scss'],
    providers: [MessageService,ConfirmationService],
})
export class TodaySuccessComponent  implements OnInit {
  @ViewChild('filter') filter!: ElementRef;
  loading = false;
  gatewayList:any;
  clientList:any;
  mainList:any;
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
  time={"Value": "", "Text": "Select"}
  timeList=[{
    "Value": "",
    "Text": "Select"
  },
    {
      "Value": "15",
      "Text": "15 Minutes"
    },
    {
      "Value": "30",
      "Text": "30 Minutes"
    },
    {
      "Value": "60",
      "Text": "60 Min(1hour)"
    },
    {
      "Value": "120",
      "Text": "120 Min(2hour)"
    },
    {
      "Value": "360",
      "Text": "360 Min(6hour)"
    }
  ]
  date='';
  isPg=''
  constructor(
        private formBuilder:FormBuilder,
          private route: ActivatedRoute,
          private router: Router,
          private ls:LocalStoreService,
          private apiService:APIService,
          private cd: ChangeDetectorRef,
          private service: MessageService, public layoutService: LayoutService
          ) {}
        ngOnInit() {
          this.GetGatewayList();
          this.GetClientList();
          this.GetSuccssCalCulateReport();
        }
        GetGatewayList() {
          this.apiService.GetPGAccountList().subscribe((data: any) => {
            debugger
            const all =
              {
                Disabled: false,
                Group: null,
                Selected: false,
                Text: "All PG",
                Value: ""
              };
              const select =  {
                Disabled: false,
                Group: null,
                Selected: false,
                Text: "Select",
                Value: "Select"
              }
            this.gatewayList = [all, ...data];
            this.gatewayList = [select, ...this.gatewayList];
            this.cd.detectChanges(); // Notify Angular about the changes
          });
        }
        
        GetClientList() {
          this.apiService.GetClientList().subscribe((data: any) => {
            const all =
              {
                Disabled: false,
                Group: null,
                Selected: false,
                Text: "All Client",
                Value: ""
              };
              const select =  {
                Disabled: false,
                Group: null,
                Selected: false,
                Text: "Select",
                Value: ""
              }
          
            this.clientList = [all, ...data];
            this.clientList = [select, ...this.clientList];
            this.cd.detectChanges(); // Notify Angular about the changes
          });
        }
        
        GetSuccssCalCulateReport(){
          this.loading=true;
          this.apiService.GetSuccssCalCulateReport().subscribe((data:any) => {
            this.loading=false;
this.mainList=data;
          }); 
        }
        
        GetSuccssCalCulateReportByPg(){
          this.loading=true;
          this.isPg='1';
          const formatdate=this.apiService.formatDateToYYYYMMDD(this.date);
          let model={
            pg:this.pg.Value,
            client:this.client.Value,
            tim:this.time.Value,
            date:formatdate,
          }
          
          this.apiService.GetSuccssCalCulateReportByPg(model).subscribe((data:any) => {
            this.loading=false;
this.mainList=data;
          }); 
        }
}
