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
import { PayoutService } from '../../services/payout.service';

@Component({
  selector: 'app-count',
  templateUrl: './count.component.html',
  styleUrls: ['./count.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class CountComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading=false;
  criteria = {
    Udf2: 'RUSH',
    Status: 'PENDING',
    AccountIfsc: '',
    AccountIfscOperator: '',
    Udf1: '',
    Amount1: null,
    Amount2: null,
    Amount1Operator: '',
    Amount2Operator: '',
    ReferenceNumber: '',
    MinNameLength: null,
    MaxNameLength: null,
    CumulativeAmountOperator: '<=',
    Other1: '',
    Other2: '',
    Other3: '',
    Other4: '',
    CumulativeAmount: null
  };
  sqlOperators = [
    { label: '>', value: '>' },
    { label: '<', value: '<' },
    { label: '>=', value: '>=' },
    { label: '<=', value: '<=' }
  ];
  
  sqlLikeOperators = [
    { label: 'LIKE', value: 'like' },
    { label: 'NOT LIKE', value: 'not like' }
  ];
  pgList:any;
  pgAccountList:any;
  result: any;
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private payoutService:PayoutService,
      private cd: ChangeDetectorRef,
      private apiService:APIService,
      private service: MessageService, public layoutService: LayoutService
      ) { }
      ngOnInit() {}
      GetPG(){
        this.payoutService.GetPayoutPG().subscribe((data:any) => {
          
      this.pgList=data;
        })
      }
      GetPayoutAccount(pg:any){
        
        this.payoutService.GetPayoutAccount(pg).subscribe((data:any) => {
          
      this.pgAccountList =data;
        })
      }
      GetPayoutCount() {
debugger
        Object.keys(this.criteria).forEach(key => {
          if (this.criteria[key] === '') {
            this.criteria[key] = null;
          }
        });
        if (!this.criteria.Udf2) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Udf2 is required.' 
          });
          return;
        }
        if (!this.criteria.Status) {
          console.error('Status is required.');
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Status is required.' 
          });
          return;
        }
        if (!this.criteria.CumulativeAmount) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Cumulative Amount is required.' 
          });
          return;
        }
        if (!this.criteria.CumulativeAmountOperator) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Cumulative Amount Operator is required.' 
          });
          return;
        }
        
        if ((this.criteria.Amount2 && !this.criteria.Amount2Operator) || (!this.criteria.Amount2 && this.criteria.Amount2Operator)) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Both Amount and Operator must be provided together.' 
          });
          return;
        }
        if ((this.criteria.Amount1 && !this.criteria.Amount1Operator) || (!this.criteria.Amount1 && this.criteria.Amount1Operator)) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Both Amount and Operator must be provided together.' 
          });
          return;
        }
        this.loading=true;
        this.payoutService.GetPayoutCount(this.criteria).subscribe(
          data => {
            this.result = data;
            this.loading=false;
          },
          error => {
            console.error('Error fetching payout count', error);
          }
        );
      }
     
}
