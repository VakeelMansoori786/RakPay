import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, RequiredValidator, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { APIService } from '../../services/api.service';
import { LocalStoreService } from '../../services/local-store.service';
import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-amount-transfer',
  templateUrl: './amount-transfer.component.html',
  styleUrls: ['./amount-transfer.component.scss']
})
export class AmountTransferComponent {

  loading = [false, false, false, false];
  visible: any = [false, false];
  mainForm: any;
  detailForm: any;
  bankForm: any;
  accountForm: any;
  mainList: any = {};
  Id = '0';
  dashboard: any = {}
  accountList: any = [];
  bankList: any;
  parkingAccountList: any = [];
  @ViewChild('filter') filter!: ElementRef;
  typeList = [
    { name: 'MANUAL', value: 'MANUAL' },
    { name: 'P2P', value: 'P2P' },
    { name: 'PARKING', value: 'PARKING' },
  ]
  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private ls: LocalStoreService,
    private cd: ChangeDetectorRef,
    private accountService: AccountService,
    private apiService: APIService,
    private service: MessageService

  ) { }
  ngOnInit() {
    this.mainForm = this.formBuilder.group({
      account_transfer_id: [0],
      date: [this.apiService.formatDateToYYYYMMDD(new Date())],
      current_wallet_balance: ['', Validators.required],
      opening_balance: ['', Validators.required],
      application_amount: ['', Validators.required],
      total_account_transfer_outside: ['0', Validators.required],
      total_account_transfer_popay_prefund: ['0', Validators.required],
      total_account_transfer_rishi: ['0', Validators.required],
      commission_rate: ['1.25', Validators.required],
    })
    this.detailForm = this.formBuilder.group({
      id: [0],
      type: [''],
      transfer_bank: ['', Validators.required],
      client: ['', Validators.required],
      account_id: ['', Validators.required],
      utr: ['', Validators.required],
      amount: ['', Validators.required],
      detail: ['', Validators.required],
    })
    this.bankForm = this.formBuilder.group({
      bank_id: [0],
      bank_name: ['', Validators.required]
    })
    this.accountForm = this.formBuilder.group({
      account_id: [0],
      company_name: ['', Validators.required],
      bank_id: ['', Validators.required],
      limit: ['', Validators.required],
      type: ['', Validators.required]
    })
    if (this.route.snapshot.paramMap.get('id')) {
      this.Id = atob(this.route.snapshot.paramMap.get('id')!);
      this.loadData();
    }
    else {
      this.GetAccountTransferTodayId();
    }



  }

  GetAccountTransferTodayId() {
    this.accountService.GetAccountTransferTodayId().subscribe((data: any) => {
      this.Id = data;
      this.loadData();
    });
  }


  loadData() {

    this.GetBankList();
    this.GetAccountList();
    this.GetCompleteAmount();
    this.GetAmountTransfer(true);

  }
  GetAmountTransfer(IsLoad: any) {
    if (this.Id != '0') {
      this.accountService.GetAmountTransfer(this.Id).subscribe((data: any) => {

        this.mainForm.patchValue({
          account_transfer_id: data[0].account_transfer_id,
          date: data[0].date.toString().split('T')[0],
          current_wallet_balance: data[0].current_wallet_balance,
          opening_balance: data[0].opening_balance,
          application_amount: data[0].application_amount,
          total_account_transfer_outside: data[0].total_account_transfer_outside,
          total_account_transfer_popay_prefund: data[0].total_account_transfer_popay_prefund,
          total_account_transfer_rishi: data[0].total_account_transfer_rishi,
          commission_rate: data[0].commission_rate,
        });
        this.Calculation();
        if (IsLoad) {
          this.GetAmountTransferOutside();
          this.GetAmountTransferPopayPrefund();
          this.GetAmountTransferRishi();
        }

      });
    }
  }

  SaveMain(model: any) {
    if (!this.mainForm.valid) {
      this.mainForm.markAllAsTouched();

      this.service.add({
        key: 'tst',
        severity: 'error',
        summary: 'Error',
        detail: 'There is no match data found'
      });
      return;

    }

    this.loading[0] = true;

    this.accountService.SaveAmountTransfer(model).subscribe((data: any) => {
      this.loading[0] = false;
      this.service.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: data[0].msg });
      this.Id = data[0].id
    });

  }

  SaveDetail(model: any, type: any) {
    if (!this.detailForm.valid) {
      this.detailForm.markAllAsTouched();

      this.service.add({
        key: 'tst',
        severity: 'error',
        summary: 'Error',
        detail: 'There is no match data found'
      });
      return;

    }
    this.loading[1] = true;
    model.type = type;
    model.account_transfer_id = this.Id;

    this.accountService.SaveAmountTransferDetail(model).subscribe((data: any) => {

      this.service.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: data[0].msg });
      this.detailForm.reset();
      if (type == 'account_transfer_rishi') {
        this.GetAmountTransferRishi();
      }
      else if (type == 'account_transfer_popay_prefund') {
        this.GetAmountTransferPopayPrefund();
        this.detailForm.patchValue({
          account_id: 'FLOXY'
        });
      }
      else if (type == 'account_transfer_outside') {
        this.GetAmountTransferOutside();
      }
      this.GetAmountTransfer(false);
      this.loading[1] = false;
    });

  }
  Calculation() {
    const {
      total_account_transfer_outside,
      commission_rate,
      application_amount,
      current_wallet_balance,
      opening_balance
    } = this.mainForm.value;

    // Convert values to numbers to avoid unexpected behavior
    const totalTransfer = Number(total_account_transfer_outside);
    const commissionRate = Number(commission_rate) / 100;
    const applicationAmount = Number(application_amount);
    const currentWalletBalance = Number(current_wallet_balance);
    const openingBalance = Number(opening_balance);

    // Perform calculations
    this.dashboard.prefund = totalTransfer;
    this.dashboard.commission = (totalTransfer * commissionRate).toFixed(2);  // Fixed to 2 decimals
    this.dashboard.netToUsed = (this.dashboard.prefund - parseFloat(this.dashboard.commission)).toFixed(2);  // Fixed to 2 decimals
    this.dashboard.application_amount = applicationAmount;
    this.dashboard.difference = (parseFloat(this.dashboard.netToUsed) - this.dashboard.application_amount).toFixed(2);  // Fixed to 2 decimals
    this.dashboard.current_wallet_balance = currentWalletBalance;
    this.dashboard.opening_balance = openingBalance;
    this.dashboard.net_difference = (currentWalletBalance - parseFloat(this.dashboard.difference) - openingBalance).toFixed(2);  // Fixed to 2 decimals
  }

  GetAmountTransferOutside() {

    if (this.Id != '0') {
      this.accountService.GetAmountTransferOutside(this.Id).subscribe((data: any) => {
        this.mainList.outside = data;


      })
    }
  }

  GetAmountTransferPopayPrefund() {

    if (this.Id != '0') {
      this.accountService.GetAmountTransferPopayPrefund(this.Id).subscribe((data: any) => {
        this.mainList.prefund = data;

      })
    }
  }
  GetAmountTransferRishi() {

    if (this.Id != '0') {
      this.accountService.GetAmountTransferRishi(this.Id).subscribe((data: any) => {
        this.mainList.rishi = data;

      })
    }
  }
  GetAccountList() {
    this.accountService.GetAccountList().subscribe((data: any) => {
      let add = {
        "account_id": null,
        "account_name": "➕ Add New",
        "type": "PARKING"
      }

      this.accountList = data;
      this.parkingAccountList = data.filter(x => x.type == 'PARKING');
      this.accountList = data.filter(x => x.type != 'PARKING');

      this.parkingAccountList.push(add);

    });
  }
  GetCompleteAmount() {
    if (this.Id == '0' || this.mainForm.value.application_amount == '0') {
      this.accountService.GetCompleteAmount().subscribe((data: any) => {
        this.mainForm.patchValue({
          application_amount: data
        });
      });
    }
  }

  exportToExcel(data: any) {
    debugger
    const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
    const uniqueFilename = `account_${timestamp}.xls`; // Append timestamp to the filename

    this.apiService.exportexcel(data, uniqueFilename);
  }

  onTabChange(event: any) {


    if (event.index == 1) {
      this.detailForm.patchValue({
        account_id: 'FLOXY'
      });
    }
    else {
      this.detailForm.patchValue({
        account_id: ''
      });
    }
  }
  show(n: any) {

    this.visible[n] = true;
  }
  GetBankList() {

    this.accountService.GetBankList().subscribe((data: any) => {
      this.bankList = data;
    });

  }

  SaveAccount(model: any) {
    if (!this.accountForm.valid) {
      this.accountForm.markAllAsTouched();

      this.service.add({
        key: 'tst',
        severity: 'error',
        summary: 'Error',
        detail: 'There is no match data found'
      });
      return;

    }

    this.loading[3] = true;

    this.accountService.SaveAccount(model).subscribe((data: any) => {
      this.loading[3] = false;
      this.visible[1] = false;
      this.service.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: data[0].msg });
      this.GetAccountList();
    });

  }
  SaveBank(model: any) {
    if (!this.bankForm.valid) {
      this.bankForm.markAllAsTouched();

      this.service.add({
        key: 'tst',
        severity: 'error',
        summary: 'Error',
        detail: 'There is no match data found'
      });
      return;

    }

    this.loading[4] = true;

    this.accountService.SaveBank(model).subscribe((data: any) => {
      this.loading[4] = false;
      this.visible[0] = false;
      this.service.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: data[0].msg });
      this.GetBankList();
    });

  }

  GetDetail(model: any) {
    debugger
    let id = 0;
    if (model.account_transfer_rishi_id){id =model.account_transfer_rishi_id}
    if (model.account_transfer_outside_id){id =model.account_transfer_outside_id}
    if (model.account_transfer_popay_prefund_id){id =model.account_transfer_popay_prefund_id}
     
    this.detailForm.patchValue(model);
    this.detailForm.patchValue({
      id: id
    })
  }
}