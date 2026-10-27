import { useEffect, useState } from "react";

const MESSAGE_DURATION = 5_000;

export function useSignInMessage() {
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);

  function showMessage(nextMessage) {
    setMessage(nextMessage);
    setRevision((currentRevision) => currentRevision + 1);
  }

  function dismissMessage() {
    setMessage("");
  }

  useEffect(() => {
    if (!message) return undefined;

    const timeoutId = window.setTimeout(() => setMessage(""), MESSAGE_DURATION);

    return () => window.clearTimeout(timeoutId);
  }, [message, revision]);

  return {
    message,
    messageRevision: revision,
    showMessage,
    dismissMessage,
  };
}
