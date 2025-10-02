import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: true,
  name: 'removeAttribute',
})
export class RemoveAttributePipe implements PipeTransform {
  transform(value: any, attribute: string): any {
    if (typeof value !== 'object' || value === null) return value;

    // Clone the object to avoid modifying the original
    const clonedValue = JSON.parse(JSON.stringify(value));

    // Remove the attribute if it exists
    delete clonedValue[attribute];
    return clonedValue;
  }
}
