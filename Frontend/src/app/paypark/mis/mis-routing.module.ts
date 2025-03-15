import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ReportComponent } from './report/report.component';
import { TransactionComponent } from './transaction/transaction.component';
import { WithdrawalComponent } from './withdrawal/withdrawal.component';
import { PayinReconcilReportComponent } from './payin-reconcile-report/payin-reconcile-report.component';
import { PayinReconcileReportListComponent } from './payin-reconcile-report-list/payin-reconcile-report-list.component';
import { PayinReconcileListComponent } from './payin-reconcile-list/payin-reconcile-list.component';
import { QueryComponent } from './query/query.component';
import { PayinReconcileComponent } from './payin-reconcile/payin-reconcile.component';
import { AuthGuard } from '../shared/guard/auth.guard';

@NgModule({
    imports: [RouterModule.forChild([
        { path: 'report', component: ReportComponent },
        { path: 'transaction', component: TransactionComponent , canActivate: [AuthGuard]},
        { path: 'payin-reconcile', component: PayinReconcileComponent , canActivate: [AuthGuard]},
        { path: 'payin-reconcile-list', component: PayinReconcileListComponent , canActivate: [AuthGuard]},
        { path: 'payin-reconcile-report', component: PayinReconcilReportComponent },
        { path: 'payin-reconcile-report-list', component: PayinReconcileReportListComponent, canActivate: [AuthGuard] },
        { path: 'withdrawal', component: WithdrawalComponent , canActivate: [AuthGuard]},
        { path: 'query', component: QueryComponent, canActivate: [AuthGuard] }
    ])],
    exports: [RouterModule]
})
export class MisRoutingModule { }
