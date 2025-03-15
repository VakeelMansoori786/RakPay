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
  selector: 'app-reference-status',
  templateUrl: './reference-status.component.html',
  styleUrls: ['./reference-status.component.scss']
})
export class ReferenceStatusComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading=false;
  pendingRefList:any;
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


  GetStatusByReferenceNo(refno:any,accountno:any,idd:any) {
    if(refno=='' && accountno=='' && idd==''){ 
      
      this.service.add({ 
        key: 'error',
        severity: 'error', 
        summary: 'Error', 
        detail: 'Please enter any one field' 
      }); 
      return;
    }



    let model:any={};
    if (refno!='') model.ReferenceNumber= refno.split(/\s+/).join(',');;
    if (accountno!='')  model.AccountNumber= accountno.split(/\s+/).join(',');;
    if (idd!='')   model.IDD= idd.split(/\s+/).join(',');;
     
    
    
    
    this.loading=true;
   
    this.payoutService.GetStatus(model).subscribe(
      data => {
        this.pendingRefList = data;
        this.loading=false;
      },
      error => {
        console.error('Error fetching pending count', error);
      }
    );
  
  }
  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
}

clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
}
exportToExcel() {
  const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
  const uniqueFilename = `Orders_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(this.pendingRefList, uniqueFilename);
}



}
