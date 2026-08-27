export interface FormattedError {
  title: string;
  message: string;
  actionText?: string;
  actionType?: "connect_calendar" | "reconnect" | "configure_ai" | "retry";
  rawCode?: string;
}

export function formatHumanReadableError(error: any): FormattedError {
  const errMsg = typeof error === "string" ? error : error?.message || "";
  const errCode = error?.code || error?.errorCode || "";

  if (
    errCode === "CONNECTION_REQUIRED" ||
    errMsg.includes("google_calendar") ||
    errMsg.includes("requires connecting google_calendar")
  ) {
    return {
      title: "Google Calendar Disconnected",
      message: "Google Calendar isn't connected yet. Connect your calendar to let Calby check availability and schedule meetings.",
      actionText: "Connect Calendar",
      actionType: "connect_calendar",
      rawCode: "CONNECTION_REQUIRED",
    };
  }

  if (
    errCode === "UNAUTHORIZED" ||
    errMsg.includes("Session expired") ||
    errMsg.includes("Unauthorized") ||
    errMsg.includes("401")
  ) {
    return {
      title: "Session Expired",
      message: "Your session has expired. Please re-authenticate with Calby.",
      actionText: "Sign In Again",
      actionType: "reconnect",
      rawCode: "UNAUTHORIZED",
    };
  }

  if (
    errCode === "NO_AI_PROVIDER" ||
    errMsg.includes("provider configuration missing") ||
    errMsg.includes("LLM provider")
  ) {
    return {
      title: "AI Provider Required",
      message: "No active AI provider configured. Select your preferred provider in Settings.",
      actionText: "Configure AI",
      actionType: "configure_ai",
      rawCode: "NO_AI_PROVIDER",
    };
  }

  if (errMsg.includes("Failed to fetch") || errMsg.includes("NetworkError") || errMsg.includes("Unable to connect")) {
    return {
      title: "Connection Failed",
      message: "Calby couldn't connect right now. Please verify your backend server is running.",
      actionText: "Try Again",
      actionType: "retry",
      rawCode: "NETWORK_ERROR",
    };
  }

  if (errMsg.includes("429") || errMsg.includes("Rate limit")) {
    return {
      title: "Too Many Requests",
      message: "Rate limit reached. Please wait a moment before sending another request.",
      actionText: "Try Again",
      actionType: "retry",
      rawCode: "RATE_LIMITED",
    };
  }

  return {
    title: "Something Went Wrong",
    message: errMsg || "An unexpected error occurred. Please try again.",
    actionText: "Try Again",
    actionType: "retry",
  };
}
