import { useEffect, useState } from "react";

const DEFAULT_MESSAGE_DURATION = 5_000;

export function useSignInMessage() {
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const [durationMs, setDurationMs] = useState(DEFAULT_MESSAGE_DURATION);

  function showMessage(nextMessage, requestedDuration = DEFAULT_MESSAGE_DURATION) {
    const safeDuration = Math.max(5_000, Math.min(60_000, Number(requestedDuration) || DEFAULT_MESSAGE_DURATION));
    setMessage(nextMessage);
    setDurationMs(safeDuration);
    setRevision((currentRevision) => currentRevision + 1);
  }

  function dismissMessage() {
    setMessage("");
  }

  useEffect(() => {
    if (!message) return undefined;
    const timeoutId = window.setTimeout(() => setMessage(""), durationMs);
    return () => window.clearTimeout(timeoutId);
  }, [message, revision, durationMs]);

  return {
    message,
    messageRevision: revision,
    messageDuration: durationMs,
    showMessage,
    dismissMessage,
  };
}
