import { OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';
import { LocalStoreService } from '../paypark/services/local-store.service';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[] = [];

    constructor(public layoutService: LayoutService,
        private ls:LocalStoreService) { }

    ngOnInit() {
debugger
      let menuData=this.ls.getItem('menu');

    if(menuData){
        this.model = menuData
        .filter(menu => menu.parent_menu_id === 0) // Filter top-level menus
        .map(parent => {
            return {
                label: parent.page_name,
                items: menuData
                    .filter(menu => menu.parent_menu_id === parent.menu_id) // Find child menus
                    .map(child => {
                        return {
                            label: child.page_name,
                            icon: child.icon, // Example icon, adjust as needed
                            routerLink: [child.url]
                        };
                    })
            };
        });  
    }
        // this.model = [
        //     {
        //         label: 'Dashboard',
        //         items: [
        //             { label: 'Dashboard', icon: 'pi pi-home', routerLink: ['/'] }
        //         ]
        //     },
        //     {
        //         label: 'Operation',
        //         items: [
        //             { label: 'Transaction', icon: 'pi pi-database', routerLink: ['/mis/transaction'] },
        //             { label: 'Withdrawals', icon: 'pi pi-arrow-down', routerLink: ['/mis/withdrawal'] },
        //             { label: 'Reports', icon: 'pi pi-chart-line', routerLink: ['/mis/report'] }
        //         ]
        //     },
        //     {
        //         label: 'Super Admin',
        //         items: [
        //             { label: 'Client On Board', icon: 'pi pi-user-plus', routerLink: ['/ClientOnBoard/OnBoard/Create'] },
        //             { label: 'Manual Fund Settlement', icon: 'pi pi-wallet', routerLink: ['/Administrator/FundSettelment/Create'] },
        //             { label: 'Payout', icon: 'pi pi-dollar', routerLink: ['/Administrator/PG/PayoutRequest'] },
        //             { label: 'Create Fund Transfer Log', icon: 'pi pi-exchange', routerLink: ['/Administrator/PayoutAccountTransfer/Create'] },
        //             { label: 'Transfer (MID to MID)', icon: 'pi pi-sync', routerLink: ['/Transfer/MidtoMidTransfer/Create'] },
        //             { label: 'AddOn Fund', icon: 'pi pi-plus-circle', routerLink: ['/Transfer/AddOnFund/Create'] },
        //             { label: 'Commission Report', icon: 'pi pi-file', routerLink: ['/Reports/CommissionReport/Index'] },
        //             { label: 'RTGS Payout', icon: 'pi pi-credit-card', routerLink: ['/Administrator/PG/Payout_RTGS'] }
        //         ]
        //     },
        //     {
        //         label: 'PG Allocation Manager',
        //         items: [
        //             { label: 'PG Allocation', icon: 'pi pi-sitemap', routerLink: ['/Administrator/PayinManager'] },
        //             { label: 'Amount GRT', icon: 'pi pi-calculator', routerLink: ['/Administrator/AmountGRT'] },
        //             { label: 'Cycle', icon: 'pi pi-sync', routerLink: ['/Administrator/Cycle'] },
        //             { label: 'Cycle L and R Amt', icon: 'pi pi-sliders-h', routerLink: ['/Administrator/Cycle_L_and_R_Amt'] },
        //             { label: 'Multi PG Run', icon: 'pi pi-cogs', routerLink: ['/Administrator/multi-pg-run'] }
        //         ]
        //     },
        //     {
        //         label: 'Administrator',
        //         items: [
        //             { label: 'Multi PG Run', icon: 'pi pi-cogs', routerLink: ['/Administrator/multi-pg-run'] },
        //             { label: 'Manual Status Push', icon: 'pi pi-upload', routerLink: ['/Administrator/ManualPushGpay/Create'] },
        //             { label: 'Transactions Log', icon: 'pi pi-list', routerLink: ['/Administrator/TransactionLog/Index'] },
        //             { label: 'Manual Deposit Request', icon: 'pi pi-wallet', routerLink: ['/Administrator/ManualDepositRequest/Index'] },
        //             { label: 'Rush P2P Request', icon: 'pi pi-users', routerLink: ['/Administrator/P2PDepositRequest/Index'] },
        //             { label: 'Rush USDT Request', icon: 'pi pi-dollar', routerLink: ['/Administrator/usdt/Index'] }
        //         ]
        //     },
        //     {
        //         label: 'Payout',
        //         items: [
        //             { label: 'Work', icon: 'pi pi-briefcase', routerLink: ['/payout'] },
        //             { label: 'Schedular 1', icon: 'pi pi-calendar', routerLink: ['/schedulars'] },
        //             { label: 'Schedular 2', icon: 'pi pi-calendar', routerLink: ['/schedulars', { id: btoa('1') }] },
        //             { label: 'Status Check', icon: 'pi pi-check', routerLink: ['/schedulars', { id: btoa('3') }] }
        //         ]
        //     },
        //     {
        //         label: 'MIS',
        //         items: [
        //             { label: 'Payin Reconcile', icon: 'pi pi-upload', routerLink: ['/mis/payin-reconcile-list'] },
        //             { label: 'Payin Reconcile Report', icon: 'pi pi-file', routerLink: ['/mis/payin-reconcile-report-list'] },
        //             { label: 'Query', icon: 'pi pi-search', routerLink: ['/mis/query'] }
        //         ]
        //     },
        //     {
        //         label: 'Account',
        //         items: [
        //             { label: 'Account Transfer', icon: 'pi pi-money-bill', routerLink: ['/account/amount-transfer-list'] }
        //         ]
        //     }
        // ];
    }


        
    }

