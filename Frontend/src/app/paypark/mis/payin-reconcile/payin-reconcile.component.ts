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
import { MisService } from '../../services/mis.service';

@Component({
  selector: 'app-payin-reconcile',
  templateUrl: './payin-reconcile.component.html',
  styleUrls: ['./payin-reconcile.component.scss'],
      providers: [MessageService,ConfirmationService]
})
export class PayinReconcileComponent {
  loading = [false,false];
  mainForm :any;
  mainList:any={};
  Id='0';
  @ViewChild('filter') filter!: ElementRef;
 constructor(
    private formBuilder:FormBuilder,
      private route: ActivatedRoute,
      private router: Router,
      private ls:LocalStoreService,
      private cd: ChangeDetectorRef,
      private misService:MisService,
      private apiService:APIService,
      private service: MessageService
      
      ) { }
      ngOnInit() {
        this.mainForm=this.formBuilder.group({
          file:[null],
          from:[''],
          to:['']
        })
        if (this.route.snapshot.paramMap.get('id')) {
          this.Id= atob(this.route.snapshot.paramMap.get('id')!);
       this.loadData();
         }
      }
      loadData(){
        if(this.Id!='0'){
          this.misService.GetReconcilePayinDetail(this.Id).subscribe((data:any) => {
        debugger  
        
        
            this.mainForm.patchValue({
              from: new Date(data.Table[0].from_date),
              to: new Date(data.Table[0].to_date),
            });
        const ab=data.Table.map(item => {
          const { db_count,excel_count,matched_count,mismatch_count,missed_count, ...rest } = item; // Destructure the old column and keep the rest
          return { ExcelCount: excel_count,DbCount: db_count,MatchedCount: matched_count,MissingCount: missed_count,AmountMismatchCount: mismatch_count, ...rest }; // Return new object with new column name
        });
        this.mainList.Counts=ab[0];
        this.mainList.Reconciled=data.Table1;
        
                  });
        }
              }
      Upload(model: any) {
        debugger
        // Check if form is valid
        if (!this.mainForm.valid) {
          this.mainForm.markAllAsTouched();
          // Optionally, show a warning message here (e.g., using a toast or alert)
         
          this.service.add({ 
            key: 'tst',
            severity: 'error', 
            summary: 'Error', 
            detail: 'Please enter all the fields.' 
          });
          return;
        }
        this.loading[0]=true;
        let fromdate=''
        let todate=''
if(model.from!=''){
  fromdate=  this.apiService.formatDateToYYYYMMDD(model.from);
}
if(model.to!=''){
  todate=  this.apiService.formatDateToYYYYMMDD(model.to);
}

        let formData = new FormData();
        formData.append('file', model.file);
        formData.append('from', fromdate);
        formData.append('to', todate);
       
        this.misService.UploadPayin(formData).subscribe((data:any) => {
          this.mainList=data;
          this.loading[0]=false;
        });
      }
      onFileSelect(event: any) {
        // Manually set the file to the form control
        const file = event.files[0];
        this.mainForm.controls['file'].setValue(file);  // Update form control with selected file
      }
    
      
  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
}

clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
}
exportToExcel(data:any) {
  const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
  const uniqueFilename = `Reconcile_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(data, uniqueFilename);
}

Reload(){
   
  this.loading=[ false,false];
  this. mainForm.reset();
  this.mainList={};
}
Save(){
  
      if (!this.mainList.Matched || !this.mainList.Counts)
             {
              this.service.add({ 
                key: 'tst',
                severity: 'error', 
                summary: 'Error', 
                detail: 'There is no match data found' 
              });
              return;
             }
this.loading[1]=true;
debugger
let detail_data = [...this.mainList.Matched, ...this.mainList.Missed];
 let model={
  master_id:this.Id,
  from:this.apiService.formatDateToYYYYMMDD( this.mainForm.value.from),
  to:this.apiService.formatDateToYYYYMMDD( this.mainForm.value.to),
  excel_count:this.mainList.Counts.ExcelCount,
  db_count:this.mainList.Counts.DbCount,
  matched_count:this.mainList.Counts.MatchedCount,
  missed_count:this.mainList.Counts.MissingCount,
  mismatch_count:this.mainList.Counts.AmountMismatchCount,
              detail_data:JSON.stringify(detail_data)

             }
              this.misService.SaveReconcile(model).subscribe((data:any) => {
                this.loading[1]=false;
                this.service.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail:data[0].msg });
                this.router.navigate(['/mis/payin-reconcile-list']);
              });
}
Reconcile(utr:any){
 let item=this.mainList.AmountMismatch.find(x=>x.utr==utr);
 if (item) {
  item.is_reconcile = 1;
  this.mainList.AmountMismatch= this.mainList.AmountMismatch.filter(x=>x.utr!=utr);
  this.mainList.Matched.push(item);
  this.mainList.Counts.AmountMismatchCount-=1;
  //this.mainList.Counts.MissingCount-=1;
  this.mainList.Counts.MatchedCount+=1;

}
}
}
