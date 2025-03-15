import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { LocalStoreService } from '../../services/local-store.service';
import { APIService } from '../../services/api.service';

@Component({
  selector: 'app-rush',
  templateUrl: './rush.component.html',
  styleUrls: ['./rush.component.scss'],
  providers: [MessageService,ConfirmationService],
})
export class RushComponent implements OnInit {
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  mainList:any;
  reporttype='';
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private apiService:APIService,
      private cd: ChangeDetectorRef,
      private service: MessageService
      ){}
      ngOnInit() {
this.GetRushReport('');
      }

      GetRushReport(reporttype:any){
        this.loading=true;
        
            this.apiService.GetRushReport(reporttype).subscribe((data:any) => {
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
}
