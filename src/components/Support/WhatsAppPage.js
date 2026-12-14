import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCheck,
  faCommentDots,
  faMagnifyingGlass,
  faPaperPlane,
} from "@fortawesome/free-solid-svg-icons";
import TicketsTabs from "./TicketsTabs";
import Avatar from "./Avatar";
import UnreadBadge from "./UnreadBadge";
import { WHATSAPP_PATH, whatsappPath } from "./paths";
import { dayKey, formatClock, formatDayLabel, formatListTime, splitLinks } from "./format";
import { getConversations, getMessages, isWhatsAppConfigured, markRead, sendText } from "./whatsappApi";
import "./support.css";

const LIST_POLL_MS = 8000;
const THREAD_POLL_MS = 5000;
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_LENGTH = 4000;

const iso = (ts) => new Date(Number(ts)).toISOString();
const niceName = (c) => c.name || (c.phone ? `+${c.phone}` : "Customer");
const bodyOf = (m) => m.text || (m.type && m.type !== "text" ? `[${m.type} - open it on the store phone]` : "");

// Fill the window below the header (same trick as Live chat).
function useFillViewport(ref, key) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = () => {
      const panel = el.closest(".main-panel");
      const top = el.getBoundingClientRect().top + (panel ? panel.scrollTop : 0);
      el.style.height = `${Math.max(window.innerHeight - top - 20, 420)}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [ref, key]);
}

function Text({ text }) {
  return splitLinks(text).map((p, i) =>
    p.href ? (
      <a key={i} href={p.href} target="_blank" rel="noopener noreferrer">
        {p.text}
      </a>
    ) : (
      <React.Fragment key={i}>{p.text}</React.Fragment>
    )
  );
}

function List({ conversations, loaded, error, activePhone }) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const unreadCount = conversations.filter((c) => c.unread > 0).length;
  const visible = useMemo(() => {
    let list = conversations;
    if (tab === "unread") list = list.filter((c) => c.unread > 0 || c.phone === activePhone);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((c) => (c.name || "").toLowerCase().includes(q) || c.phone.includes(q));
    return list;
  }, [conversations, tab, search, activePhone]);

  let empty = null;
  if (!loaded) empty = error ? `Couldn't load conversations (${error.message}). Retrying…` : "Loading…";
  else if (visible.length === 0) empty = search.trim() ? "No matches" : tab === "unread" ? "You're all caught up" : "No WhatsApp conversations yet";

  return (
    <section className="support-list-pane" aria-label="WhatsApp conversations">
      <div className="support-list-header">
        <div className="aurora-pill-row support-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "all"} className={`aurora-pill${tab === "all" ? " active" : ""}`} onClick={() => setTab("all")}>
            All
          </button>
          <button type="button" role="tab" aria-selected={tab === "unread"} className={`aurora-pill${tab === "unread" ? " active" : ""}`} onClick={() => setTab("unread")}>
            Unread ({unreadCount})
          </button>
        </div>
        <label className="support-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or number" aria-label="Search WhatsApp conversations" />
        </label>
      </div>
      <ul className="support-list">
        {visible.map((c) => (
          <li key={c.phone} className="support-row-item">
            <Link
              to={whatsappPath(c.phone)}
              className={`support-row${c.phone === activePhone ? " is-selected" : ""}${c.unread > 0 ? " is-unread" : ""}`}
              aria-current={c.phone === activePhone ? "page" : undefined}
            >
              <Avatar seed={c.phone} name={niceName(c)} size={42} />
              <span className="support-row-main">
                <span className="support-row-line">
                  <span className="support-row-name">{niceName(c)}</span>
                  <span className="support-row-time">{c.lastTs ? formatListTime(iso(c.lastTs)) : ""}</span>
                </span>
                {c.name && <span className="support-row-email">+{c.phone}</span>}
                <span className="support-row-line">
                  <span className="support-row-preview">
                    {c.lastDirection === "out" && <span className="support-row-you">You: </span>}
                    {c.lastText}
                  </span>
                  <UnreadBadge count={c.unread} />
                </span>
              </span>
            </Link>
          </li>
        ))}
        {empty && <li className="support-empty-note">{empty}</li>}
      </ul>
    </section>
  );
}

function Thread({ phone, conversation, onBack, onChanged }) {
  const [messages, setMessages] = useState(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const scrollRef = useRef(null);
  const atBottom = useRef(true);
  const lastCount = useRef(0);

  const load = useCallback(async () => {
    try {
      const list = await getMessages(phone);
      setMessages(list);
    } catch (e) {
      setMessages((m) => m || []);
    }
  }, [phone]);

  useEffect(() => {
    load();
    markRead(phone).then(onChanged).catch(() => {});
    const id = setInterval(() => {
      if (!document.hidden) load();
    }, THREAD_POLL_MS);
    return () => clearInterval(id);
  }, [phone, load, onChanged]);

  // New inbound message while this chat is open: clear its unread again.
  const lastInTs = useMemo(() => {
    const ins = (messages || []).filter((m) => m.direction === "in");
    return ins.length ? ins[ins.length - 1].ts : 0;
  }, [messages]);
  useEffect(() => {
    if (lastInTs) markRead(phone).then(onChanged).catch(() => {});
  }, [lastInTs, phone, onChanged]);

  const all = useMemo(() => messages || [], [messages]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (all.length !== lastCount.current && (atBottom.current || lastCount.current === 0)) {
      el.scrollTop = el.scrollHeight;
    }
    lastCount.current = all.length;
  }, [all]);

  const windowOpen = lastInTs && Date.now() - Number(lastInTs) < WINDOW_MS;

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setSendError("");
    try {
      await sendText(phone, text, "admin");
      setDraft("");
      atBottom.current = true;
      await load();
      onChanged();
    } catch (e) {
      setSendError(e.message || "Couldn't send");
    } finally {
      setSending(false);
    }
  };

  const name = conversation ? niceName(conversation) : `+${phone}`;
  const items = [];
  let prevDay = null;
  all.forEach((m, i) => {
    const t = iso(m.ts);
    const day = dayKey(t);
    if (day !== prevDay) {
      items.push(
        <div key={`d:${day}`} className="support-day" role="separator">
          <span>{formatDayLabel(t)}</span>
        </div>
      );
      prevDay = day;
    }
    const mine = m.direction === "out";
    const prev = all[i - 1];
    const next = all[i + 1];
    const grouped = prev && prev.direction === m.direction && dayKey(iso(prev.ts)) === day;
    const last = !(next && next.direction === m.direction && dayKey(iso(next.ts)) === day);
    items.push(
      <div key={m.id} className={`support-msg ${mine ? "is-mine" : "is-theirs"}${grouped ? " is-grouped" : ""}${last ? " is-last" : ""}`}>
        <div className="support-msg-row">
          {!mine && (last ? <Avatar seed={phone} name={name} size={28} /> : <span className="support-msg-avatar-gap" aria-hidden="true" />)}
          <div className="support-bubble">
            <div className="support-bubble-text">
              <Text text={bodyOf(m)} />
            </div>
          </div>
        </div>
        {last && (
          <div className="support-msg-meta">
            <time dateTime={t}>{formatClock(t)}</time>
            {mine && m.sentBy && m.sentBy !== "admin" ? <span> · {m.sentBy}</span> : null}
            {mine && <FontAwesomeIcon icon={faCheck} className="support-status" title="Sent" aria-label="Sent" />}
          </div>
        )}
      </div>
    );
  });

  return (
    <div className="support-thread">
      <header className="support-thread-header">
        <button type="button" className="support-icon-btn support-back" onClick={onBack} aria-label="Back to conversations">
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <Avatar seed={phone} name={name} size={40} />
        <div className="support-thread-who">
          <div className="support-thread-name">{name}</div>
          <div className="support-thread-sub">+{phone} · WhatsApp</div>
        </div>
      </header>

      <div className="support-scroll-wrap">
        <div
          className="support-messages"
          ref={scrollRef}
          onScroll={() => {
            const el = scrollRef.current;
            atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
          role="region"
          aria-label={`WhatsApp messages with ${name}`}
          tabIndex={0}
        >
          <div className="support-messages-inner">
            {messages === null && <div className="support-history-note">Loading conversation…</div>}
            {messages && messages.length === 0 && <div className="support-history-note">No messages yet</div>}
            {items}
          </div>
        </div>
      </div>

      <form
        className="support-composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        {sendError && (
          <div className="support-tray">
            <p className="support-tray-error" role="alert">
              Not sent: {sendError}
            </p>
          </div>
        )}
        {messages && !windowOpen && (
          <p className="support-composer-hint" style={{ color: "#fde68a" }}>
            This customer last wrote more than 24 hours ago. WhatsApp only delivers free-form replies within 24 hours of
            their last message, so this may fail.
          </p>
        )}
        <div className="support-composer-row">
          <div className="support-composer-box">
            <textarea
              rows={1}
              value={draft}
              maxLength={MAX_LENGTH}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Write a WhatsApp reply…"
              aria-label={`Reply to ${name}`}
            />
          </div>
          <button type="submit" className="support-send" disabled={sending || !draft.trim()} aria-label="Send reply">
            <FontAwesomeIcon icon={faPaperPlane} />
          </button>
        </div>
        <p className="support-composer-hint">
          <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line · text only for now (open
          photos and voice notes on the store phone)
        </p>
      </form>
    </div>
  );
}

function WhatsAppPage() {
  const navigate = useNavigate();
  const { phone: rawPhone } = useParams();
  const activePhone = rawPhone ? decodeURIComponent(rawPhone) : null;
  const [conversations, setConversations] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const shellRef = useRef(null);
  useFillViewport(shellRef, Boolean(activePhone));

  const refresh = useCallback(async () => {
    try {
      setConversations(await getConversations());
      setError(null);
      setLoaded(true);
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    if (!isWhatsAppConfigured) return undefined;
    refresh();
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, LIST_POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  const unreadTotal = conversations.reduce((n, c) => n + (c.unread || 0), 0);
  const conversation = activePhone ? conversations.find((c) => c.phone === activePhone) : null;

  useEffect(
    () => () => {
      document.title = "Mesob Store";
    },
    []
  );

  return (
    <>
      <Helmet>
        <title>{`${unreadTotal > 0 ? `(${unreadTotal}) ` : ""}WhatsApp - Mesob Store`}</title>
      </Helmet>
      <div className="content support-page">
        {!isWhatsAppConfigured ? (
          <>
            <TicketsTabs />
            <div className="support-card">
              <span className="support-card-icon" aria-hidden="true">
                <FontAwesomeIcon icon={faCommentDots} />
              </span>
              <h3>WhatsApp isn't set up yet</h3>
              <p>
                Add <code>REACT_APP_WHATSAPP_API_KEY</code> to the build, then rebuild.
              </p>
            </div>
          </>
        ) : (
          <div className={`support-inbox${activePhone ? " has-thread" : ""}`}>
            <div className="support-toolbar">
              <TicketsTabs />
            </div>
            <div ref={shellRef} className="support-shell">
              <List conversations={conversations} loaded={loaded} error={error} activePhone={activePhone} />
              <section className="support-thread-pane" aria-label="Conversation">
                {activePhone ? (
                  <Thread
                    key={activePhone}
                    phone={activePhone}
                    conversation={conversation}
                    onBack={() => navigate(WHATSAPP_PATH)}
                    onChanged={refresh}
                  />
                ) : (
                  <div className="support-select">
                    <span className="support-select-icon" aria-hidden="true">
                      <FontAwesomeIcon icon={faCommentDots} />
                    </span>
                    <h3>WhatsApp messages</h3>
                    <p>
                      {unreadTotal > 0
                        ? `${unreadTotal} unread ${unreadTotal === 1 ? "message" : "messages"}. Pick a conversation to reply.`
                        : "Pick a conversation to read and reply."}
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default WhatsAppPage;
