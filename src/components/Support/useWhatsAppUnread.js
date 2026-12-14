import { useEffect, useState } from "react";
import { getConversations, isWhatsAppConfigured } from "./whatsappApi";

// Total unread WhatsApp messages, for the badge on the tab. A slow poll
// (admin staff are often on slow connections); the WhatsApp page itself
// polls faster.
export default function useWhatsAppUnread(intervalMs = 30000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!isWhatsAppConfigured) return undefined;
    let stop = false;
    const tick = () => {
      if (document.hidden) return;
      getConversations()
        .then((list) => {
          if (!stop) setCount(list.reduce((n, c) => n + (c.unread || 0), 0));
        })
        .catch(() => {});
    };
    tick();
    const id = setInterval(tick, intervalMs);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [intervalMs]);
  return count;
}
