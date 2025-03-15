import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { forkJoin, Subscription } from 'rxjs';
import { AutoCompleteCompleteEvent } from 'primeng/autocomplete';
import { Skeleton } from 'primeng/skeleton';
import { Table } from 'primeng/table';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { APIService } from '../../services/api.service';
import { LocalStoreService } from '../../services/local-store.service';


@Component({
  selector: 'app-multi-pg',
  templateUrl: './multi-pg.component.html',
  styleUrls: ['./multi-pg.component.scss'],
  providers: [MessageService,ConfirmationService],
})
export class MultiPGComponent {
  @ViewChild('filter') filter!: ElementRef;
  loading = false;
  Addvisible: boolean = false;
  mainList: any[] = [];
  clientList:any;
  mainForm:any;
  constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private apiService:APIService,
      private cd: ChangeDetectorRef,
      private service: MessageService, public layoutService: LayoutService
      ) { }
      ngOnInit() {
        this.GetData();
        this.mainForm=this.formBuilder.group({
  
          id:['0'],
          client:['',Validators.required],
          firstPG:['',Validators.required],
          firstAmount:['',Validators.required],
          secondPG:['',Validators.required],
          secondAmount:['',Validators.required],
          thirdPG:['',Validators.required],
          thirdAmount:['',Validators.required],
          fourthPG:['',Validators.required],
        
        });
      }
      GetData(){
        this.loading=true;
        this.apiService.GetMultiPG().subscribe((data:any) => {

          this.mainList=data;
          this.loading=false;
        });
      }

      onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
    
    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }
    Update(){
      debugger
     this.loading=true;
    
      const model= this.mainList.map(item => ({
        id: item.id,
        firstPG: item['1st_pg'] || null,
        firstAmount: item['1st_amount'] || null,
        secondPG: item['2nd_pg'] || null,
        secondAmount: item['2nd_amount'] || null,
        thirdPG: item['3rd_pg'] || null,
        thirdAmount: item['3rd_amount'] || null,
        fourthPG: item['4th_pg'] || null,
        fourthAmount: item['4th_amount'] || null,
        client: item.client || null
      }));
  
     this.apiService.UpdateMultiPG(model).subscribe((data:any) => {

      this.GetData();
     });
    }
    Remove(id:any){

    }
    AddDialog(){
this.Addvisible=true;
this.GetClientList();
    }
    
  GetClientList(){
    this.apiService.GetClientList().subscribe((data:any) => {
    
      this.clientList = data;

    });
  }
  SaveAll(){
    if(!this.mainForm.valid)
      {
        this.mainForm.markAllAsTouched();
  
        //  this.toastr.warning('Please enter all the Field', 'Warning!');
     
        
      }
      else{
        
      }
  }
  Clear(){
    this.mainForm.Clear();
  }
}
