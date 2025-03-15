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
  selector: 'app-schedular-count',
  templateUrl: './schedular-count.component.html',
  styleUrls: ['./schedular-count.component.scss'],
      providers: [MessageService,ConfirmationService]
})
export class SchedularCountComponent implements OnInit{
  @ViewChild('filter') filter!: ElementRef;
  loading=false;
  pendingList:any;
  pgList:any;
  selectedPG:any;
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
          
      this.pgList=data.filter(x=>x.Text.toUpperCase() !='RUSH');
        })
      }
  GetPendingCount() {
  
    if (!this.selectedPG || this.selectedPG.length==0) {
      
      this.selectedPG=this.pgList;
    }
    
    
    this.loading=true;
    const model={
      Udf2: this.selectedPG.map(item => item.Text).join(", ")
    }
    this.payoutService.GetPendingCount(model).subscribe(
      data => {
        this.pendingList = data;
        this.loading=false;
      },
      error => {
        console.error('Error fetching pending count', error);
      }
    );
  
  }
  
exportToExcel() {
  const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
  const uniqueFilename = `sc_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(this.pendingList, uniqueFilename);
}
}

