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
import { formatDateTimeTR } from "@/lib/format";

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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [closed, setClosed] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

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
        toast.error(json.error || "Mesaj gönderilemedi.");
      } else {
        setMessages((prev) => [...prev, json.message]);
        setBody("");
      }
    } finally {
      setSending(false);
    }
  }

  if (loading) return <LoadingState message="Mesajlar yükleniyor..." />;

  return (
    <Card>
      <CardContent className="pt-5 space-y-4">
        <div className="min-h-[240px] max-h-[420px] overflow-y-auto space-y-3 pr-1">
          {messages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-5 w-5" />}
              title={emptyTitle}
              description="Kimliğiniz gizli tutularak ipucu sorabilir veya cevap verebilirsiniz."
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
                  {m.mine ? "Sen" : "Gizli Arkadaş"} · {formatDateTimeTR(m.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>

        {!enabled ? (
          <p className="text-xs text-muted border-t border-border pt-3">
            Bu etkinlikte anonim mesajlaşma kapalıdır.
          </p>
        ) : closed ? (
          <p className="text-xs text-muted border-t border-border pt-3">
            Etkinlik tamamlandığı veya çekiliş yapılmadığı için mesajlaşma kapalıdır.
          </p>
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
                Anonim Gönder
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export function MessagesClient({ eventId }: { eventId: string }) {
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href={`/etkinlikler/${eventId}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Etkinliğe Dön
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Lock className="h-3.5 w-3.5 text-success" />
          Kimlikler gizli tutulur
        </span>
      </div>

      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-primary-deep">
          Gizli Mesajlaşma
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Sürprizi bozmadan beden, renk veya hediye tercihi hakkında soru sorun.
        </p>
      </div>

      <Tabs defaultValue="giver">
        <TabsList>
          <TabsTrigger value="giver">Hediye Alacağım Kişiye Sor</TabsTrigger>
          <TabsTrigger value="receiver">Gizli Hediye Arkadaşım</TabsTrigger>
        </TabsList>

        <TabsContent value="giver">
          <ThreadPane
            eventId={eventId}
            role="giver"
            emptyTitle="Henüz soru sormadınız"
            placeholder="Örn: Kitap okumayı sevdiğini gördüm. Roman mı yoksa kişisel gelişim kitapları mı tercih edersin?"
          />
        </TabsContent>

        <TabsContent value="receiver">
          <ThreadPane
            eventId={eventId}
            role="receiver"
            emptyTitle="Gizli hediye arkadaşından henüz mesaj yok"
            placeholder="Gizli hediye arkadaşına yanıt yaz..."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
