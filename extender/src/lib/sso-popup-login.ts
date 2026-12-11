export const KOMPAKKT_SSO_MESSAGE_SOURCE = 'kompakkt-sso';

export type SsoPopupMessage = {
  source: typeof KOMPAKKT_SSO_MESSAGE_SOURCE;
  status: 'success' | 'error';
  jwt?: string;
  message?: string;
};

export const isSsoPopupMessage = (data: unknown): data is SsoPopupMessage => {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Partial<SsoPopupMessage>;
  return (
    candidate.source === KOMPAKKT_SSO_MESSAGE_SOURCE &&
    (candidate.status === 'success' || candidate.status === 'error')
  );
};

const POPUP_FEATURES = 'popup=yes,width=640,height=760';
const DEFAULT_TIMEOUT_MS = 300_000;

export const openSsoLoginPopup = (
  url: string,
  options: { timeoutMs?: number } = {},
): { promise: Promise<SsoPopupMessage>; cancel: () => void } => {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let settled = false;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let popupWindow: Window | null = null;
  let onMessage: ((event: MessageEvent) => void) | undefined;
  let resolvePromise: (message: SsoPopupMessage) => void = () => {};

  const promise = new Promise<SsoPopupMessage>(resolve => {
    resolvePromise = resolve;
  });

  const settle = (message: SsoPopupMessage) => {
    if (settled) return;
    settled = true;
    if (onMessage) window.removeEventListener('message', onMessage);
    if (timeout) clearTimeout(timeout);
    popupWindow?.close();
    resolvePromise(message);
  };

  popupWindow = window.open(url, 'kompakkt-sso', POPUP_FEATURES);
  if (!popupWindow) {
    settle({ source: KOMPAKKT_SSO_MESSAGE_SOURCE, status: 'error', message: 'popup-blocked' });
  } else {
    onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isSsoPopupMessage(event.data)) return;
      settle(event.data);
    };
    window.addEventListener('message', onMessage);
    timeout = setTimeout(() => {
      settle({ source: KOMPAKKT_SSO_MESSAGE_SOURCE, status: 'error', message: 'timeout' });
    }, timeoutMs);
  }

  return {
    promise,
    cancel: () => {
      settle({ source: KOMPAKKT_SSO_MESSAGE_SOURCE, status: 'error', message: 'cancelled' });
    },
  };
};
