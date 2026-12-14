// WhatsApp inbox API (AWS Lambda "whatsapp-api"). The URL is public; the key
// comes from the build (REACT_APP_WHATSAPP_API_KEY, a GitHub secret).
export const WHATSAPP_API_URL = (
  process.env.REACT_APP_WHATSAPP_API_URL ||
  "https://tptwt2yeesjd2gtgcwkfarrsrm0ehiso.lambda-url.us-east-1.on.aws"
).replace(/\/+$/, "");
const KEY = process.env.REACT_APP_WHATSAPP_API_KEY || "";

export const isWhatsAppConfigured = Boolean(KEY);

async function call(path, options = {}) {
  const res = await fetch(`${WHATSAPP_API_URL}${path}`, {
    ...options,
    headers: { "x-api-key": KEY, "content-type": "application/json" },
  });
  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    /* empty body */
  }
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.code = data.code;
    throw err;
  }
  return data;
}

export const getConversations = () => call("/conversations").then((d) => d.conversations || []);
export const getMessages = (phone) =>
  call(`/messages?phone=${encodeURIComponent(phone)}`).then((d) => d.messages || []);
export const markRead = (phone) => call("/read", { method: "POST", body: JSON.stringify({ phone }) });
export const sendText = (phone, text, sentBy) =>
  call("/send", { method: "POST", body: JSON.stringify({ phone, text, sentBy }) });
