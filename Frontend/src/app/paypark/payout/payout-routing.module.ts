import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { WorkComponent } from './work/work.component';
import { FloxyNewComponent } from './floxy-new/floxy-new.component';
import { AuthGuard } from '../shared/guard/auth.guard';

@NgModule({
    imports: [RouterModule.forChild([
         { path: '', component: WorkComponent, canActivate: [AuthGuard] },
         { path: 'floxy-new', component: FloxyNewComponent, canActivate: [AuthGuard] }
    ])],
    exports: [RouterModule]
})
export class PayoutRoutingModule { }
