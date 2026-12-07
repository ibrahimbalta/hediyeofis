import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { EventStatus, PlanTier, SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/security";

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
  handlers: {},
}));

import { auth } from "@/lib/auth";
import { POST as createCompany } from "@/app/api/companies/route";
import { POST as createInvite } from "@/app/api/companies/[companyId]/invitations/route";
import { POST as acceptInvite } from "@/app/api/invitations/[token]/route";
import { POST as createEvent } from "@/app/api/events/route";
import { POST as participateEvent } from "@/app/api/events/[eventId]/participate/route";
import { PUT as saveWishlist } from "@/app/api/events/[eventId]/wishlist/route";
import { POST as runDraw } from "@/app/api/events/[eventId]/draw/route";
import { GET as getEventDetail, PATCH as patchEvent } from "@/app/api/events/[eventId]/route";
import { GET as getSuggestions } from "@/app/api/events/[eventId]/suggestions/route";
import { GET as getMessages, POST as postMessage } from "@/app/api/events/[eventId]/messages/route";
import { PUT as saveGiftCard } from "@/app/api/events/[eventId]/gift-card/route";
import { GET as getReceivedCard } from "@/app/api/events/[eventId]/received-card/route";
import { POST as checkout } from "@/app/api/billing/checkout/route";
import { GET as cronRecurring } from "@/app/api/cron/recurring/route";
import { POST as createQuickDraw } from "@/app/api/quick-draw/route";
import { GET as revealQuickDraw } from "@/app/api/quick-draw/reveal/[token]/route";

function mockUser(id: string | null) {
  vi.mocked(auth).mockResolvedValue(
    id ? ({ user: { id }, expires: "2099-01-01" } as never) : (null as never)
  );
}

function jsonReq(url: string, method: string, body?: unknown, headers?: Record<string, string>) {
  return new NextRequest(url, {
    method,
    headers: { "content-type": "application/json", ...headers },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

describe("Hediye Ofis — Uçtan Uca API Entegrasyon Testleri (Faz 2–5)", () => {
  const tag = `api_${Date.now()}`;
  const createdUserIds: string[] = [];
  const createdCompanyIds: string[] = [];

  let ownerId: string;
  let empId: string;
  let empEmail: string;
  let outsiderId: string;
  let companyId: string;
  let eventId: string;
  let inviteToken: string;

  beforeAll(async () => {
    const pw = await hashPassword("StrongPass123!");
    empEmail = `${tag}_emp@hediyeofis.test`;
    const [owner, emp, outsider] = await Promise.all([
      prisma.user.create({
        data: { name: "Sahip Kullanıcı", email: `${tag}_owner@hediyeofis.test`, passwordHash: pw, kvkkConsentAt: new Date() },
      }),
      prisma.user.create({
        data: { name: "Davetli Çalışan", email: empEmail, passwordHash: pw, kvkkConsentAt: new Date() },
      }),
      prisma.user.create({
        data: { name: "Dış Kullanıcı", email: `${tag}_out@hediyeofis.test`, passwordHash: pw, kvkkConsentAt: new Date() },
      }),
    ]);
    ownerId = owner.id;
    empId = emp.id;
    outsiderId = outsider.id;
    createdUserIds.push(ownerId, empId, outsiderId);
  });

  afterAll(async () => {
    await prisma.company.deleteMany({ where: { id: { in: createdCompanyIds } } });
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  });

  it("1. Şirket oluşturma: oluşturan kullanıcı OWNER rolü alır", async () => {
    mockUser(ownerId);
    const res = await createCompany(
      jsonReq("http://localhost:3000/api/companies", "POST", {
        name: `Test SaaS Şirketi ${tag}`,
        industry: "Yazılım",
      })
    );
    expect(res.status).toBe(201);
    const data = await res.json();
    companyId = data.company.id;
    createdCompanyIds.push(companyId);

    const membership = await prisma.membership.findUnique({
      where: { userId_companyId: { userId: ownerId, companyId } },
    });
    expect(membership?.role).toBe("OWNER");
  });

  it("2-3. Çalışan davet etme ve davet bağlantısıyla katılma", async () => {
    mockUser(ownerId);
    const invRes = await createInvite(
      jsonReq(`http://localhost:3000/api/companies/${companyId}/invitations`, "POST", {
        email: empEmail,
        role: "EMPLOYEE",
      }),
      { params: Promise.resolve({ companyId }) }
    );
    expect(invRes.status).toBe(201);
    const invData = await invRes.json();
    inviteToken = invData.invitation.token;

    // Outsider cannot accept someone else's email-bound invite
    mockUser(outsiderId);
    const badAccept = await acceptInvite(
      jsonReq(`http://localhost:3000/api/invitations/${inviteToken}`, "POST"),
      { params: Promise.resolve({ token: inviteToken }) }
    );
    expect(badAccept.status).toBe(403);

    // Correct invitee accepts
    mockUser(empId);
    const okAccept = await acceptInvite(
      jsonReq(`http://localhost:3000/api/invitations/${inviteToken}`, "POST"),
      { params: Promise.resolve({ token: inviteToken }) }
    );
    expect(okAccept.status).toBe(200);
  });

  it("4-6. Etkinlik oluşturma, FREE aktif etkinlik limiti (402), katılım ve tercih kaydı", async () => {
    mockUser(ownerId);
    const in5 = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10);
    const in10 = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
    const in20 = new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10);

    const evRes = await createEvent(
      jsonReq("http://localhost:3000/api/events", "POST", {
        companyId,
        type: "NEW_YEAR",
        title: "Yılbaşı Test Etkinliği",
        description: "Test",
        joinDeadline: in5,
        drawDate: in10,
        eventDate: in20,
        scope: "COMPANY",
        departmentIds: [],
        autoEnrollAll: false,
        minBudget: 250,
        maxBudget: 750,
        matchingMode: "ANY",
        avoidRepeats: true,
        messagingEnabled: true,
        communityEnabled: false,
        recurrence: "NONE",
      })
    );
    expect(evRes.status).toBe(201);
    eventId = (await evRes.json()).event.id;

    // Second active event on FREE plan MUST be blocked with 402
    const limitRes = await createEvent(
      jsonReq("http://localhost:3000/api/events", "POST", {
        companyId,
        type: "BIRTHDAY",
        title: "İkinci Etkinlik",
        description: "",
        joinDeadline: in5,
        drawDate: in10,
        eventDate: in20,
        scope: "COMPANY",
        departmentIds: [],
        autoEnrollAll: false,
        minBudget: 200,
        maxBudget: 500,
        matchingMode: "ANY",
        avoidRepeats: true,
        messagingEnabled: true,
        communityEnabled: false,
        recurrence: "NONE",
      })
    );
    expect(limitRes.status).toBe(402);

    // Employee joins & saves wishlist
    mockUser(empId);
    const joinRes = await participateEvent(
      jsonReq(`http://localhost:3000/api/events/${eventId}/participate`, "POST", {
        status: "JOINED",
      }),
      { params: Promise.resolve({ eventId }) }
    );
    expect(joinRes.status).toBe(200);

    const wlRes = await saveWishlist(
      jsonReq(`http://localhost:3000/api/events/${eventId}/wishlist`, "PUT", {
        hobbies: "Kahve demleme, kitap",
        interests: "Masa oyunu",
        favoriteColors: "Bordo",
        desiredGifts: "Filtre kahve",
        dislikedGifts: "Parfüm",
        giftNote: "Teşekkürler",
      }),
      { params: Promise.resolve({ eventId }) }
    );
    expect(wlRes.status).toBe(200);
  });

  it("7-9. Çekiliş, Öneri Asistanı (FREE 402 -> PRO 200), Anonim Mesaj gizliliği ve Dijital Kart kilidi", async () => {
    mockUser(ownerId);
    const drawRes = await runDraw(
      jsonReq(`http://localhost:3000/api/events/${eventId}/draw`, "POST"),
      { params: Promise.resolve({ eventId }) }
    );
    expect(drawRes.status).toBe(200);

    // Suggestions on FREE plan -> 402
    const sugFree = await getSuggestions(
      jsonReq(`http://localhost:3000/api/events/${eventId}/suggestions`, "GET"),
      { params: Promise.resolve({ eventId }) }
    );
    expect(sugFree.status).toBe(402);

    // Upgrade company to PRO -> suggestions 200
    await prisma.subscription.upsert({
      where: { companyId },
      create: { companyId, plan: PlanTier.PRO, status: SubscriptionStatus.ACTIVE },
      update: { plan: PlanTier.PRO, status: SubscriptionStatus.ACTIVE },
    });

    const sugPro = await getSuggestions(
      jsonReq(`http://localhost:3000/api/events/${eventId}/suggestions`, "GET"),
      { params: Promise.resolve({ eventId }) }
    );
    expect(sugPro.status).toBe(200);

    // Giver (ownerId) sends anonymous message to receiver (empId)
    const msgPost = await postMessage(
      jsonReq(`http://localhost:3000/api/events/${eventId}/messages`, "POST", {
        role: "giver",
        body: "Hangi kahve çekirdeğini seversin?",
      }),
      { params: Promise.resolve({ eventId }) }
    );
    expect(msgPost.status).toBe(201);

    // Receiver reads messages -> response MUST NOT contain giver's name, email, or id!
    mockUser(empId);
    const msgGet = await getMessages(
      jsonReq(`http://localhost:3000/api/events/${eventId}/messages?role=receiver`, "GET"),
      { params: Promise.resolve({ eventId }) }
    );
    expect(msgGet.status).toBe(200);
    const rawMsgJson = await msgGet.text();
    expect(rawMsgJson).toContain("Hangi kahve çekirdeğini seversin?");
    expect(rawMsgJson).not.toContain(ownerId);
    expect(rawMsgJson).not.toContain("Sahip Kullanıcı");
    expect(rawMsgJson).not.toContain(`${tag}_owner@hediyeofis.test`);

    // Giver saves digital gift card (shared=true, but deliveryStatus=PREPARING & eventDate in future -> locked!)
    mockUser(ownerId);
    const cardPut = await saveGiftCard(
      jsonReq(`http://localhost:3000/api/events/${eventId}/gift-card`, "PUT", {
        template: "klasik-bordo",
        message: "Mutlu yıllar!",
        signature: "Gizli Arkadaşın",
        sharedWithReceiver: true,
      }),
      { params: Promise.resolve({ eventId }) }
    );
    expect(cardPut.status).toBe(200);

    mockUser(empId);
    const cardGet = await getReceivedCard(
      jsonReq(`http://localhost:3000/api/events/${eventId}/received-card`, "GET"),
      { params: Promise.resolve({ eventId }) }
    );
    const cardJson = await cardGet.json();
    expect(cardJson.card).toBeNull();

    // Manager detail returns aggregate deliveryCounts only, zero user IDs inside deliveryCounts
    mockUser(ownerId);
    const detailRes = await getEventDetail(
      jsonReq(`http://localhost:3000/api/events/${eventId}`, "GET"),
      { params: Promise.resolve({ eventId }) }
    );
    const detailData = await detailRes.json();
    expect(detailData.stats.deliveryCounts).toBeDefined();
    expect(detailData.stats.deliveryCounts.PREPARING).toBe(2);

    // Complete event -> messaging MUST return 409
    await patchEvent(
      jsonReq(`http://localhost:3000/api/events/${eventId}`, "PATCH", {
        status: EventStatus.COMPLETED,
      }),
      { params: Promise.resolve({ eventId }) }
    );
    const closedMsg = await postMessage(
      jsonReq(`http://localhost:3000/api/events/${eventId}/messages`, "POST", {
        role: "giver",
        body: "Kapandı mı?",
      }),
      { params: Promise.resolve({ eventId }) }
    );
    expect(closedMsg.status).toBe(409);
  });

  it("10. Ödeme yapılandırılmadıysa checkout 503 döner ve fatura oluşturmaz", async () => {
    mockUser(ownerId);
    const beforeInvoices = await prisma.invoice.count({ where: { companyId } });
    const res = await checkout(
      jsonReq("http://localhost:3000/api/billing/checkout", "POST", { plan: "PRO" })
    );
    expect(res.status).toBe(503);
    const afterInvoices = await prisma.invoice.count({ where: { companyId } });
    expect(afterInvoices).toBe(beforeInvoices);
  });

  it("11. Cron uç noktası yetkisiz istekte 401 döner", async () => {
    const res = await cronRecurring(
      jsonReq("http://localhost:3000/api/cron/recurring", "GET")
    );
    expect(res.status).toBe(401);
  });

  it("12. Ücretsiz hızlı çekiliş bağlantıları üretir ve eşleşme ortaya çıkarır", async () => {
    const res = await createQuickDraw(
      jsonReq("http://localhost:3000/api/quick-draw", "POST", {
        title: "Ofis Hızlı Test",
        budgetText: "300 TL",
        names: ["Ali", "Veli", "Ayşe"],
      })
    );
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.links).toHaveLength(3);
    const firstToken = data.links[0].url.replace("/cekilis/", "");

    const revRes = await revealQuickDraw(
      jsonReq(`http://localhost:3000/api/quick-draw/reveal/${firstToken}`, "GET"),
      { params: Promise.resolve({ token: firstToken }) }
    );
    expect(revRes.status).toBe(200);
    const revData = await revRes.json();
    expect(revData.giverName).toBe(data.links[0].name);
    expect(revData.receiverName).not.toBe(revData.giverName);
  });
});
