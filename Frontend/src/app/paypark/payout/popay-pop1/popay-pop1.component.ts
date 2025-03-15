import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-popay-pop1',
  templateUrl: './popay-pop1.component.html',
  styleUrls: ['./popay-pop1.component.scss']
})
export class PopayPop1Component {
  messages: any = [];
  state='';
    constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('popayPop1Hub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('POPAYPOP1');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('POPAYPOP1');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('POPAYPOP1');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('POPAYPOP1');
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
