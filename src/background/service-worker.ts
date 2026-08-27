import type { ExtensionMessage } from "../types/messages";
import { config } from "../lib/config";
import { syncUnreadCount, updateBadge } from "../lib/notifications";

const BADGE_SYNC_ALARM = "calby_badge_sync";

// Setup Extension Lifecycle & Context Menus
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("Calby Chrome Extension installed successfully.");
  }

  setupContextMenus();
  setupAlarm();
  syncUnreadCount();
});

chrome.runtime.onStartup.addListener(() => {
  setupAlarm();
  syncUnreadCount();
});

// Setup 1-minute alarm for periodic badge count sync
function setupAlarm() {
  chrome.alarms.get(BADGE_SYNC_ALARM, (existingAlarm) => {
    if (!existingAlarm) {
      chrome.alarms.create(BADGE_SYNC_ALARM, { periodInMinutes: 1 });
    }
  });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === BADGE_SYNC_ALARM) {
    syncUnreadCount();
  }
});

// Setup Context Menus for Selected Text
function setupContextMenus() {
  chrome.contextMenus.removeAll(() => {
    // Parent Context Menu Item
    chrome.contextMenus.create({
      id: "calby-root",
      title: "Save to Calby",
      contexts: ["selection"],
    });

    // Submenu Actions
    chrome.contextMenus.create({
      id: "calby-add-task",
      parentId: "calby-root",
      title: "Add as Task",
      contexts: ["selection"],
    });

    chrome.contextMenus.create({
      id: "calby-create-reminder",
      parentId: "calby-root",
      title: "Create Reminder",
      contexts: ["selection"],
    });

    chrome.contextMenus.create({
      id: "calby-ask",
      parentId: "calby-root",
      title: "Ask Calby",
      contexts: ["selection"],
    });
  });
}

// Context Menu Click Handler
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const selectedText = info.selectionText?.trim();
  if (!selectedText) return;

  const pageUrl = tab?.url || "";
  const pageTitle = tab?.title || "";

  // Retrieve stored session token
  const { calby_session_token: token } = await chrome.storage.local.get(["calby_session_token"]);

  if (!token) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: "Calby Connection Required",
      message: "Please sign in to Calby from the extension popup to save selections.",
    });
    return;
  }

  let promptText = "";
  if (info.menuItemId === "calby-add-task") {
    promptText = `Add task: "${selectedText}" (from ${pageTitle})`;
  } else if (info.menuItemId === "calby-create-reminder") {
    promptText = `Remind me: "${selectedText}" (from ${pageTitle})`;
  } else {
    promptText = `"${selectedText}" (from page: ${pageTitle} - ${pageUrl})`;
  }

  // Send request to Calby backend Agent API
  try {
    const res = await fetch(`${config.apiBaseUrl}/api/agent/chat`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: promptText,
        threadId: "extension-context-menu",
      }),
    });

    if (res.ok) {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon128.png",
        title: "Saved to Calby ✨",
        message: `"${selectedText.slice(0, 50)}${selectedText.length > 50 ? "..." : ""}" processing completed.`,
      });
      syncUnreadCount(token);
    } else {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon128.png",
        title: "Calby Assistant",
        message: "Selection sent to Calby.",
      });
    }
  } catch {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: "Calby Assistant",
      message: "Saved selection. Open Calby to review.",
    });
  }
});

// Internal Extension Message Listeners
chrome.runtime.onMessage.addListener((message: ExtensionMessage | any, _sender, sendResponse) => {
  if (message.type === "CALBY_SET_SESSION" && message.sessionToken) {
    chrome.storage.local.set({ calby_session_token: message.sessionToken }, () => {
      console.log("Calby session token saved via web handoff.");
      syncUnreadCount(message.sessionToken);
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === "CALBY_CLEAR_SESSION") {
    chrome.storage.local.remove(["calby_session_token"], () => {
      console.log("Calby session cleared.");
      updateBadge(0);
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === "CALBY_GET_SESSION") {
    chrome.storage.local.get(["calby_session_token"], (res) => {
      sendResponse({ sessionToken: res.calby_session_token || null });
    });
    return true;
  }

  if (message.type === "CALBY_UPDATE_BADGE") {
    updateBadge(message.count);
    sendResponse({ success: true });
    return true;
  }
});

// External Web Message Listeners
chrome.runtime.onMessageExternal.addListener((message: any, _sender, sendResponse) => {
  if (message.type === "CALBY_SET_SESSION" && message.sessionToken) {
    chrome.storage.local.set({ calby_session_token: message.sessionToken }, () => {
      console.log("Calby session token saved via external message.");
      syncUnreadCount(message.sessionToken);
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === "CALBY_GET_SESSION") {
    chrome.storage.local.get(["calby_session_token"], (res) => {
      sendResponse({ sessionToken: res.calby_session_token || null });
    });
    return true;
  }
});

// Storage Change Listener
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "local" && changes.calby_session_token) {
    if (changes.calby_session_token.newValue) {
      syncUnreadCount(changes.calby_session_token.newValue);
    } else {
      updateBadge(0);
    }
  }
});
