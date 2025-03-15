import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { baseApiUrl } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection: signalR.HubConnection;  // Replace with your server URL

  constructor(
       private httpClient:HttpClient) { }

  public startConnection(hubName: string): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${baseApiUrl}/${hubName}`)
      .build();

    this.hubConnection
      .start()
      .then(() => console.log(`${hubName} Hub Connection Started`))
      .catch(err => console.log('Error while starting connection: ' + err));
  }

  public addProcessStatusListener(callback: (message: string) => void): void {
    this.hubConnection.on('ProcessStatus', (message: string) => {
      console.log(message)
      callback(message);
    });
  }

  public startProcess(): void {
    this.hubConnection.invoke('StartProcess')
      .catch(err => console.log(err));
  }

  public pauseProcess(): void {
    this.hubConnection.invoke('PauseProcess')
      .catch(err => console.log(err));
  }

  public resumeProcess(): void {
    this.hubConnection.invoke('ResumeProcess')
      .catch(err => console.log(err));
  }

  public stopProcess(): void {
    this.hubConnection.invoke('StopProcess')
      .catch(err => console.log(err));
  }

  startProcessAPI(type:any) {
    this.httpClient.get(`${baseApiUrl}/api/Process/start/${type}`, {}).subscribe(response => {
      console.log(response);
    });
  }

  pauseProcessAPI(type:any) {
    this.httpClient.get(`${baseApiUrl}/api/Process/pause/${type}`, {}).subscribe(response => {
      console.log(response);
    });
  }

  resumeProcessAPI(type:any) {
    this.httpClient.get(`${baseApiUrl}/api/Process/resume/${type}`, {}).subscribe(response => {
      console.log(response);
    });
  }

  stopProcessAPI(type:any) {
    this.httpClient.get(`${baseApiUrl}/api/Process/stop/${type}`, {}).subscribe(response => {
      console.log(response);
    });
  }
}
