import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MembershipRole, ParticipantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/security";
import {
  DrawAlgorithmError,
  generateSecretDraw,
  verifyDrawResult,
} from "@/modules/draw/algorithm";
import {
  DrawServiceError,
  executeEventDraw,
  getUserSecretAssignment,
} from "@/modules/draw/service";

function makeIds(count: number, prefix = "u"): string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}_${i + 1}`);
}

describe("Hediye Ofis — Gizli Çekiliş Algoritması (Birim Testleri)", () => {
  it("1. 2 çalışanla çekiliş geçerli eşleşme üretir", () => {
    const ids = makeIds(2);
    const result = generateSecretDraw({ participantIds: ids });
    expect(result.assignments).toHaveLength(2);
    expect(verifyDrawResult(ids, result.assignments).valid).toBe(true);
    expect(result.assignments).toEqual(
      expect.arrayContaining([
        { giverId: "u_1", receiverId: "u_2" },
        { giverId: "u_2", receiverId: "u_1" },
      ])
    );
  });

  it("2. 5 çalışanla çekiliş geçerli ve tam bire-bir eşleşme üretir", () => {
    const ids = makeIds(5);
    const result = generateSecretDraw({ participantIds: ids });
    expect(result.assignments).toHaveLength(5);
    expect(verifyDrawResult(ids, result.assignments).valid).toBe(true);
  });

  it("3. 20 çalışanla çekiliş geçerli eşleşme üretir", () => {
    const ids = makeIds(20);
    const result = generateSecretDraw({ participantIds: ids });
    expect(result.assignments).toHaveLength(20);
    expect(verifyDrawResult(ids, result.assignments).valid).toBe(true);
  });

  it("4. 100 çalışanla çekiliş hızlı ve geçerli eşleşme üretir", () => {
    const ids = makeIds(100);
    const start = Date.now();
    const result = generateSecretDraw({ participantIds: ids });
    const durationMs = Date.now() - start;

    expect(result.assignments).toHaveLength(100);
    expect(verifyDrawResult(ids, result.assignments).valid).toBe(true);
    expect(durationMs).toBeLessThan(2000);
  });

  it("5. Kendine eşleşme kontrolü: 50 ardışık çalıştırmada hiç kimse kendine çıkmaz", () => {
    const ids = makeIds(12);
    for (let run = 0; run < 50; run++) {
      const result = generateSecretDraw({ participantIds: ids });
      for (const pair of result.assignments) {
        expect(pair.giverId).not.toBe(pair.receiverId);
      }
      expect(verifyDrawResult(ids, result.assignments).valid).toBe(true);
    }
  });

  it("6. Yinelenen eşleşme kontrolü: önceki çekiliş eşleşmeleri mümkün olduğunca tekrar etmez", () => {
    const ids = makeIds(10);
    const firstDraw = generateSecretDraw({ participantIds: ids });
    const secondDraw = generateSecretDraw({
      participantIds: ids,
      previousAssignments: firstDraw.assignments,
    });

    expect(secondDraw.avoidedAllRepeats).toBe(true);
    expect(secondDraw.repeatedCount).toBe(0);

    const prevSet = new Set(
      firstDraw.assignments.map((p) => `${p.giverId}->${p.receiverId}`)
    );
    for (const pair of secondDraw.assignments) {
      expect(prevSet.has(`${pair.giverId}->${pair.receiverId}`)).toBe(false);
    }
  });

  it("7. Yasaklı eşleşme kontrolü: yasaklı çiftler eşleşmez ve imkansız kurallar hata fırlatır", () => {
    const ids = makeIds(6);
    const exclusions = [
      { giverId: "u_1", receiverId: "u_2" },
      { giverId: "u_2", receiverId: "u_1" },
      { giverId: "u_3", receiverId: "u_4" },
      { giverId: "u_4", receiverId: "u_3" },
    ];

    for (let run = 0; run < 20; run++) {
      const result = generateSecretDraw({ participantIds: ids, exclusions });
      expect(verifyDrawResult(ids, result.assignments, exclusions).valid).toBe(true);
    }

    // Impossible case: 2 people who cannot match each other
    expect(() =>
      generateSecretDraw({
        participantIds: ["a", "b"],
        exclusions: [{ giverId: "a", receiverId: "b" }],
      })
    ).toThrow(DrawAlgorithmError);
  });
});

describe("Hediye Ofis — Veritabanı, Güvenlik ve Eşzamanlılık (Entegrasyon Testleri)", () => {
  const testRunTag = `test_${Date.now()}`;
  const createdUserIds: string[] = [];
  const createdCompanyIds: string[] = [];

  let companyAId: string;
  let companyBId: string;
  let adminAId: string;
  let employeeA1Id: string;
  let employeeA2Id: string;
  let adminBId: string;
  let eventAId: string;
  let concurrentEventId: string;

  beforeAll(async () => {
    const passwordHash = await hashPassword("TestPass123!");

    const [adminA, empA1, empA2, adminB] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Yönetici A",
          email: `${testRunTag}_admin_a@hediyeofis.test`,
          passwordHash,
          kvkkConsentAt: new Date(),
        },
      }),
      prisma.user.create({
        data: {
          name: "Çalışan A1",
          email: `${testRunTag}_emp_a1@hediyeofis.test`,
          passwordHash,
          kvkkConsentAt: new Date(),
        },
      }),
      prisma.user.create({
        data: {
          name: "Çalışan A2",
          email: `${testRunTag}_emp_a2@hediyeofis.test`,
          passwordHash,
          kvkkConsentAt: new Date(),
        },
      }),
      prisma.user.create({
        data: {
          name: "Yönetici B",
          email: `${testRunTag}_admin_b@hediyeofis.test`,
          passwordHash,
          kvkkConsentAt: new Date(),
        },
      }),
    ]);

    adminAId = adminA.id;
    employeeA1Id = empA1.id;
    employeeA2Id = empA2.id;
    adminBId = adminB.id;
    createdUserIds.push(adminAId, employeeA1Id, employeeA2Id, adminBId);

    const [compA, compB] = await Promise.all([
      prisma.company.create({
        data: {
          name: "Test Şirket A",
          slug: `${testRunTag}-comp-a`,
          memberships: {
            createMany: {
              data: [
                { userId: adminAId, role: MembershipRole.ADMIN },
                { userId: employeeA1Id, role: MembershipRole.EMPLOYEE },
                { userId: employeeA2Id, role: MembershipRole.EMPLOYEE },
              ],
            },
          },
        },
      }),
      prisma.company.create({
        data: {
          name: "Test Şirket B",
          slug: `${testRunTag}-comp-b`,
          memberships: {
            create: { userId: adminBId, role: MembershipRole.ADMIN },
          },
        },
      }),
    ]);

    companyAId = compA.id;
    companyBId = compB.id;
    createdCompanyIds.push(companyAId, companyBId);

    const futureDate = new Date(Date.now() + 7 * 86400000);
    const [evA, evConcurrent] = await Promise.all([
      prisma.event.create({
        data: {
          companyId: companyAId,
          createdById: adminAId,
          title: "Yılbaşı Test Etkinliği A",
          eventDate: futureDate,
          drawDate: futureDate,
          joinDeadline: futureDate,
          minBudget: 250,
          maxBudget: 750,
          participants: {
            createMany: {
              data: [
                { userId: adminAId, status: ParticipantStatus.JOINED },
                { userId: employeeA1Id, status: ParticipantStatus.JOINED },
                { userId: employeeA2Id, status: ParticipantStatus.JOINED },
              ],
            },
          },
        },
      }),
      prisma.event.create({
        data: {
          companyId: companyAId,
          createdById: adminAId,
          title: "Eşzamanlı Çekiliş Test Etkinliği",
          eventDate: futureDate,
          drawDate: futureDate,
          joinDeadline: futureDate,
          minBudget: 200,
          maxBudget: 500,
          participants: {
            createMany: {
              data: [
                { userId: adminAId, status: ParticipantStatus.JOINED },
                { userId: employeeA1Id, status: ParticipantStatus.JOINED },
                { userId: employeeA2Id, status: ParticipantStatus.JOINED },
              ],
            },
          },
        },
      }),
    ]);

    eventAId = evA.id;
    concurrentEventId = evConcurrent.id;
  });

  afterAll(async () => {
    await prisma.company.deleteMany({
      where: { id: { in: createdCompanyIds } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: createdUserIds } },
    });
  });

  it("8. Yetkisiz sonuç görüntüleme ve yetkisiz çekiliş başlatma engellenir", async () => {
    // Non-admin employee in Company A cannot start the draw
    await expect(
      executeEventDraw({
        eventId: eventAId,
        actorId: employeeA1Id,
        skipNotifications: true,
      })
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
      statusCode: 403,
    });

    // Admin A runs the draw successfully
    const drawRes = await executeEventDraw({
      eventId: eventAId,
      actorId: adminAId,
      skipNotifications: true,
    });
    expect(drawRes.participantCount).toBe(3);

    // Employee A1 sees ONLY their own assignment, never others'
    const myRes = await getUserSecretAssignment(eventAId, employeeA1Id);
    expect(myRes.assignment).not.toBeNull();
    expect(myRes.assignment?.receiver.id).not.toBe(employeeA1Id);
  });

  it("9. Tekrar çekiliş başlatma engellenir ve mevcut eşleşmeler değişmez", async () => {
    const beforeAssignments = await prisma.assignment.findMany({
      where: { eventId: eventAId },
      orderBy: { giverId: "asc" },
    });

    await expect(
      executeEventDraw({
        eventId: eventAId,
        actorId: adminAId,
        skipNotifications: true,
      })
    ).rejects.toMatchObject({
      code: "ALREADY_DRAWN",
      statusCode: 409,
    });

    const afterAssignments = await prisma.assignment.findMany({
      where: { eventId: eventAId },
      orderBy: { giverId: "asc" },
    });

    expect(afterAssignments.map((a) => `${a.giverId}->${a.receiverId}`)).toEqual(
      beforeAssignments.map((a) => `${a.giverId}->${a.receiverId}`)
    );
  });

  it("10. Eşzamanlı çekiliş başlatma: 5 paralel istekten yalnızca 1'i başarılı olur", async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () =>
        executeEventDraw({
          eventId: concurrentEventId,
          actorId: adminAId,
          skipNotifications: true,
        })
      )
    );

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(4);

    for (const r of rejected) {
      if (r.status === "rejected") {
        expect(r.reason).toBeInstanceOf(DrawServiceError);
        expect((r.reason as DrawServiceError).code).toBe("ALREADY_DRAWN");
      }
    }

    const dbAssignments = await prisma.assignment.findMany({
      where: { eventId: concurrentEventId },
    });
    expect(dbAssignments).toHaveLength(3);
  });

  it("11. Şirketler arası veri erişimi kesinlikle engellenir (403 Forbidden)", async () => {
    // Company B admin tries to read Company A's assignment
    await expect(getUserSecretAssignment(eventAId, adminBId)).rejects.toMatchObject({
      code: "FORBIDDEN",
      statusCode: 403,
    });

    // Company B admin tries to trigger draw on Company A's event
    await expect(
      executeEventDraw({
        eventId: eventAId,
        actorId: adminBId,
        skipNotifications: true,
      })
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
      statusCode: 403,
    });
  });
});
