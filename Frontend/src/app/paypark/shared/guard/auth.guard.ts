import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LocalStoreService } from '../../services/local-store.service';


@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router, private ls: LocalStoreService) {}

  canActivate(route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): boolean {
    if(this.authService.isLoggedIn()){
      
      let user = this.ls.getItem('user');
      let allowedRoutes = this.getAllowedRoutes(user);
      let isRouteAllowed = allowedRoutes.some(allowedRoute => {
        // Compare route path without query string
        if (state.url.split(';')[0] === allowedRoute) {
          // If route matches, check for query parameters
          if (route.queryParams && Object.keys(route.queryParams).length > 0) {
            // Add logic here to match specific query parameters, if needed
            return true;  // Allow route if query params are valid
          }
          return true; // Allow route if only path matches
        }
        return false;
      });
      if (!isRouteAllowed) {
      this.router.navigate(['/auth/access']); // Redirect to unauthorized page
      return false;
    }

    return true;
    } else {
      this.router.navigate(['/auth/login']);
      return false;
    }
  }
  private getAllowedRoutes(user: any): string[] {
  
    let menuData=this.ls.getItem('menu');
    let routes: string[] = [];
    
  routes=menuData.map(x=>x.url);
    return routes;
  }
  
}
