import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api'
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-popay-phonepe',
  templateUrl: './popay-phonepe.component.html',
  styleUrls: ['./popay-phonepe.component.scss']
})
export class PopayPhonepeComponent {
  messages: any = [];
  state='';
  constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('popayPhonepeHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
   
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('POPAYPHONEPE');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('POPAYPHONEPE');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('POPAYPHONEPE');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('POPAYPHONEPE');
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