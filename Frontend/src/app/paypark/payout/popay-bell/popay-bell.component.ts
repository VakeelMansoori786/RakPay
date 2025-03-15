import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-popay-bell',
  templateUrl: './popay-bell.component.html',
  styleUrls: ['./popay-bell.component.scss']
})
export class PopayBellComponent{
  messages: any = [];
  state='';
  constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('popayBellHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('POPAYBELL');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('POPAYBELL');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('POPAYBELL');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('POPAYBELL');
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

