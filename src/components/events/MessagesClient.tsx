"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Lock, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { EmptyState, LoadingState } from "@/components/ui/states";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/components/i18n/I18nProvider";

interface ChatMessage {
  id: string;
  direction: string;
  body: string;
  createdAt: string;
  mine: boolean;
}

function ThreadPane({
  eventId,
  role,
  emptyTitle,
  placeholder,
}: {
  eventId: string;
  role: "giver" | "receiver";
  emptyTitle: string;
  placeholder: string;
}) {
  const { locale } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [closed, setClosed] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const dateLocale = locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US";
  const fmtDateTime = (iso: string) =>
    new Intl.DateTimeFormat(dateLocale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const c =
    locale === "tr"
      ? {
          errSend: "Mesaj gönderilemedi.",
          loading: "Mesajlar yükleniyor...",
          emptyDesc: "Kimliğiniz gizli tutularak ipucu sorabilir veya cevap verebilirsiniz.",
          you: "Sen",
          secretFriend: "Gizli Arkadaş",
          disabled: "Bu etkinlikte anonim mesajlaşma kapalıdır.",
          closed: "Etkinlik tamamlandığı veya çekiliş yapılmadığı için mesajlaşma kapalıdır.",
          sendAnon: "Anonim Gönder",
        }
      : locale === "de"
        ? {
            errSend: "Nachricht konnte nicht gesendet werden.",
            loading: "Nachrichten werden geladen...",
            emptyDesc: "Stelle anonym Rückfragen oder antworte, ohne deine Identität preiszugeben.",
            you: "Du",
            secretFriend: "Geheimer Wichtel",
            disabled: "Anonyme Nachrichten sind für dieses Event deaktiviert.",
            closed: "Nachrichten sind geschlossen, da das Event beendet oder noch nicht ausgelost ist.",
            sendAnon: "Anonym senden",
          }
        : {
            errSend: "Could not send message.",
            loading: "Loading messages...",
            emptyDesc: "Ask for hints or reply while keeping your identity completely secret.",
            you: "You",
            secretFriend: "Secret Match",
            disabled: "Anonymous messaging is disabled for this event.",
            closed: "Messaging is closed because the event has ended or hasn't been drawn yet.",
            sendAnon: "Send Anonymously",
          };

  async function load() {
    try {
      const res = await fetch(`/api/events/${eventId}/messages?role=${role}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const d = await res.json();
        setMessages(d.messages || []);
        setClosed(Boolean(d.closed));
        setEnabled(Boolean(d.messagingEnabled));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, role]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/events/${eventId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, body: body.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || c.errSend);
      } else {
        setMessages((prev) => [...prev, json.message]);
        setBody("");
      }
    } finally {
      setSending(false);
    }
  }

  if (loading) return <LoadingState message={c.loading} />;

  return (
    <Card>
      <CardContent className="pt-5 space-y-4">
        <div className="min-h-[240px] max-h-[420px] overflow-y-auto space-y-3 pr-1">
          {messages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-5 w-5" />}
              title={emptyTitle}
              description={c.emptyDesc}
              className="py-10"
            />
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.mine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.mine
                      ? "bg-primary text-white rounded-br-sm"
                      : "bg-background border border-border text-foreground rounded-bl-sm"
                  }`}
                >
                  {m.body}
                </div>
                <span className="text-[10px] text-muted mt-1 px-1">
                  {m.mine ? c.you : c.secretFriend} · {fmtDateTime(m.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>

        {!enabled ? (
          <p className="text-xs text-muted border-t border-border pt-3">{c.disabled}</p>
        ) : closed ? (
          <p className="text-xs text-muted border-t border-border pt-3">{c.closed}</p>
        ) : (
          <form onSubmit={handleSend} className="space-y-2 border-t border-border pt-4">
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={500}
              placeholder={placeholder}
              className="min-h-[72px]"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted tabular-nums">
                {body.length} / 500
              </span>
              <Button type="submit" size="sm" loading={sending} disabled={!body.trim()}>
                <Send className="h-3.5 w-3.5" />
                {c.sendAnon}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function MessagesClient({ eventId }: { eventId: string }) {
  const { locale } = useI18n();
  const c =
    locale === "tr"
      ? {
          back: "Etkinliğe Dön",
          hidden: "Kimlikler gizli tutulur",
          title: "Gizli Mesajlaşma",
          subtitle: "Sürprizi bozmadan beden, renk veya hediye tercihi hakkında soru sorun.",
          tabGiver: "Hediye Alacağım Kişiye Sor",
          tabReceiver: "Gizli Hediye Arkadaşım",
          giverEmpty: "Henüz soru sormadınız",
          giverPh:
            "Örn: Kitap okumayı sevdiğini gördüm. Roman mı yoksa kişisel gelişim kitapları mı tercih edersin?",
          receiverEmpty: "Gizli hediye arkadaşından henüz mesaj yok",
          receiverPh: "Gizli hediye arkadaşına yanıt yaz...",
        }
      : locale === "de"
        ? {
            back: "Zurück zum Event",
            hidden: "Identitäten bleiben geheim",
            title: "Geheime Nachrichten",
            subtitle:
              "Stelle anonyme Fragen zu Größe, Farben oder Vorlieben, ohne die Überraschung zu verderben.",
            tabGiver: "Mein Match fragen",
            tabReceiver: "Mein geheimer Wichtel",
            giverEmpty: "Noch keine Fragen gestellt",
            giverPh:
              "z. B. Ich habe gesehen, du liebst Bücher — eher Romane oder Sachbücher?",
            receiverEmpty: "Noch keine Nachrichten von deinem geheimen Wichtel",
            receiverPh: "Antworte deinem geheimen Wichtel...",
          }
        : {
            back: "Back to Event",
            hidden: "Identities stay private",
            title: "Secret Messaging",
            subtitle:
              "Ask about sizes, colors, or gift preferences without spoiling the surprise.",
            tabGiver: "Ask My Match",
            tabReceiver: "My Secret Giver",
            giverEmpty: "You haven't asked a question yet",
            giverPh:
              "e.g. I saw you love reading — do you prefer fiction novels or non-fiction?",
            receiverEmpty: "No messages from your secret giver yet",
            receiverPh: "Write a reply to your secret giver...",
          };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href={`/etkinlikler/${eventId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {c.back}
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Lock className="h-3.5 w-3.5 text-success" />
          {c.hidden}
        </span>
      </div>

      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          {c.title}
        </h1>
        <p className="text-sm text-muted mt-0.5">{c.subtitle}</p>
      </div>

      <Tabs defaultValue="giver">
        <TabsList>
          <TabsTrigger value="giver">{c.tabGiver}</TabsTrigger>
          <TabsTrigger value="receiver">{c.tabReceiver}</TabsTrigger>
        </TabsList>

        <TabsContent value="giver">
          <ThreadPane
            eventId={eventId}
            role="giver"
            emptyTitle={c.giverEmpty}
            placeholder={c.giverPh}
          />
        </TabsContent>

        <TabsContent value="receiver">
          <ThreadPane
            eventId={eventId}
            role="receiver"
            emptyTitle={c.receiverEmpty}
            placeholder={c.receiverPh}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
