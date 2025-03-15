import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AmountTransferComponent } from './amount-transfer/amount-transfer.component';
import { AmountTransferListComponent } from './amount-transfer-list/amount-transfer-list.component';
import { AuthGuard } from '../shared/guard/auth.guard';

@NgModule({
    imports: [RouterModule.forChild([
         { path: 'amount-transfer', component: AmountTransferComponent, canActivate: [AuthGuard] },
         { path: 'amount-transfer-list', component: AmountTransferListComponent , canActivate: [AuthGuard]}
    ])],
    exports: [RouterModule]
})
export class AccountRoutingModule { }
