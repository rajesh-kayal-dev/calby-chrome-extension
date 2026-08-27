// Content script for Calby Web App handoff

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (!event.data || typeof event.data !== "object") return;

  if (event.data.type === "CALBY_SESSION_HANDOFF" && event.data.sessionToken) {
    chrome.runtime.sendMessage(
      {
        type: "CALBY_SET_SESSION",
        sessionToken: event.data.sessionToken,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          console.warn("Calby Extension postMessage handoff error:", chrome.runtime.lastError.message);
        } else if (response?.success) {
          console.log("Calby Extension: Session token synchronized successfully.");
        }
      }
    );
  }
});
