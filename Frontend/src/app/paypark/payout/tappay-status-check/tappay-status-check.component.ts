import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';

import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-tappay-status-check',
  templateUrl: './tappay-status-check.component.html',
  styleUrls: ['./tappay-status-check.component.scss']
})
export class TappayStatusCheckComponent  {
  messages: any = [];
  state='';
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;

    constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('tappayStatusCheckHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('TAPPAYSTATUSCHECK');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('TAPPAYSTATUSCHECK');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('TAPPAYSTATUSCHECK');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('TAPPAYSTATUSCHECK');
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
