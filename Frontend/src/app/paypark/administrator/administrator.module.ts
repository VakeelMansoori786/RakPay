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
import { AdministratorRoutingModule } from './administrator-routing.module';
import { PgAllocationComponent } from './pg-allocation/pg-allocation.component';
import { AmountGRTComponent } from './amount-grt/amount-grt.component';
import { CycleComponent } from './cycle/cycle.component';
import { CycleLRamtComponent } from './cycle-lramt/cycle-lramt.component';
import { MultiPGComponent } from './multi-pg/multi-pg.component';
import { InputNumberModule } from 'primeng/inputnumber';



@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ChartModule,
        MenuModule,
        TableModule,
        StyleClassModule,
        PanelMenuModule,
        ReactiveFormsModule,
        ButtonModule,
        DropdownModule,
        AdministratorRoutingModule,
        SkeletonModule,
        InputTextModule,
        DialogModule,
        InputNumberModule ,
                ToastModule,
                CalendarModule 
    ],
    declarations: [
    PgAllocationComponent,
    AmountGRTComponent,
    CycleComponent,
    CycleLRamtComponent,
    MultiPGComponent
  ]
})
export class AdministratorModule { }
