const SESSION_TOKEN_KEY = "calby_session_token";
const ACTIVE_THREAD_ID_KEY = "calby_extension_thread_id";

export type AuthState =
  | "UNAUTHENTICATED"
  | "AUTHENTICATING"
  | "AUTHENTICATED"
  | "SESSION_EXPIRED"
  | "ERROR";

export async function getStoredSessionToken(): Promise<string | null> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.get([SESSION_TOKEN_KEY], (result) => {
        resolve((result[SESSION_TOKEN_KEY] as string) || null);
      });
    });
  }
  return null;
}

export async function setStoredSessionToken(token: string): Promise<void> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [SESSION_TOKEN_KEY]: token }, () => {
        resolve();
      });
    });
  }
}

export async function clearStoredSessionToken(): Promise<void> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    await new Promise<void>((resolve) => {
      chrome.storage.local.remove([SESSION_TOKEN_KEY], () => {
        resolve();
      });
    });
  }

  // Clear extension badge counter on logout
  if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
    try {
      chrome.runtime.sendMessage({ type: "CALBY_CLEAR_SESSION" });
    } catch {
      // ignore
    }
  }
}

export async function getOrGenerateThreadId(): Promise<string> {
  let threadId: string | null = null;
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    threadId = await new Promise((resolve) => {
      chrome.storage.local.get([ACTIVE_THREAD_ID_KEY], (res) => {
        resolve((res[ACTIVE_THREAD_ID_KEY] as string) || null);
      });
    });
  }

  if (!threadId) {
    threadId = crypto.randomUUID();
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await new Promise<void>((resolve) => {
        chrome.storage.local.set({ [ACTIVE_THREAD_ID_KEY]: threadId }, () => resolve());
      });
    }
  }

  return threadId;
}
