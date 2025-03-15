import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ChartModule } from 'primeng/chart';
import { MenuModule } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { StyleClassModule } from 'primeng/styleclass';
import { PanelMenuModule } from 'primeng/panelmenu';
import { DropdownModule } from 'primeng/dropdown';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { CalendarModule } from 'primeng/calendar';
import { MultiSelectModule } from 'primeng/multiselect';
import { InputNumberModule } from 'primeng/inputnumber';
import { TabViewModule } from 'primeng/tabview';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SplitterModule } from 'primeng/splitter';
import { AmountTransferComponent } from './amount-transfer/amount-transfer.component';
import { AccountRoutingModule } from './account-routing.module';

import { ConfirmationService, MessageService } from 'primeng/api';
import { AmountTransferListComponent } from './amount-transfer-list/amount-transfer-list.component';
import { IndianCurrencyPipe } from '../shared/indian-currency.pipe';
import { SharedModule } from '../shared/shared.module';


@NgModule({
  declarations: [AmountTransferComponent, AmountTransferListComponent],
 imports: [
          CommonModule,
          FormsModule,
          ReactiveFormsModule,
          MultiSelectModule,
          ChartModule,
          MenuModule,
          TableModule,
          StyleClassModule,
          PanelMenuModule,
          ButtonModule,
          DropdownModule,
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
                  AccountRoutingModule,
                  SharedModule 
                   
      ],
      providers: [ConfirmationService, MessageService]
})
export class AccountModule { }
