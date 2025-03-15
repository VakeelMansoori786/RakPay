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
  selector: 'app-deallocation',
  templateUrl: './deallocation.component.html',
  styleUrls: ['./deallocation.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class DeallocationComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading=false;

  sqlOperators = [
    { label: '=', value: '=' },
    { label: '!=', value: '!=' },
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
  result='';
  criteriaUpdateAssign = {

    Udf2: null,
    AccountName: null,
  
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
        this.GetPG();
      }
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
      Deallocation() {
        
       
      
          if (!this.criteriaUpdateAssign.Udf2) {
            console.error('Udf2 is required.');
            return;
          }
          else{
            this.criteriaUpdateAssign.Udf2=this.criteriaUpdateAssign.Udf2.Value;
          }
         
          if (!this.criteriaUpdateAssign.AccountName) {
            console.error('AccountName is required.');
            return;
          }
          else{
            this.criteriaUpdateAssign.AccountName=this.criteriaUpdateAssign.AccountName.Value;
          }
        
          
          this.loading=true;
          this.payoutService.Deallocation(this.criteriaUpdateAssign).subscribe((data:any) => {
            debugger
              this.result = data;
              this.loading=false;
              this.service.add({ severity: 'success', summary: 'Success', detail: this.result+ ' rows affected..!!' }); 
            }
          );
        
        }
      
        
}
