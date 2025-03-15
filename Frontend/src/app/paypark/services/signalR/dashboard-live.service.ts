import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private hubConnection!: signalR.HubConnection;
  private dashboardDataSubject = new BehaviorSubject<any>(null);
  dashboardData$ = this.dashboardDataSubject.asObservable();
  constructor() {this.startConnection(); }

  private startConnection() {
    debugger
    this.hubConnection = new signalR.HubConnectionBuilder().withUrl(`${baseApiUrl}/dashboardHub`, {
        withCredentials: true // Enable credentials if needed (like cookies or headers)
      })
      .withAutomaticReconnect()
      .build();

     this.hubConnection.start().catch((err) => console.error('SignalR connection error: ', err));

    this.hubConnection.on('ReceiveLog', (message: string) => {
      console.log(message);
      // Handle the log message (e.g., display in UI)
    });
  }
}
