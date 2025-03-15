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
  selector: 'app-schedulars',
  templateUrl: './schedulars.component.html',
  styleUrls: ['./schedulars.component.scss'],
      providers: [MessageService,ConfirmationService]
})
export class SchedularsComponent {
Id:any='0'
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private apiService:APIService,
      private service: MessageService
      ) { }

      ngOnInit() {
        
        if (this.route.snapshot.paramMap.get('id')) {
          this.Id= atob(this.route.snapshot.paramMap.get('id')!);
       
         }
      }

}
