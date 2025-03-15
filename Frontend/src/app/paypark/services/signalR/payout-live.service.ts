import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PayoutLiveService {
  private hubConnection!: signalR.HubConnection;

  private floxyDataSubject = new BehaviorSubject<any>(null);
  floxyData$ = this.floxyDataSubject.asObservable();
  constructor() {this.startConnection(); }
private startConnection() {
    
    this.hubConnection = new signalR.HubConnectionBuilder().withUrl(`${baseApiUrl}/payoutHub`, {
        withCredentials: true // Enable credentials if needed (like cookies or headers)
      })
      .withAutomaticReconnect()
      .build();

      this.hubConnection
      .start()
      .then(() => console.log('SignalR Connected'))
      .catch(err => console.error('SignalR Error:', err));

    this.hubConnection.on('FloxyNew', (data: string) => {
      console.log('Received Dashboard Data:', data);
      this.floxyDataSubject.next(data);
    });
  }
  startProcessing() {
    this.hubConnection.invoke('StartProcessing')
      .catch(err => console.error('Error while starting processing: ' + err));
  }

  stopProcessing() {
    this.hubConnection.invoke('StopProcessing')
      .catch(err => console.error('Error while stopping processing: ' + err));
  }

  // To receive messages
  listenToProcessingMessages() {
    this.hubConnection.on('FloxyNew', (message: string) => {
      this.floxyDataSubject.next(message);
    });
  }
}
