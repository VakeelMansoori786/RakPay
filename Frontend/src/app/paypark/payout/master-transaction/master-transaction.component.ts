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
import { PayinService } from '../../services/payin.service';

@Component({
  selector: 'app-master-transaction',
  templateUrl: './master-transaction.component.html',
  styleUrls: ['./master-transaction.component.scss']
})
export class MasterTransactionComponent {
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild('dt') dt!: Table;
  loading=false;
  mainList:any;
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private payinService:PayinService,
      private cd: ChangeDetectorRef,
      private apiService:APIService,
      private service: MessageService, public layoutService: LayoutService
      ) { }
      ngOnInit() {}


      GetMasterTransaction(utr:any) {
    if(utr=='') return;
   
    this.loading=true;
   
    this.payinService.GetMasterTransaction(utr).subscribe(
      data => {
        this.mainList = data;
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
  const uniqueFilename = `MasterTransaction_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(this.mainList, uniqueFilename);
}
}

