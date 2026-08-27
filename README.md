# Calby Chrome Extension

Quick capture and personal conversational assistant for tasks, money, reminders, and calendar right inside Google Chrome.

---

## What is Calby?

Calby is a conversational personal assistant that helps users manage tasks, reminders, calendar activity, notifications, and pending items directly from the browser without context switching.

---

## Features

- **Ask Calby**: Stream responses directly from your personal AI assistant.
- **Add Tasks**: Instantly capture items to your task list.
- **Create Reminders**: Set time-based notifications for your schedule.
- **Save Selected Webpage Text**: Highlight text on any website, right-click, and convert it into a task, reminder, or assistant prompt.
- **Notifications**: View categorized updates for calendar events, reminders, tasks, and ledger items.
- **Dynamic Unread Badge**: Extension toolbar badge shows exact unread count and disappears automatically when count is zero.
- **Quick Access to Calby**: Deep-link to your main Calby workspace with one click.
- **Connected Account Support**: Synchronizes securely with your existing Calby account and user-configured AI providers.

---

## Installation

1. Download the latest release package (`calby-extension-v1.0.0.zip`) from [GitHub Releases](https://github.com/rajesh-kayal-dev/calby-chrome-extension/releases).
2. Extract the ZIP file into a local folder on your computer.
3. Open Google Chrome and navigate to `chrome://extensions`.
4. Enable **Developer Mode** using the toggle in the top-right corner.
5. Click the **Load unpacked** button.
6. Select the extracted extension folder.
7. Click the extension puzzle icon in Chrome and **Pin Calby** to your toolbar for quick access.

---

## Usage

### Quick Chat & Assistant Prompts
Open the Calby popup and type or tap quick prompts:
- *"Remind me tomorrow at 9 AM to call Rahul."*
- *"Add buy printer paper to my tasks."*
- *"What's pending with Rahul?"*
- *"What's on my calendar today?"*

### Webpage Right-Click Capture
1. Select text on any webpage.
2. Right-click the highlighted text.
3. Hover over **Save to Calby**.
4. Choose **Add as Task**, **Create Reminder**, or **Ask Calby**.

---

## Notifications

The extension features dynamic 1-to-1 unread badge synchronization:
- **0 Unread**: Toolbar badge disappears completely.
- **1–99 Unread**: Displays exact numeric count.
- **99+ Unread**: Displays `99+`.

When you open the Notification Center or click **Mark all read**, the unread count updates immediately and the badge disappears.

---

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run TypeScript typecheck
npm run typecheck

# Build production bundle
npm run build
```

---

## Environment

Configure environment variables in `.env` (refer to `.env.example`):

```env
# Calby Web Workspace Application URL
VITE_CALBY_WEB_URL=http://localhost:3000

# Calby Backend API Base URL
VITE_EXTENSION_API_BASE_URL=http://localhost:4000
```

---

## Architecture

```
Chrome Extension Popup (React 19 + TypeScript)
      ↓
Background Service Worker (Manifest V3 ES Module)
      ↓
Content Script (Web App Session Handoff)
      ↓
Calby Backend Platform API (Node.js / Express)
      ↓
Database / Google Calendar / AI Providers
```

---

## Security

- **Zero Credentials in Extension**: Provider API keys, OAuth client secrets, and database credentials are **never** stored or exposed inside the extension codebase.
- **Minimal Permissions**: Requests only necessary permissions (`storage`, `contextMenus`, `notifications`, `activeTab`, `alarms`).
- **Encrypted Session Handoff**: Token synchronized safely via Descope authentication into `chrome.storage.local`.

---

## Releases

Download official releases and source code packages directly from the [Calby Extension Releases](https://github.com/rajesh-kayal-dev/calby-chrome-extension/releases) page.
