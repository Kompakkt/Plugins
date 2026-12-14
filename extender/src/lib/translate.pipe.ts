import { inject, Pipe, PipeTransform } from '@angular/core';
import { EXTENDER_TRANSLATE_PIPE } from './extender';

@Pipe({
  name: 'translate',
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  #extendedPipe = inject(EXTENDER_TRANSLATE_PIPE);

  transform(key: string, args?: any): string {
    return this.#extendedPipe.transform(key, args);
  }
}
