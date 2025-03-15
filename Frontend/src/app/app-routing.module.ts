import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { NotfoundComponent } from './demo/components/notfound/notfound.component';
import { AppLayoutComponent } from "./layout/app.layout.component";
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { SchedularsComponent } from './paypark/payout/schedulars/schedulars.component';
import { AuthGuard } from './paypark/shared/guard/auth.guard';
import { AuthInterceptor } from './paypark/shared/interceptor/auth.interceptor';

@NgModule({
    imports: [
        RouterModule.forRoot([
            {
                path: '',
                component: AppLayoutComponent,
                canActivate: [AuthGuard], // Applying AuthGuard to the main layout component
                children: [
                //  { path: '', loadChildren: () => import('./demo/components/dashboard/dashboard.module').then(m => m.DashboardModule) },
                 { path: '', loadChildren: () => import('./paypark/dashboard/dashboard.module').then(m => m.DashboardModule) },
                  { path: 'payout', loadChildren: () => import('./paypark/payout/payout.module').then(m => m.PayoutModule) },
                  { path: 'mis', loadChildren: () => import('./paypark/mis/mis.module').then(m => m.MisModule) },
                  { path: 'account', loadChildren: () => import('./paypark/account/account.module').then(m => m.AccountModule) },
                  { path: 'Administrator', loadChildren: () => import('./paypark/administrator/administrator.module').then(m => m.AdministratorModule) },
                      { path: 'utilities', loadChildren: () => import('./demo/components/utilities/utilities.module').then(m => m.UtilitiesModule) },
                  { path: 'documentation', loadChildren: () => import('./demo/components/documentation/documentation.module').then(m => m.DocumentationModule) },
                  { path: 'blocks', loadChildren: () => import('./demo/components/primeblocks/primeblocks.module').then(m => m.PrimeBlocksModule) },
                  { path: 'pages', loadChildren: () => import('./demo/components/pages/pages.module').then(m => m.PagesModule) }
               
                ]
              },
            { path: 'auth', loadChildren: () => import('./demo/components/auth/auth.module').then(m => m.AuthModule) },
                { path: 'notfound', component: NotfoundComponent },
                { path: 'schedulars', component: SchedularsComponent, canActivate: [AuthGuard] },
            { path: '**', redirectTo: '/notfound' },
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule],
    providers: [
        AuthGuard, // Provide AuthGuard
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthInterceptor,
          multi: true,
        },
      ],
})
export class AppRoutingModule {
}
