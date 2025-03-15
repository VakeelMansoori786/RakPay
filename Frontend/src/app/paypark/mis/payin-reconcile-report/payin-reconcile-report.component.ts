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
  selector: 'app-payin-reconcile-report',
  templateUrl: './payin-reconcile-report.component.html',
  styleUrls: ['./payin-reconcile-report.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class PayinReconcilReportComponent {
  loading = [false,false];
  mainForm :any;
  mainList:any={};
  totalMisMatchManual=0;
  totalMisMatchRush=0;
  opening_balance=0;
  credit=0;
  debit=0;
  difference=0;
  closing_balance=0;
  mismatch_statement=0;
  Id='0';
  @ViewChild('filter') filter!: ElementRef;
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private cd: ChangeDetectorRef,
      private misService:MisService,
      private apiService:APIService,
      private service: MessageService,
      private cdr: ChangeDetectorRef
      ) { }
      ngOnInit() {
      
        this.mainForm=this.formBuilder.group({
        
          date:['',Validators.required]
        })
        if (this.route.snapshot.paramMap.get('id')) {
          this.Id= atob(this.route.snapshot.paramMap.get('id')!);
       this.loadData();
         }
        
      }
      ngAfterContentChecked() {
        this.cdr.detectChanges();
      }
      loadData(){
if(this.Id!='0'){
  this.misService.GetReconcilePayinDetail(this.Id).subscribe((data:any) => {
debugger  


    this.mainForm.patchValue({
      date: new Date(data.Table[0].date) // Converts the ISO string to a Date object
    });

    this.opening_balance=data.Table[0].opening_balance;
    this.credit=data.Table[0].credit;
    this.debit=data.Table[0].debit;
    this.difference=data.Table[0].difference;
    this.closing_balance=data.Table[0].closing_balance;
    this.mainList.manual_account=data.Table1.filter(x=>x.type=='manual');
    this.mainList.rush=data.Table1.filter(x=>x.type=='p2p');
    this.mainList.parking=data.Table1.filter(x=>x.type=='parking');

          });
}
      }
      GetAccountSuccess() {
        
       let date= this.mainForm.value.date
        if (date=='') {
          this.mainForm.markAllAsTouched();
          // Optionally, show a warning message here (e.g., using a toast or alert)
         
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Please enter date' 
          });
          return;
        }
        this.loading[0]=true;
        let fromdate=''
if(date!=''){
  fromdate=  this.apiService.formatDateToYYYYMMDD(date);
}


      
const model={
  from:fromdate,
  to:fromdate
}
       
        this.misService.GetAccountSuccess(model).subscribe((data:any) => {

          if(data.is_error){
            this.mainList={};
            this.totalMisMatchManual=0;
            this.totalMisMatchRush=0;
            this.service.add({ 
              key: 'tst',
              severity: 'error', 
              summary: 'Error', 
              detail: data.msg
            });
 
          }
         else if(data.length>0){
            this.mainList.manual_account=data.filter(x=>x.pg.toUpperCase()=='MANUAL DEPOSIT');
            // this.mainList.manual_account = this.mainList.manual_account.map(item => ({
            //   ...item, 
            //   not_in_statement: '',
            // }));
            this.mainList.manual_account.push({
              account_name: 'NOT IN STATEMENT',
              opening_balance: '',
              credit: '',
              debit: '',
              closing_balance: '',
              not_in_statement: '',
              internal_transfer: '',
              auto_success: '',
              manual_success: '',
              payin:''
          });

          this.mainList.rush=data.filter(x=>x.pg.toUpperCase()=='RUSH');

          this.mainList.parking=[];
          
          this.mainList.parking.push({
            account_name: '',
            opening_balance: '',
            credit: '',
            debit: '',
            closing_balance: ''
        });

          }
        
     
          this.loading[0]=false;
        });
      }
      Update(){}
      getCalculation(keys: string[], type: any) {
        
       
    if(type=='manual'){
      if (!this.mainList || !this.mainList.manual_account) {
        return 0;
    }
    this.opening_balance=(this.mainList.parking.reduce((sum, x) => sum + (x.opening_balance || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.opening_balance || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.opening_balance || 0), 0));
    this.credit=(this.mainList.parking.reduce((sum, x) => sum + (x.credit || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.credit || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.credit || 0), 0));
    this.debit=(this.mainList.parking.reduce((sum, x) => sum + (x.debit || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.debit || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.debit || 0), 0));
    this.difference=(this.opening_balance+this.credit)-this.debit;
    this.closing_balance=(this.mainList.parking.reduce((sum, x) => sum + (x.closing_balance || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.closing_balance || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.closing_balance || 0), 0));
    this.mismatch_statement=this.closing_balance-this.difference;
    const isPayIn = keys.length === 3 &&
    keys.includes('credit') &&
    keys.includes('auto_success') &&
    keys.includes('internal_transfer');


if(isPayIn){
  
  const creditSum = this.mainList.manual_account.reduce((sum, x) => sum + (x.credit || 0), 0);
  const autoSuccessSum = this.mainList.manual_account.reduce((sum, x) => sum + (x.auto_success || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.not_in_statement || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.manual_success || 0), 0);
  const internalTransferSum = this.mainList.manual_account.reduce((sum, x) => sum + (x.internal_transfer || 0), 0);

  return creditSum - autoSuccessSum - internalTransferSum;
}
        return this.mainList.manual_account.reduce((sum, item) => {
            return sum + keys.reduce((innerSum, key) => {
                return innerSum + (item[key] || 0);
            }, 0);
        }, 0);

      }
      else if(type=='rush'){
        if (!this.mainList || !this.mainList.rush) {
          return 0;
      }
      this.opening_balance=(this.mainList.parking.reduce((sum, x) => sum + (x.opening_balance || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.opening_balance || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.opening_balance || 0), 0));
      this.credit=(this.mainList.parking.reduce((sum, x) => sum + (x.credit || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.credit || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.credit || 0), 0));
      this.debit=(this.mainList.parking.reduce((sum, x) => sum + (x.debit || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.debit || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.debit || 0), 0));
      this.difference=(this.opening_balance+this.credit)-this.debit;
      this.closing_balance=(this.mainList.parking.reduce((sum, x) => sum + (x.closing_balance || 0), 0)+this.mainList.manual_account.reduce((sum, x) => sum + (x.closing_balance || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.closing_balance || 0), 0));
      this.mismatch_statement=this.closing_balance-this.difference;
      const isPayIn = keys.length === 3 &&
    keys.includes('credit') &&
    keys.includes('auto_success') &&
    keys.includes('internal_transfer');


if(isPayIn){
  
  const creditSum = this.mainList.rush.reduce((sum, x) => sum + (x.credit || 0), 0);
  const autoSuccessSum = this.mainList.rush.reduce((sum, x) => sum + (x.auto_success || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.not_in_statement || 0), 0)+this.mainList.rush.reduce((sum, x) => sum + (x.manual_success || 0), 0);
  const internalTransferSum = this.mainList.rush.reduce((sum, x) => sum + (x.internal_transfer || 0), 0);

  return creditSum - autoSuccessSum - internalTransferSum;
}
          return this.mainList.rush.reduce((sum, item) => {
              return sum + keys.reduce((innerSum, key) => {
                  return innerSum + (item[key] || 0);
              }, 0);
          }, 0);
      }
      else if(type=='parking'){
        if (!this.mainList || !this.mainList.parking) {
          return 0;
      }
      return this.mainList.parking.reduce((sum, item) => {
        return sum + keys.reduce((innerSum, key) => {
            return innerSum + (item[key] || 0);
        }, 0);
    }, 0);
      }
    }
    
  
   
    Save(){

      if (!this.mainList.parking || !this.mainList.rush || !this.mainList.manual_account)
             {
              this.service.add({ 
                key: 'tst',
                severity: 'error', 
                summary: 'Error', 
                detail: 'Please enter all the fields.' 
              });
              return;
             }
this.loading[1]=false;
let detail_data=[];
this.mainList.manual_account.forEach(x => {
  const ab = {
    account_name: x.account_name || '',
    opening_balance: x.opening_balance || 0,
    credit: x.credit || 0,
    debit: x.debit || 0,
    closing_balance: x.closing_balance || 0,
    not_in_statement: x.not_in_statement || 0,
    internal_transfer: x.internal_transfer || 0,
    auto_success: x.auto_success || 0,
    manual_success: x.manual_success || 0,
    total_success_db: (x.not_in_statement || 0) + (x.auto_success || 0) + (x.manual_success || 0),
    payin_mismatch: (x.credit || 0) - (x.auto_success || 0) + (x.internal_transfer || 0),
    type: 'manual'
  };
  detail_data.push(ab);
});

this.mainList.rush.forEach(x => {
  const ab = {
    account_name: x.account_name || '',
    opening_balance: x.opening_balance || 0,
    credit: x.credit || 0,
    debit: x.debit || 0,
    closing_balance: x.closing_balance || 0,
    not_in_statement: x.not_in_statement || 0,
    internal_transfer: x.internal_transfer || 0,
    auto_success: x.auto_success || 0,
    manual_success: x.manual_success || 0,
    total_success_db: (x.not_in_statement || 0) + (x.auto_success || 0) + (x.manual_success || 0),
    payin_mismatch: (x.credit || 0) - (x.auto_success || 0) + (x.internal_transfer || 0),
    type: 'p2p'
  };
  detail_data.push(ab);
});

this.mainList.parking.forEach(x => {
  const ab = {
    account_name: x.account_name || '',
    opening_balance: x.opening_balance || 0,
    credit: x.credit || 0,
    debit: x.debit || 0,
    closing_balance: x.closing_balance || 0,
    not_in_statement: 0,
    internal_transfer: 0,
    auto_success: 0,
    manual_success: 0,
    total_success_db: 0,
    payin_mismatch: 0,
    type: 'parking'
  };
  detail_data.push(ab);
});

             let model={
              date:this.apiService.formatDateToYYYYMMDD( this.mainForm.value.date),
              opening_balance:this.opening_balance,
              credit:this.credit,
              debit:this.debit,
              difference:this.difference,
              closing_balance:this.closing_balance,
              mismatch_statement:this.mismatch_statement,
              detail_data:JSON.stringify(detail_data)

             }
              this.misService.SaveReconcilePayinReport(model).subscribe((data:any) => {

                this.service.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail:data[0].msg });

                this.router.navigate(['/mis/master-list']);
              });
    }
    Reload(){
   
      this.loading = [false,false];
      this. mainForm.reset();
      this.mainList={};
      this.totalMisMatchManual=0;
      this.totalMisMatchRush=0;
    }

    validateRow(row: any): void {
      const { opening_balance, credit, debit, closing_balance } = row;
    
      // Perform the validation
      row.isValid =
        (opening_balance || 0) + (credit || 0) ===
        (debit || 0) + (closing_balance || 0);
    
     
      
    }
    
}
