import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardComponent } from './dashboard.component';
import { ChartModule } from 'primeng/chart';
import { MenuModule } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { StyleClassModule } from 'primeng/styleclass';
import { PanelMenuModule } from 'primeng/panelmenu';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DropdownModule } from 'primeng/dropdown';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { PayInComponent } from './pay-in/pay-in.component';
import { RushComponent } from './rush/rush.component';
import { TodaySuccessComponent } from './today-success/today-success.component';
import { CalendarModule } from 'primeng/calendar';
import { TagModule } from 'primeng/tag';
import { ConfirmationService, MessageService } from 'primeng/api';
import { IndianCurrencyPipe } from '../shared/indian-currency.pipe';
import { SharedModule } from '../shared/shared.module';


@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ChartModule,
        MenuModule,
        TableModule,
        StyleClassModule,
        PanelMenuModule,
        ButtonModule,
        DropdownModule,
        DashboardRoutingModule,
        SkeletonModule,
        InputTextModule,
        DialogModule,
                ToastModule,
                CalendarModule,
                TagModule,
                SharedModule  
    ],
    providers: [ConfirmationService, MessageService,IndianCurrencyPipe],
    declarations: [DashboardComponent, PayInComponent, RushComponent, TodaySuccessComponent]
})
export class DashboardModule { }