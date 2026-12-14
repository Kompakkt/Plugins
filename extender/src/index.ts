export {
  type ExtenderOptions,
  EXTENDER_BACKEND_SERVICE,
  EXTENDER_TRANSLATE_SERVICE,
  EXTENDER_TRANSLATE_PIPE,
  type BackendService,
  provideExtender,
} from './lib/extender';
export { TranslatePipe } from './lib/translate.pipe';
export {
  createExtenderComponent,
  createExtenderPlugin,
  type ExtenderPluginBaseComponent,
} from './lib/factory';
export { ExtenderSlotManager, type ExtenderSlotEvent } from './lib/slot-manager';
export { type ExtenderPlugin } from './lib/provider';
export { ExtenderPluginManager } from './lib/plugin-manager';
export { ExtenderTransformer } from './lib/transformer';
export {
  KOMPAKKT_SSO_MESSAGE_SOURCE,
  openSsoLoginPopup,
  isSsoPopupMessage,
  type SsoPopupMessage,
} from './lib/sso-popup-login';
export {
  type AuthSlotMode,
  type AuthSlotData,
  type AuthSlotState,
  computeAuthSlotState,
} from './lib/auth-slot-data';
