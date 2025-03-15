import { Component, ElementRef, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";

import { Router } from '@angular/router';
import { LocalStoreService } from '../paypark/services/local-store.service';
import { AuthService } from '../paypark/services/auth.service';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
    
})
export class AppTopBarComponent {

    items!: MenuItem[];
user:any={}
    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') menu!: ElementRef;
    isDarkMode = false;
    constructor(private router: Router,private ls:LocalStoreService,public authService: AuthService,public layoutService: LayoutService) { }
    ngOnInit() {

       this.user=this.ls.getItem('user');
        
    }
    logout(){
    this.authService.signOut();
    this.router.navigate(['/auth/login']);
    
    }
    changePassword(){
        debugger
        this.router.navigateByUrl('/auth/login/change-password')
    }
    changeTheme(){
        debugger
        this.isDarkMode = !this.isDarkMode;
        const id = 'theme-css';
        const themeLink = <HTMLLinkElement>document.getElementById('theme-css');
    if (this.isDarkMode) {
      themeLink.href = "assets/layout/styles/theme/lara-dark-indigo/theme.css"; // Dark theme
    } else {
      themeLink.href = "assets/layout/styles/theme/lara-light-indigo/theme.css"; // Light theme
    }
    }
}
