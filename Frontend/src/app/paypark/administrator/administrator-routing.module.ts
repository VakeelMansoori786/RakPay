import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CycleLRamtComponent } from './cycle-lramt/cycle-lramt.component';
import { CycleComponent } from './cycle/cycle.component';
import { AmountGRTComponent } from './amount-grt/amount-grt.component';
import { PgAllocationComponent } from './pg-allocation/pg-allocation.component';
import { MultiPGComponent } from './multi-pg/multi-pg.component';
import { AuthGuard } from '../shared/guard/auth.guard';

@NgModule({
    imports: [RouterModule.forChild([
        { path: 'pg-allocation', component: PgAllocationComponent, canActivate: [AuthGuard] },
        { path: 'amount-grt', component: AmountGRTComponent, canActivate: [AuthGuard] },
        { path: 'cycle', component: CycleComponent, canActivate: [AuthGuard] },
        { path: 'cycle-l-and-r-amt', component: CycleLRamtComponent, canActivate: [AuthGuard] },
        { path: 'multi-pg-run', component: MultiPGComponent, canActivate: [AuthGuard] },
    ])],
    exports: [RouterModule]
})
export class AdministratorRoutingModule { }
