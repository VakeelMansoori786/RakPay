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
  selector: 'app-client-wise',
  templateUrl: './client-wise.component.html',
  styleUrls: ['./client-wise.component.scss']
})
export class ClientWiseComponent  {
  @ViewChild('filter') filter!: ElementRef;

loading=false;
clientwiseList:any;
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
 
}

GetClientWise(){
  this.loading=true;
  this.payoutService.GetClientWise().subscribe((data:any) => {
   
this.clientwiseList=data;
this.loading=false;

  })
  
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
  const uniqueFilename = `Clientwise_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(this.clientwiseList, uniqueFilename);
}
}
