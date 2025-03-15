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
import { PayoutLiveService } from '../../services/signalR/payout-live.service';


@Component({
  selector: 'app-work',
  templateUrl: './work.component.html',
  styleUrls: ['./work.component.scss'],
    providers: [MessageService,ConfirmationService]
})
export class WorkComponent {
  to_date: any;
loading=false;
visible:any=[false, false, false, false, false, false, false, false, false];
floxyData:any=[];
floxyStatus='';
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private payoutService:PayoutService,
      private cd: ChangeDetectorRef,
      private apiService:APIService,
      private service: MessageService, public layoutService: LayoutService,
      private payoutLiveService: PayoutLiveService
      
      ) { }
      ngOnInit() {
        
        this.payoutLiveService.floxyData$.subscribe(data => {
          
          if (data) {
            this.floxyData.push(data);
          }
        });


      }
  
FloxyPayStart(){
  this.payoutService.FloxyNewPayout().subscribe((data:any) => {
      this.floxyStatus='start'
  })
}
action(name:any,type:any){

  if(type=='floxynew'){
    if(name=='pause'){
      this.payoutLiveService.startProcessing();
    }
    if(name=='stop'){
      this.payoutLiveService.startProcessing();
    }
    if(name=='resume'){
      this.payoutLiveService.startProcessing();
    }
  }
}
startPayout() {
  
}

stopPayout() {
  this.payoutLiveService.stopProcessing();
}

  show(n:any){
    
    this.visible[n]=true;
  }

}
