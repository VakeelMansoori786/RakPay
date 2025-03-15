import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-popay-prefund',
  templateUrl: './popay-prefund.component.html',
  styleUrls: ['./popay-prefund.component.scss']
})
export class PopayPrefundComponent  {
  messages: any = [];
  state='';
  constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('popayPrefundHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('POPAYPREFUND');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('POPAYPREFUND');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('POPAYPREFUND');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('POPAYPREFUND');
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
