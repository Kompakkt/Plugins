import { Component, computed } from '@angular/core';
import { createExtenderComponent, TranslatePipe } from '@kompakkt/plugins/extender';

@Component({
  selector: 'lib-hello-world',
  imports: [TranslatePipe],
  template:
    '<p>{{ "k_hello-world-title" | translate }}</p>' +
    '<p>{{ "k_hello-world-greeting" | translate: { name: name() } }}</p>',
  styles: '',
})
export class HelloWorldComponent extends createExtenderComponent() {
  name = computed(() => {
    const slotData = this.slotData();

    const isHelloWorldData = (obj: unknown): obj is { name: string } => {
      return typeof obj === 'object' && obj !== null && 'name' in obj;
    };

    return isHelloWorldData(slotData) ? slotData.name : 'World';
  });
}
