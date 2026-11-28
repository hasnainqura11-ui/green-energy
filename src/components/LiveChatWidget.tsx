import type { User } from 'firebase/auth';
import { MessageSquare, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ensureCustomerChatThread,
  sendSupportMessage,
  signInWithGoogle,
  subscribeChatMessages,
} from '../lib/firebase';
import type { SupportMessageRecord } from '../types/solar';

interface LiveChatWidgetProps {
  user: User | null;
}

export function LiveChatWidget({ user }: LiveChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !user) return;
    let unsub: (() => void) | undefined;
    let cancelled = false;

    void ensureCustomerChatThread(user).then((id) => {
      if (cancelled) return;
      setChatId(id);
      unsub = subscribeChatMessages(id, setMessages);
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [open, user]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setErrorMsg('');
    setSending(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await signInWithGoogle();
      }
      const activeChatId = chatId || (await ensureCustomerChatThread(activeUser));
      if (!chatId) setChatId(activeChatId);
      await sendSupportMessage(activeUser, activeChatId, draft.trim(), 'customer');
      setDraft('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open ? (
        <div
          role="dialog"
          aria-label="Live Solar Support Chat"
          className="w-[340px] sm:w-[370px] bg-white border border-[#D4DDD8] rounded-2xl shadow-xl overflow-hidden flex flex-col"
        >
          <div className="bg-[#0D1F18] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold">Green Energy Live Support</p>
              <p className="text-[11px] text-[#B6D4C5]">Skardu Engineering Desk · Direct Chat</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close live chat"
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-72 overflow-y-auto p-4 space-y-3 bg-[#F7F8F7]">
            <div className="bg-white border border-[#E6EAE8] rounded-xl p-3 text-xs text-[#4B5953] leading-relaxed">
              Welcome to Green Energy Skardu. Ask about 3kW–20kW solar quotes, MPPT converters,
              winter LiFePO4 batteries, or site survey slots.
            </div>

            {!user && (
              <div className="bg-white border border-[#E6EAE8] rounded-xl p-4 text-center space-y-2.5">
                <p className="text-xs text-[#4B5953]">
                  Sign in with Google to start a live tracked support conversation with our Skardu
                  engineers.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-4 py-2 rounded-full bg-[#111815] text-white text-xs font-medium hover:bg-[#146B47] transition-colors cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            )}

            {messages.map((m) => {
              const isCustomer = m.senderRole === 'customer';
              return (
                <div
                  key={m.messageId}
                  className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                      isCustomer
                        ? 'bg-[#146B47] text-white'
                        : 'bg-white border border-[#E6EAE8] text-[#111815]'
                    }`}
                  >
                    <p className="font-semibold text-[10px] opacity-80 mb-0.5">{m.senderName}</p>
                    <p>{m.text}</p>
                  </div>
                </div>
              );
            })}
            <div ref={listEndRef} />
          </div>

          {errorMsg && (
            <p className="px-4 py-1.5 text-[11px] text-red-700 bg-red-50 border-t border-red-200">
              {errorMsg}
            </p>
          )}

          <form
            onSubmit={handleSend}
            className="p-3 bg-white border-t border-[#E6EAE8] flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1000}
              placeholder="Write your solar question..."
              className="flex-1 px-3 py-2 text-xs border border-[#D4DDD8] rounded-full focus:outline-none focus:border-[#146B47]"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#111815] text-white flex items-center justify-center hover:bg-[#146B47] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open live support chat"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111815] text-white text-xs font-medium shadow-lg hover:bg-[#146B47] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>Live Support</span>
        </button>
      )}
    </div>
  );
}
