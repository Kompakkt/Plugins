import { CommonModule } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import {
  computeAuthSlotState,
  createExtenderPlugin,
  createExtenderComponent,
  EXTENDER_BACKEND_SERVICE,
  openSsoLoginPopup,
  type SsoPopupMessage,
} from '@kompakkt/plugins/extender';
import { TranslatePipe } from './translate.pipe';
import { from } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-entity',
  template: `
    @if (authSlotState().visible) {
      <button
        mat-stroked-button
        type="button"
        (click)="loginWithOIDC()"
        [class.disabled]="!isOidcAvailable() || waitingForResponse()"
        [matTooltip]="
          isOidcAvailable() ? '' : ('OIDC login is currently not available' | translate)
        "
      >
        <div class="label">
          <mat-icon>login</mat-icon>
          <span>{{
            (authSlotState().mode === 'reauth' ? 'Re-verify with OIDC' : 'Login with OIDC')
              | translate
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
  imports: [CommonModule, MatButtonModule, TranslatePipe, MatTooltipModule, MatIconModule],
})
class OIDCComponent extends createExtenderComponent() {
  readonly authSlotState = computed(() => computeAuthSlotState(this.dataSignal(), 'oidc'));
  waitingForResponse = signal(false);
  #popupLogin?: ReturnType<typeof openSsoLoginPopup>;
  #backend = inject(EXTENDER_BACKEND_SERVICE);
  #isOidcAvailable$ = from(
    this.#backend
      .get(`oidc/health`)
      .then(res => !!res)
      .catch(() => false),
  );
  readonly isOidcAvailable = toSignal(this.#isOidcAvailable$);

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.#popupLogin?.cancel());
  }

  public async loginWithOIDC() {
    const isAvailable = this.isOidcAvailable();
    if (!isAvailable || this.waitingForResponse()) return;
    this.waitingForResponse.set(true);
    try {
      const login = openSsoLoginPopup(`/server/oidc/login?popup=1`);
      this.#popupLogin = login;
      const result = await login.promise;
      if (result.message === 'popup-blocked') {
        // Popup was blocked: fall back to a full-page navigation so login still works.
        window.location.href = `/server/oidc/login`;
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

export class OIDCPlugin extends createExtenderPlugin({
  name: 'OIDC',
  description: 'Single Sign-On with OpenID Connect',
  version: '0.0.1',
  tokenName: 'OIDCPlugin',
  viewerComponents: {
    'auth-method': [OIDCComponent],
  },
  repoComponents: {
    'auth-method': [OIDCComponent],
  },
}) {}
