import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-wpay-status-check',
  templateUrl: './wpay-status-check.component.html',
  styleUrls: ['./wpay-status-check.component.scss']
})
export class WpayStatusCheckComponent {
  messages: any = [];
  state='';
  constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('wpayStatusCheckHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('WPAYSTATUSCHECK');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('WPAYSTATUSCHECK');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('WPAYSTATUSCHECK');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('WPAYSTATUSCHECK');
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

