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
  selector: 'app-allocation',
  templateUrl: './allocation.component.html',
  styleUrls: ['./allocation.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class AllocationComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading=false;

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
  
  sqlInOperators = [
    { label: 'IN', value: 'in' },
    { label: 'NOT IN', value: 'not not' }
  ];
  pgList:any;
  pgAccountList:any;
  result: any;
  criteriaUpdateAssign = {
    Reason: 'Transfer Pending',
    Access: '0',
    Udf2: null,
    Status: 'PENDING',
    AccountName: null,
    AccountIfsc: '',
    AccountIfscOperator: '',
    Amount1: null,
    Amount2: null,
    Amount1Operator: '',
    Amount2Operator: '',
    ReferenceNumber: '',
    Udf1: '',
    Other1: '',
    Other2: 'RUSH',
    Other3: null,
    Other4: '',
    Limit: null,
  };
 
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
      ngOnInit() {
        this.criteriaUpdateAssign.Other3='in'
        this.cd.detectChanges(); // Add this line to prevent ExpressionChangedAfterItHasBeenCheckedError
        this.GetPG()
      }
      ngAfterViewInit() {
        this.criteriaUpdateAssign.Other3 = 'in';
        this.cd.detectChanges();
      }
      GetPG(){
        this.payoutService.GetPayoutPG().subscribe((data:any) => {
          
      this.pgList=data;
        })
      }
      GetPayoutAccount(pg:any){
        debugger
        if(pg=='POPPAY'){
          this.criteriaUpdateAssign.AccountIfscOperator='not like';
          this.criteriaUpdateAssign.AccountIfsc='UCBA';
        }
        else{
          this.criteriaUpdateAssign.AccountIfscOperator='';
          this.criteriaUpdateAssign.AccountIfsc='';
        }

        this.payoutService.GetPayoutAccount(pg).subscribe((data:any) => {
          
      this.pgAccountList =data;
        })
      }
      Allocation() {
        debugger
        Object.keys(this.criteriaUpdateAssign).forEach(key => {
          if (this.criteriaUpdateAssign[key] === '') {
            this.criteriaUpdateAssign[key] = null;
          }
        });
      
        if (!this.criteriaUpdateAssign.Reason) {
          this.service.add({ 
            key: 'reason-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Reason is required.' 
          });
          return;
        }
      
        if (!this.criteriaUpdateAssign.Access) {
          this.service.add({ 
            key: 'access-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Access is required.' 
          });
          return;
        }
      
        if (!this.criteriaUpdateAssign.Udf2) {
          this.service.add({ 
            key: 'udf2-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Udf2 is required.' 
          });
          return;
        } else {
          if (this.criteriaUpdateAssign.Udf2.Value) {
          this.criteriaUpdateAssign.Udf2 = this.criteriaUpdateAssign.Udf2.Value;
                  }        
                }
      
        if (!this.criteriaUpdateAssign.Other2) {
          this.service.add({ 
            key: 'other2-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Other2 is required.' 
          });
          return;
        }
      
        if (!this.criteriaUpdateAssign.Other3) {
          this.service.add({ 
            key: 'other3-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Other3 is required.' 
          });
          return;
        }
         else {
          if (this.criteriaUpdateAssign.Other3.Value) {
            this.criteriaUpdateAssign.Other3 = this.criteriaUpdateAssign.Other3.Value;
          }
        }
      
        if (!this.criteriaUpdateAssign.AccountName) {
          this.service.add({ 
            key: 'accountname-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'AccountName is required.' 
          });
          return;
        } else {
          if (this.criteriaUpdateAssign.AccountName.Value) {
            this.criteriaUpdateAssign.AccountName = this.criteriaUpdateAssign.AccountName.Value;
                    } 
        }
      
        if (!this.criteriaUpdateAssign.Limit) {
          this.service.add({ 
            key: 'limit-error',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Limit is required.' 
          });
          return;
        }
        if ((this.criteriaUpdateAssign.Amount2 && !this.criteriaUpdateAssign.Amount2Operator) || (!this.criteriaUpdateAssign.Amount2 && this.criteriaUpdateAssign.Amount2Operator)) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Both Amount and Operator must be provided together.' 
          });
          return;
        }
        if ((this.criteriaUpdateAssign.Amount1 && !this.criteriaUpdateAssign.Amount1Operator) || (!this.criteriaUpdateAssign.Amount1 && this.criteriaUpdateAssign.Amount1Operator)) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Both Amount and Operator must be provided together.' 
          });
          return;
        }
        
        if ((this.criteriaUpdateAssign.Other1 && !this.criteriaUpdateAssign.Udf1) || (!this.criteriaUpdateAssign.Other1 && this.criteriaUpdateAssign.Udf1)) {
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Both UDF 1 and Operator must be provided together.' 
          });
          return;
        }
        this.loading = true;
        this.payoutService.Allocation(this.criteriaUpdateAssign).subscribe(
          data => {
            this.result = data;
            this.loading = false;
          },
          error => {
            console.error('Error fetching payout count', error);
          }
        );
      }
      
      resetForm() {
        this.loading=false;
        this.criteriaUpdateAssign = {
          Reason: 'Transfer Pending',
          Access: '0',
          Udf2: null,
          Status: 'PENDING',
          AccountName: null,
          AccountIfsc: '',
          AccountIfscOperator: '',
          Amount1: null,
          Amount2: null,
          Amount1Operator: '',
          Amount2Operator: '',
          ReferenceNumber: '',
          Udf1: '',
          Other1: '',
          Other2: 'RUSH',
          Other3: null,
          Other4: '',
          Limit: null,
        };
        this.cd.detectChanges(); // Detect changes to update UI
      }
}
