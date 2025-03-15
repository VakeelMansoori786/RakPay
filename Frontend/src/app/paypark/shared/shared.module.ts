import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IndianCurrencyPipe } from './indian-currency.pipe';



@NgModule({
  declarations: [IndianCurrencyPipe],
  imports: [CommonModule],
  exports: [IndianCurrencyPipe] // Export for use in other modules
})
export class SharedModule { }
