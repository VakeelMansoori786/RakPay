import { Component, ElementRef, ViewChild } from '@angular/core';
import { SignalRService } from '../../services/signalR/signal-r.service';
import { MessageService } from 'primeng/api';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-floxy-new',
  templateUrl: './floxy-new.component.html',
  styleUrls: ['./floxy-new.component.scss']
})
export class FloxyNewComponent {
  messages: any = [];
  state='';
  constructor(private signalRService: SignalRService, private messageService: MessageService,private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.signalRService.startConnection('floxyNewHub');
    this.signalRService.addProcessStatusListener((message: string) => {
      this.messages.push(this.sanitizer.bypassSecurityTrustHtml(message));
      this.scrollToBottom();
    });
  }

  startProcess() {
    this.state='Running';
    this.signalRService.startProcessAPI('FLOXYNEW');
   
  }

  pauseProcess() {
    this.state='Paused';
    this.signalRService.pauseProcessAPI('FLOXYNEW');

  }

  resumeProcess() {
    this.state='Running';
    this.signalRService.resumeProcessAPI('FLOXYNEW');
  }

  stopProcess() {
    this.state='Stopped';
    this.signalRService.stopProcessAPI('FLOXYNEW');
  }
  
parseItem(item: string): string {
  try {
    // Match placeholders like {ShowReason} in the string
    return item.replace(/{(.*?)}/g, (match, content) => {
      // Try to parse content as JSON
      try {
        const parsed = JSON.parse(content);
        return `<pre>${JSON.stringify(parsed, null, 2)}</pre>`; // Format JSON nicely
      } catch {
        return match; // If not JSON, return the original match
      }
    });
  } catch (e) {
    return item; // If any error occurs, return the original item
  }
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
