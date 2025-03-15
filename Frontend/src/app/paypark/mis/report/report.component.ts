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

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],
  providers: [MessageService,ConfirmationService],
})
export class ReportComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading = false;
  gatewayList:any;
  clientList:any;
  pg = {
    disabled: false,
    group: null,
    selected: false,
    text: "All PG",
    value: ""
  };
  client = {
    disabled: false,
    group: null,
    selected: false,
    text: "All Client",
    value: ""
  };
  order_id='';
  from_date='';
  to_date='';
    constructor(
        private formBuilder:FormBuilder,
          private route: ActivatedRoute,
          private router: Router,
          private ls:LocalStoreService,
          private apiService:APIService,
          private cd: ChangeDetectorRef,
          private service: MessageService, public layoutService: LayoutService
          ) { }
          ngOnInit() {
      this.GetGatewayList();
      this.GetClientList();
    }
    GetGatewayList(){
      this.apiService.GetPGAccountList().subscribe((data:any) => {
        const newElement = {
          disabled: false,
          group: null,
          selected: false,
          text: "All PG",
          value: ""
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
          text: "All Client",
          value: ""
        };
        this.clientList = [newElement, ...data];
  
      });
    }
}
