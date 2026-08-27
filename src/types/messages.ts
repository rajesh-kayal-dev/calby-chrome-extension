export type ExtensionMessageType =
  | "CALBY_SET_SESSION"
  | "CALBY_GET_SESSION"
  | "CALBY_CLEAR_SESSION"
  | "CALBY_SESSION_CHANGED";

export interface ExtensionMessage {
  type: ExtensionMessageType;
  sessionToken?: string;
  user?: Record<string, unknown>;
}
