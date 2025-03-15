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
import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-amount-transfer-list',
  templateUrl: './amount-transfer-list.component.html',
  styleUrls: ['./amount-transfer-list.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class AmountTransferListComponent  {

  @ViewChild('filter') filter!: ElementRef;
  
  loading = false;
  mainList:any;
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private cd: ChangeDetectorRef,
      private accountService:AccountService,
      private apiService:APIService,
      private service: MessageService
      
      ) { }
    ngOnInit() {
      this.GetAmountTransferList(); 
    }
    GetAmountTransferList(){
      this.loading=true;
      this.accountService.GetAmountTransferList().subscribe((data:any) => {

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
  GetDetail(id:any){
    this.router.navigate(['/account/amount-transfer',{ id: btoa(id) },]);
  
  }
  Add(){
    this.router.navigate(['/account/amount-transfer']);
  }
  exportToExcel(data:any) {
    const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
    const uniqueFilename = `account_${timestamp}.xls`; // Append timestamp to the filename
  
    this.apiService.exportexcel(data, uniqueFilename);
  }
}
