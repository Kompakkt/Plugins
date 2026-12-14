import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  computeAuthSlotState,
  createExtenderPlugin,
  createExtenderComponent,
  EXTENDER_BACKEND_SERVICE,
  openSsoLoginPopup,
  type SsoPopupMessage,
} from '@kompakkt/plugins/extender';
import { TranslatePipe } from './translate.pipe';
import enFtl from './i18n/en.ftl' with { loader: 'text' };
import { from } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'nfdi4c-logo',
  templateUrl: './nfdi4c-logo.html',
  styles: `
    :host {
      display: grid;
      place-items: center;
      height: 100%;
    }

    img {
      display: block;
      max-height: 100%;
      object-fit: contain;
      height: 32px;
      width: auto;
    }
  `,
})
class NFDI4CLogoComponent {}

@Component({
  selector: 'app-entity',
  template: `
    @if (authSlotState().visible) {
      <button
        mat-stroked-button
        type="button"
        (click)="loginWithSAML()"
        [class.disabled]="!isSamlAvailable() || waitingForResponse()"
        [matTooltip]="
          isSamlAvailable()
            ? ''
            : ('k_nfdi4culture-unavailable' | translate)
        "
      >
        <div class="label">
          <nfdi4c-logo />
          <span>{{
            (authSlotState().mode === 'reauth'
              ? 'k_nfdi4culture-reauth'
              : 'k_nfdi4culture-login'
            ) | translate
          }}</span>
        </div>
      </button>
    }
  `,
  styles: `
    button {
      width: 100%;
      div.label {
        display: grid;
        grid-template-columns: auto 1fr;
        grid-auto-rows: 100%;
        gap: 8px;
        align-items: center;
        width: 100%;
      }
      &.disabled {
        opacity: 0.5;
        cursor: not-allowed;
        border-color: lightgray !important;
      }
    }
  `,
  imports: [MatButtonModule, NFDI4CLogoComponent, TranslatePipe, MatTooltipModule],
})
class SSONFDI4CultureComponent extends createExtenderComponent() {
  readonly authSlotState = computed(() =>
    computeAuthSlotState(this.dataSignal(), 'sso-nfdi4culture'),
  );
  waitingForResponse = signal(false);
  #popupLogin?: ReturnType<typeof openSsoLoginPopup>;
  #backend = inject(EXTENDER_BACKEND_SERVICE);
  #isSamlAvailable$ = from(
    this.#backend
      .get(`sso-nfdi4culture/saml/health`)
      .then(res => !!res)
      .catch(() => false),
  );
  readonly isSamlAvailable = toSignal(this.#isSamlAvailable$);

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.#popupLogin?.cancel());
  }

  public async loginWithSAML() {
    const isAvailable = this.isSamlAvailable();
    if (!isAvailable || this.waitingForResponse()) return;
    this.waitingForResponse.set(true);
    try {
      const login = openSsoLoginPopup(`/server/sso-nfdi4culture/saml?popup=1`);
      this.#popupLogin = login;
      const result = await login.promise;
      if (result.message === 'popup-blocked') {
        // Popup was blocked: fall back to a full-page navigation so login still works.
        window.location.href = `/server/sso-nfdi4culture/saml`;
        return;
      }
      this.#emitSsoResult(result);
    } finally {
      this.waitingForResponse.set(false);
      this.#popupLogin = undefined;
    }
  }

  #emitSsoResult(result: SsoPopupMessage) {
    this.event.emit(
      new CustomEvent(result.status === 'success' ? 'sso-login-success' : 'sso-login-failure', {
        detail: result,
      }),
    );
  }
}

export class SSONFDI4CulturePlugin extends createExtenderPlugin({
  name: 'SSO NFDI4Culture',
  description: 'Single Sign-On with NFDI4Culture',
  version: '0.0.1',
  tokenName: 'SSONFDI4CulturePlugin',
  translations: {
    en: enFtl,
  },
  viewerComponents: {
    'auth-method': [SSONFDI4CultureComponent],
  },
  repoComponents: {
    'auth-method': [SSONFDI4CultureComponent],
  },
}) {
  // Custom logic
}
