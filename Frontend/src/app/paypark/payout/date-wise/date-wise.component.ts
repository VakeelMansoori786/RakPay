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
  selector: 'app-date-wise',
  templateUrl: './date-wise.component.html',
  styleUrls: ['./date-wise.component.scss'],
    providers: [MessageService,ConfirmationService]
})
export class DateWiseComponent {
  @ViewChild('filter') filter!: ElementRef;
  from_date: any;
  to_date: any;
loading=false;
pendingDateList:any;
totalCount: number = 0;
totalAmount: number = 0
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
  this.from_date=this.to_date = new Date();
}

GetPendingByDate() {
  debugger

    
    this.loading=true;
    const model={
      FromDate:this.apiService.formatDateToYYYYMMDD(this.from_date),
      ToDate:this.apiService.formatDateToYYYYMMDD(this.to_date)
    }
    this.payoutService.GetPendingByDate(model).subscribe((data:any) => {
   
        this.pendingDateList = data;
        this.totalCount = this.pendingDateList.reduce((sum, item) => sum + (item.count || 0), 0);
        this.totalAmount = this.pendingDateList.reduce((sum, item) => sum + (item.amount || 0), 0);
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
exportToExcel() {
  const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
  const uniqueFilename = `Datewise_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(this.pendingDateList, uniqueFilename);
}
}
