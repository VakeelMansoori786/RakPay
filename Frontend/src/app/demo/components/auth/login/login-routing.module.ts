import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LoginComponent } from './login.component';
import { ChangePasswordComponent } from './change-password/change-password.component';

@NgModule({
    imports: [RouterModule.forChild([
        { path: '', component: LoginComponent },
        { path: 'change-password', component: ChangePasswordComponent }
    ])],
    exports: [RouterModule]
})
export class LoginRoutingModule { }
