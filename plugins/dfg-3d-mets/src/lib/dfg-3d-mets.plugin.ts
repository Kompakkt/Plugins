import { effect, signal } from '@angular/core';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import {
  createExtenderComponent,
  createExtenderPlugin,
  ExtenderTransformer,
  TranslatePipe,
} from '@kompakkt/plugins/extender';
import { Collection, isEntity } from '@kompakkt/common';
import enFtl from './i18n/en.ftl' with { loader: 'text' };

type DfgMetsExtensionData = {
  dfgMets?: {
    sharingEnabled?: boolean;
  };
};

@Component({
  template: `
    <div class="toggle-row" [class.disabled]="!hasEntities()">
      <mat-icon>open_in_browser</mat-icon>
      <p>
        {{ 'k_dfg3d-allow-usage-in' | translate }}
        <a
          href="https://dfg-viewer.de/en/dfg-3d-viewer"
          target="_blank"
          rel="noopener noreferrer"
          [attr.aria-label]="'k_dfg3d-link-label' | translate"
          >DFG 3D-Viewer</a
        >
      </p>
      <mat-slide-toggle
        [checked]="allowUsage()"
        (change)="setUsage($event.checked)"
        name="allowDfg3dViewerUsage"
        [attr.aria-label]="'k_dfg3d-toggle-label' | translate"
        [disabled]="!hasEntities()"
      />
    </div>
  `,
  styles: `
    p {
      margin: 0;
    }

    a {
      color: inherit;
      text-decoration: underline;
    }

    .toggle-row {
      display: flex;
      flex-direction: row;
      gap: 16px;

      &.disabled {
        opacity: 0.5;
        pointer-events: none;
      }
    }
  `,
  imports: [MatSlideToggleModule, MatIconModule, TranslatePipe],
})
class Dfg3dMetsToggleComponent extends createExtenderComponent() {
  hasEntities = signal(false);
  allowUsage = signal(false);
  setUsage(allowed: boolean) {
    this.allowUsage.set(allowed);
    this.event.emit(new CustomEvent<boolean>('dfg3d-mets-usage-changed', { detail: allowed }));
  }

  #transformerId = ExtenderTransformer.registerTransformer(Collection.entity, async entity => {
    entity.extensions ??= {};
    (entity.extensions as DfgMetsExtensionData).dfgMets ??= {};
    (entity.extensions as DfgMetsExtensionData).dfgMets!.sharingEnabled = this.allowUsage();
    return entity;
  });

  constructor() {
    super();
    effect(() => {
      const data = this.slotData();
      console.log('Dfg3dMetsToggleComponent received data:', data);
      // Data from Visibility & Access will either be an array of Entities, or an array of Compilations.
      // We are only interested in the Entity case
      if (Array.isArray(data)) {
        const entities = data.filter(isEntity);
        const hasEntities = entities.length > 0;
        this.hasEntities.set(hasEntities);
        if (!hasEntities) return;

        const isAnyEnabled = entities.some(entity => {
          const extensionData = entity.extensions as DfgMetsExtensionData;
          return (
            'dfgMets' in extensionData &&
            typeof extensionData.dfgMets === 'object' &&
            'sharingEnabled' in extensionData.dfgMets &&
            extensionData.dfgMets.sharingEnabled === true
          );
        });
        this.allowUsage.set(isAnyEnabled);
        return;
      }
    });
  }

  ngOnDestroy(): void {
    ExtenderTransformer.unregisterTransformer(Collection.entity, this.#transformerId);
  }
}

export class Dfg3dMetsPlugin extends createExtenderPlugin({
  name: 'DFG 3D METS',
  description: 'Adds compatibility for marking metadata as consumable by the DFG 3D Viewer.',
  version: '0.0.1',
  tokenName: 'Dfg3dMetsPlugin',
  translations: {
    en: enFtl,
  },
  viewerComponents: {},
  repoComponents: {
    'visibility-and-access-toggles': [Dfg3dMetsToggleComponent],
  },
}) {}
