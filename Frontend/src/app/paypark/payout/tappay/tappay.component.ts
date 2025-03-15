import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';

import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-tappay',
  templateUrl: './tappay.component.html',
  styleUrls: ['./tappay.component.scss']
})
export class TappayComponent  {
  messages: any = [];
  state='';
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;

    constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('tappayHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('TAPPAY');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('TAPPAY');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('TAPPAY');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('TAPPAY');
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
