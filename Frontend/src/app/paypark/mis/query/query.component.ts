import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { lineNumbers } from '@codemirror/view';
import { defaultKeymap } from '@codemirror/commands';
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
  selector: 'app-query',
  templateUrl: './query.component.html',
  styleUrls: ['./query.component.scss'],
  providers: [MessageService,ConfirmationService]
})
export class QueryComponent implements OnInit {
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;
  @ViewChild('filter') filter!: ElementRef;
  selectedItems:any;
    loading = false;
    mainList: any; // Holds the data rows
columns: any; // Holds the dynamic column names
selectedColumn: any = null;
selectedCell: any = null;
error='';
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
  editor!: EditorView;
  query: any;

  ngOnInit(): void {
    const defaultSQL = Array(100).fill('').join('\n');
    const startState = EditorState.create({
      doc: defaultSQL, // Default text for MySQL
      extensions: [
        lineNumbers(),  // Line numbers for the editor
        keymap.of(defaultKeymap), // Basic keymap for shortcuts
        sql(), // SQL syntax highlighting
        oneDark, // Dark theme
      ],
    });

    this.editor = new EditorView({
      state: startState,
      parent: this.editorContainer.nativeElement,
    });

    // Auto-focus the editor
    this.editor.focus();
  }

  // Get the SQL content from the editor
  getSQL(): string {
    return this.editor.state.doc.toString();
  }

  runQuery() {
    debugger
    let sqlQuery = this.getSQL();
    sqlQuery = sqlQuery.replace(/\n/g, ' ');
    if(sqlQuery.trim()===''){
      this.service.add({
        key: 'tst',
        severity: 'error',
        summary: 'Error fetching data',
        detail: 'Please enter query'
      });
      return;
    }
    this.loading = true;
  this.error='';
    const model = {
      query: sqlQuery
    };
  
    this.misService.ExecuteSelectQuery(model).subscribe(
      
      (response: any) => {
        this.loading = false;
  
        if (response.is_error === 1) {
          this.service.add({
            key: 'tst',
            severity: 'error',
            summary: 'Error Message',
            detail: response.msg
          });
        } else if (Array.isArray(response)) {
          this.mainList = response;
  
          // Calculate column widths dynamically
          if (response.length > 0) {
            const keys = Object.keys(response[0]);
            this.columns = keys.map(key => {
              const maxLength = Math.max(
                ...response.map(item => (item[key]?.toString()?.length || 0)), // Max length of data in the column
                key.length // At least as long as the column name
              );
              const calculatedWidth = Math.min(Math.max(100, maxLength * 10), 300); // Width between 100px and 300px
              return {
                name: key,
                width: calculatedWidth
              };
            });
          } else {
            this.error='No record found'
            this.columns = [];
          }
        } else {
          this.mainList = [];
          this.columns = [];
        }
      },
      (error) => {
        this.loading = false;
        this.service.add({
          key: 'tst',
          severity: 'error',
          summary: 'Error fetching data',
          detail: error.message || error
        });
      }
    );
  }
  

  
exportToExcel() {
  const timestamp = new Date().toISOString().replace(/[-:.]/g, ''); // Generate a unique timestamp
  const uniqueFilename = `query_${timestamp}.xls`; // Append timestamp to the filename

  this.apiService.exportexcel(this.mainList, uniqueFilename);
}


}
