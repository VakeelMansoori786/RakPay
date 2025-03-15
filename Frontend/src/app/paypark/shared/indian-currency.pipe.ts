import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'indianCurrency'
})
export class IndianCurrencyPipe implements PipeTransform {
  transform(value: number | string): string {
    if (value === null || value === undefined || isNaN(+value)) {
      return '';
    }

    // Convert value to number
    const amount = Number(value);

    // Format using Indian Numbering System
    const formattedAmount = new Intl.NumberFormat('en-IN', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(amount);

    return `₹${formattedAmount}`;
  }
}
