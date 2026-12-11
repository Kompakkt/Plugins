export type AuthSlotMode = 'login' | 'reauth';

export type AuthSlotData = {
  mode: AuthSlotMode;
  strategy?: string;
};

export type AuthSlotState = {
  mode: AuthSlotMode;
  visible: boolean;
};

const asAuthSlotData = (data: unknown): AuthSlotData | undefined => {
  if (!data || typeof data !== 'object') return undefined;
  const { mode } = data as { mode?: unknown };
  if (mode !== 'login' && mode !== 'reauth') return undefined;
  return data as AuthSlotData;
};

// Without slot data (or in login mode) every auth method is offered; in reauth
// mode only the method matching the account's strategy stays visible.
export const computeAuthSlotState = (data: unknown, strategy: string): AuthSlotState => {
  const slotData = asAuthSlotData(data);
  const mode = slotData?.mode ?? 'login';
  return { mode, visible: mode === 'login' || slotData?.strategy === strategy };
};
