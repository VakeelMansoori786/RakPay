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

@Component({
  selector: 'app-pay-in',
  templateUrl: './pay-in.component.html',
  styleUrls: ['./pay-in.component.scss'],
  providers: [MessageService,ConfirmationService],
})
export class PayInComponent implements OnInit{
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  mainList:any;
  gatewayList:any
  pgAccountList:any=[];
  pg = {
    Disabled: false,
    Group: null,
    Selected: false,
    Text: "All PG",
    Value: ""
  };
  pgaccount= {
    Disabled: false,
    Group: null,
    Selected: false,
    Text: "All PG Account",
    Value: ""
  };
   constructor(
        private formBuilder:FormBuilder,
          private route: ActivatedRoute,
          private router: Router,
          private ls:LocalStoreService,
          private apiService:APIService,
          private cd: ChangeDetectorRef,
          private service: MessageService
          ){}
          ngOnInit() {
            this.GetGatewayList();
this.GetPayinReport();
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
          GetPGAccount(){
            this.pgaccount.Value='';
            this.apiService.GetPGAccount(this.pg.Value).subscribe((data:any) => {
              const newElement = {
                Disabled: false,
                Group: null,
                Selected: false,
                Text: "All PG Account",
                Value: ""
              };
              this.pgAccountList = [newElement, ...data];
        
              this.GetPayinReport();
            });
          }
          GetPayinReport(){
            this.loading=true;
                this.apiService.GetPayinReport(this.pg.Value,this.pgaccount.Value).subscribe((data:any) => {
            this.mainList=data;
            this.loading=false;
                });
              }

          onGlobalFilter(table: Table, event: Event) {
            table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
        }
        
        clear(table: Table) {
            table.clear();
            this.filter.nativeElement.value = '';
        }
}
