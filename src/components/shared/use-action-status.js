import { useRef, useState } from "react";

export default function useActionStatus() {
  const [notice, setNotice] = useState(null);
  const running = useRef(false);

  async function runAction({ pending, success, failure }, action) {
    if (running.current) return false;

    running.current = true;
    setNotice({ type: "pending", message: pending });

    try {
      await action();
      setNotice({ type: "success", message: success });
      return true;
    } catch (error) {
      setNotice({ type: "error", message: error instanceof Error && error.message ? error.message : failure });
      return false;
    } finally {
      running.current = false;
    }
  }

  return { notice, runAction, setNotice };
}

