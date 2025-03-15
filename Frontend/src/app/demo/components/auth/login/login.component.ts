import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/paypark/services/auth.service';
import { LocalStoreService } from 'src/app/paypark/services/local-store.service';


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  providers: [MessageService,ConfirmationService]
  
})
export class LoginComponent implements OnInit {
  model: any = {};
  list:any = {};
    loading = false;
    returnUrl: any;
    mainForm :any;
    constructor(
      private formBuilder:FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private ls:LocalStoreService,
        private authService: AuthService,
        private messageService: MessageService
      ) { }

    ngOnInit() {
      this.mainForm=this.formBuilder.group({
  
        Username:['',Validators.required],
        Password:['',Validators.required]
       
      
      });
  if(this.authService.isLoggedIn()){
    this.router.navigateByUrl("/");
    
  }

        // get return url from route parameters or default to '/'
        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
    }

   login(model: any) {
  

  if (!this.mainForm.valid) {
    this.mainForm.markAllAsTouched();
    this.messageService.add({ 
      severity: 'warn', 
      summary: 'Warning', 
      detail: 'Please enter all the required fields.' 
    });
    return;
  }

  this.loading = true;

  const request = {
    username: model.Username,
    password: model.Password
  };

  this.authService.login(request).subscribe(
    (response: any) => {
      debugger
      this.loading = false;

      if (!response.isError) {
        const userData = response.result;
      this.authService.setMenu(response.result.menu);
        this.authService.setUserAndToken(userData.accessToken, userData, true);
        this.authService.makeLogin(this.returnUrl);
      } else {
        this.messageService.add({ 
          key: 'tst',
          severity: 'error', 
          summary: 'Error', 
          detail: response.msg
        });
        
        return;
      }
    },
    (error: any) => {
      
      this.loading = false;

      if (error.status === 401) {
        this.messageService.add({ 
          key: 'tst',
          severity: 'error', 
          summary: 'Unauthorized', 
          detail: 'Incorrect username or password. Please try again.' 
        });
      } else {
        this.messageService.add({ 
          key: 'tst',
          severity: 'error', 
          summary: 'Error', 
          detail: 'An error occurred while logging in. Please try again.' 
        });
      }
    }
  );
}

  
}