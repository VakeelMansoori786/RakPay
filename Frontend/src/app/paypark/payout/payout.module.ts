import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartModule } from 'primeng/chart';
import { MenuModule } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { StyleClassModule } from 'primeng/styleclass';
import { PanelMenuModule } from 'primeng/panelmenu';
import { PayoutRoutingModule } from './payout-routing.module';
import { DropdownModule } from 'primeng/dropdown';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { CalendarModule } from 'primeng/calendar';
import { WorkComponent } from './work/work.component';
import { InputNumber, InputNumberModule } from 'primeng/inputnumber';
import { CountComponent } from './count/count.component';
import { AllocationComponent } from './allocation/allocation.component';
import { DeallocationComponent } from './deallocation/deallocation.component';
import { SchedularCountComponent } from './schedular-count/schedular-count.component';
import { DateWiseComponent } from './date-wise/date-wise.component';
import { ReferenceStatusComponent } from './reference-status/reference-status.component';
import { OrdersComponent } from './orders/orders.component';
import { MasterTransactionComponent } from './master-transaction/master-transaction.component';
import { FloxyNewComponent } from './floxy-new/floxy-new.component';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { TabViewModule } from 'primeng/tabview';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PopayBellComponent } from './popay-bell/popay-bell.component';
import { PopayPop1Component } from './popay-pop1/popay-pop1.component';
import { PopayPhonepeComponent } from './popay-phonepe/popay-phonepe.component';
import { PopayPrefundComponent } from './popay-prefund/popay-prefund.component';
import { MeritComponent } from './merit/merit.component';
import { WpayComponent } from './wpay/wpay.component';
import { IndianCurrencyPipe } from '../shared/indian-currency.pipe';
import { MultiSelectModule } from 'primeng/multiselect';
import { ClientWiseComponent } from './client-wise/client-wise.component';
import { WebhookLogComponent } from './webhook-log/webhook-log.component';
import { SplitterModule } from 'primeng/splitter';
import { SchedularsComponent } from './schedulars/schedulars.component';
import { TappayStatusCheckComponent } from './tappay-status-check/tappay-status-check.component';
import { PopayStatusCheckComponent } from './popay-status-check/popay-status-check.component';
import { TappayComponent } from './tappay/tappay.component';
import { WpayStatusCheckComponent } from './wpay-status-check/wpay-status-check.component';
import { SharedModule } from '../shared/shared.module';


@NgModule({

  declarations: [
    WorkComponent,
    CountComponent,
    AllocationComponent,
    DeallocationComponent,
    SchedularCountComponent,
    DateWiseComponent,
    ReferenceStatusComponent,
    OrdersComponent,
    MasterTransactionComponent,
    FloxyNewComponent,
    PopayBellComponent,
    PopayPop1Component,
    PopayPhonepeComponent,
    PopayPrefundComponent,
    MeritComponent,
    WpayComponent,
    ClientWiseComponent,
    WebhookLogComponent,
    SchedularsComponent,
    TappayStatusCheckComponent,
    PopayStatusCheckComponent,
    TappayComponent,
    WpayStatusCheckComponent,
  ],
  imports: [
         CommonModule,
         FormsModule,
         MultiSelectModule,
         ChartModule,
         MenuModule,
         TableModule,
         StyleClassModule,
         PanelMenuModule,
         ButtonModule,
         DropdownModule,
         PayoutRoutingModule,
         SkeletonModule,
         InputTextModule,
         DialogModule,
         InputNumberModule ,
                 ToastModule,
                 CalendarModule ,
                 ButtonModule,
                    TabViewModule,
                 AccordionModule,
                 PanelModule,
                 ConfirmDialogModule,
                 SplitterModule,
                 SharedModule
                  
     ],
     providers: [ConfirmationService, MessageService,IndianCurrencyPipe]
     
})
export class PayoutModule { }
