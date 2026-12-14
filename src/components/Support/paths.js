// Live chat lives under Tickets: /admin/tickets/chat[/<userId>].
export const TICKETS_PATH = "/admin/tickets";
export const CHAT_PATH = "/admin/tickets/chat";

export const CHAT_PATH_RE = /^\/admin\/tickets\/chat(?:\/([^/]+))?\/?$/;

export const conversationPath = (userId) => `${CHAT_PATH}/${encodeURIComponent(userId)}`;

// WhatsApp lives under Tickets too: /admin/tickets/whatsapp[/<phone>].
export const WHATSAPP_PATH = "/admin/tickets/whatsapp";
export const whatsappPath = (phone) => `${WHATSAPP_PATH}/${encodeURIComponent(phone)}`;
