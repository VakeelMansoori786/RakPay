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
  selector: 'app-payin-reconcile-list',
  templateUrl: './payin-reconcile-list.component.html',
  styleUrls: ['./payin-reconcile-list.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class PayinReconcileListComponent  {

  @ViewChild('filter') filter!: ElementRef;
  
  loading = false;
  mainList:any;
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private cd: ChangeDetectorRef,
      private misService:MisService,
      private apiService:APIService,
      private service: MessageService
      
      ) { }
    ngOnInit() {
      this.GetReconcilePayinList(); 
    }
    GetReconcilePayinList(){
      this.loading=true;
      this.misService.GetReconcilePayinList().subscribe((data:any) => {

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
    this.router.navigate(['/mis/payin-reconcile',{ id: btoa(id) },]);
  
  }
  Add(){
    this.router.navigate(['/mis/payin-reconcile']);
  }
}
