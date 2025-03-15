import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-merit',
  templateUrl: './merit.component.html',
  styleUrls: ['./merit.component.scss']
})
export class MeritComponent {
  messages: any = [];
  state='';
  constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('meritHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('MERIT');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('MERIT');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('MERIT');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('MERIT');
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

