import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ChartModule } from 'primeng/chart';
import { MenuModule } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { StyleClassModule } from 'primeng/styleclass';
import { PanelMenuModule } from 'primeng/panelmenu';
import { MisRoutingModule } from './mis-routing.module';
import { DropdownModule } from 'primeng/dropdown';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { CalendarModule } from 'primeng/calendar';
import { ReportComponent } from './report/report.component';
import { TransactionComponent } from './transaction/transaction.component';
import { WithdrawalComponent } from './withdrawal/withdrawal.component';
import { FileUploadModule } from 'primeng/fileupload';
import { TabViewModule } from 'primeng/tabview';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { PayinReconcilReportComponent } from './payin-reconcile-report/payin-reconcile-report.component';
import { PayinReconcileReportListComponent } from './payin-reconcile-report-list/payin-reconcile-report-list.component';
import { PayinReconcileListComponent } from './payin-reconcile-list/payin-reconcile-list.component';
import { QueryComponent } from './query/query.component';
import { HotTableModule } from '@handsontable/angular';

import { registerAllModules } from 'handsontable/registry';
import { PayinReconcileComponent } from './payin-reconcile/payin-reconcile.component';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TagModule } from 'primeng/tag';
registerAllModules();
@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ChartModule,
        MenuModule,
        TableModule,
        StyleClassModule,
        PanelMenuModule,
        ButtonModule,
        DropdownModule,
        MisRoutingModule,
        SkeletonModule,
        InputTextModule,
        DialogModule,
        FileUploadModule ,
                ToastModule,
                CalendarModule,
                                    TabViewModule,
                                 AccordionModule,
                                 PanelModule, HotTableModule,
                                 ConfirmDialogModule,
                                 TagModule 
    ],
    declarations: [ReportComponent,TransactionComponent,WithdrawalComponent, PayinReconcileComponent, PayinReconcilReportComponent, PayinReconcileReportListComponent, PayinReconcileListComponent, QueryComponent]
})
export class MisModule { }