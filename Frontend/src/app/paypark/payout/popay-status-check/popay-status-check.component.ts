import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';


@Component({
  selector: 'app-popay-status-check',
  templateUrl: './popay-status-check.component.html',
  styleUrls: ['./popay-status-check.component.scss']
})
export class PopayStatusCheckComponent {
  messages: any = [];
  state='';
    constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('popayStatusCheckHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('POPAYSTATUSCHECK');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('POPAYSTATUSCHECK');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('POPAYSTATUSCHECK');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('POPAYSTATUSCHECK');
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
