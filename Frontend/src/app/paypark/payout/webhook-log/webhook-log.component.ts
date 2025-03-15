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
  selector: 'app-webhook-log',
  templateUrl: './webhook-log.component.html',
  styleUrls: ['./webhook-log.component.scss']
})
export class WebhookLogComponent {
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

      messages: any[] = []; // Ensure it's an array
      state = '';
      intervalId: any;
      
      ngOnInit() {
        // Any initial setup, if needed
      }
      
      startWebhookLogCheck() {
        // Avoid starting multiple intervals
        if (this.state === 'Start' && !this.intervalId) {
          this.intervalId = setInterval(() => {
            this.payoutService.GetWebhookpushLog(2).subscribe((data: any) => {
              data.forEach((item: any) => {
                const exists = this.messages.some((message: any) => message.id === item.id);
                if (!exists) {
                  this.messages.push(item);
                  this.scrollToBottom()
                }
              });
            });
          }, 500); // Runs every 2 seconds
        }
      }
      
      stopProcess() {
        if (this.intervalId) {
          this.state = 'Stopped';
          clearInterval(this.intervalId); // Stop the interval
          this.intervalId = null; // Clear the reference
        }
      }
      
      startProcess() {
        this.state = 'Start';
        this.messages=[];
        this.startWebhookLogCheck();
      }
      
      @ViewChild('messageContainer') messageContainer!: ElementRef;

 
      
      scrollToBottom() {
        setTimeout(() => {
          if (this.messageContainer) {
            this.messageContainer.nativeElement.scrollTop =
              this.messageContainer.nativeElement.scrollHeight;
          }
        }, 100);
      }
    
}
