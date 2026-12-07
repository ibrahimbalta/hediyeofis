"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useI18n } from "@/components/i18n/I18nProvider";

export interface EventChartPoint {
  name: string;
  katilan: number;
  tercih: number;
}

export function AdminAnalyticsChart({ data }: { data: EventChartPoint[] }) {
  const { locale } = useI18n();
  const c =
    locale === "tr"
      ? {
          emptyTitle: "Henüz grafik verisi yok",
          emptyDesc:
            "Etkinlik oluşturdukça katılım ve hediye tercihi istatistikleri burada canlı olarak görüntülenecektir.",
          joined: "Katılan Çalışan",
          wishlist: "Tercih Giren",
        }
      : locale === "de"
        ? {
            emptyTitle: "Noch keine Diagrammdaten",
            emptyDesc:
              "Sobald Sie Events erstellen, erscheinen hier Live-Statistiken zu Teilnahme und Wunschlisten.",
            joined: "Teilnehmende",
            wishlist: "Wunschlisten",
          }
        : {
            emptyTitle: "No chart data yet",
            emptyDesc:
              "Once you create events, live participation and wishlist completion metrics will appear here.",
            joined: "Joined Employees",
            wishlist: "Wishlists Filled",
          };

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={<BarChart3 className="h-5 w-5" />}
        title={c.emptyTitle}
        description={c.emptyDesc}
        className="py-8"
      />
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EDE5DC" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#82747B", fontSize: 11 }}
            axisLine={{ stroke: "#EDE5DC" }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#82747B", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#FAF6EF" }}
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #EDE5DC",
              borderRadius: "12px",
              fontSize: "12px",
              boxShadow: "0 6px 20px rgba(84,19,41,0.08)",
            }}
          />
          <Bar
            dataKey="katilan"
            name={c.joined}
            fill="#7B1738"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
          <Bar
            dataKey="tercih"
            name={c.wishlist}
            fill="#D7B66D"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
