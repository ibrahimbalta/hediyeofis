import { describe, expect, it } from "vitest";
import {
  DrawAlgorithmError,
  generateSecretDraw,
  verifyDrawResult,
} from "@/modules/draw/algorithm";
import {
  canAssignRole,
  canChangeRoleOf,
  canManageEvent,
  hasPermission,
  isManagerRole,
} from "@/modules/rbac/permissions";

describe("Hediye Ofis — Akıllı Eşleştirme Motoru (Faz 2)", () => {
  it("CROSS_DEPARTMENT: 3 departman x 4 kişi için 0 kural ihlali üretir", () => {
    const ids: string[] = [];
    const groups: Record<string, string> = {};
    for (let d = 1; d <= 3; d++) {
      for (let i = 1; i <= 4; i++) {
        const id = `d${d}_u${i}`;
        ids.push(id);
        groups[id] = `dept_${d}`;
      }
    }

    const res = generateSecretDraw({
      participantIds: ids,
      groups,
      matchingMode: "CROSS_DEPARTMENT",
    });

    expect(res.strategy).toBe("optimal");
    expect(res.ruleViolations).toBe(0);
    expect(verifyDrawResult(ids, res.assignments).valid).toBe(true);
    for (const pair of res.assignments) {
      expect(groups[pair.giverId]).not.toBe(groups[pair.receiverId]);
    }
  });

  it("SAME_DEPARTMENT: 2 departman x 4 kişi için 0 kural ihlali üretir", () => {
    const ids: string[] = [];
    const groups: Record<string, string> = {};
    for (let d = 1; d <= 2; d++) {
      for (let i = 1; i <= 4; i++) {
        const id = `d${d}_u${i}`;
        ids.push(id);
        groups[id] = `dept_${d}`;
      }
    }

    const res = generateSecretDraw({
      participantIds: ids,
      groups,
      matchingMode: "SAME_DEPARTMENT",
    });

    expect(res.strategy).toBe("optimal");
    expect(res.ruleViolations).toBe(0);
    expect(verifyDrawResult(ids, res.assignments).valid).toBe(true);
    for (const pair of res.assignments) {
      expect(groups[pair.giverId]).toBe(groups[pair.receiverId]);
    }
  });

  it("İmkansız yasaklı eşleşmelerde DrawAlgorithmError fırlatır", () => {
    expect(() =>
      generateSecretDraw({
        participantIds: ["a", "b", "c"],
        exclusions: [
          { giverId: "a", receiverId: "b" },
          { giverId: "a", receiverId: "c" },
        ],
      })
    ).toThrow(DrawAlgorithmError);
  });

  it("100 kişilik optimal eşleştirme 2 saniyenin altında tamamlanır", () => {
    const ids = Array.from({ length: 100 }, (_, i) => `u_${i + 1}`);
    const groups: Record<string, string> = {};
    ids.forEach((id, idx) => {
      groups[id] = `dept_${idx % 5}`;
    });

    const start = Date.now();
    const res = generateSecretDraw({
      participantIds: ids,
      groups,
      matchingMode: "CROSS_DEPARTMENT",
    });
    const elapsed = Date.now() - start;

    expect(res.strategy).toBe("optimal");
    expect(res.ruleViolations).toBe(0);
    expect(verifyDrawResult(ids, res.assignments).valid).toBe(true);
    expect(elapsed).toBeLessThan(2000);
  });

  it("600 kişilik büyük eşleştirme greedy strateji ile 5 saniyenin altında ve geçerli tamamlanır", () => {
    const ids = Array.from({ length: 600 }, (_, i) => `big_${i + 1}`);
    const start = Date.now();
    const res = generateSecretDraw({ participantIds: ids });
    const elapsed = Date.now() - start;

    expect(res.strategy).toBe("greedy");
    expect(res.assignments).toHaveLength(600);
    expect(verifyDrawResult(ids, res.assignments).valid).toBe(true);
    expect(elapsed).toBeLessThan(5000);
  });
});

describe("Hediye Ofis — RBAC Yetki Matrisi (Faz 2)", () => {
  it("Rol bazlı izinleri doğru değerlendirir", () => {
    expect(hasPermission("OWNER", "billing.manage")).toBe(true);
    expect(hasPermission("ADMIN", "company.manage")).toBe(true);
    expect(hasPermission("HR_MANAGER", "members.manage")).toBe(true);
    expect(hasPermission("HR_MANAGER", "billing.manage")).toBe(false);
    expect(hasPermission("EVENT_MANAGER", "events.manage")).toBe(true);
    expect(hasPermission("EVENT_MANAGER", "members.manage")).toBe(false);
    expect(hasPermission("EMPLOYEE", "events.manage")).toBe(false);
    expect(isManagerRole("EMPLOYEE")).toBe(false);
    expect(isManagerRole("DEPARTMENT_MANAGER")).toBe(true);
  });

  it("DEPARTMENT_MANAGER yalnızca kendi departmanına özel etkinlikleri yönetebilir", () => {
    const deptMgr = { role: "DEPARTMENT_MANAGER" as const, departmentId: "dept_eng" };
    expect(
      canManageEvent(deptMgr, {
        scope: "DEPARTMENTS",
        departments: [{ departmentId: "dept_eng" }],
      })
    ).toBe(true);
    expect(
      canManageEvent(deptMgr, {
        scope: "DEPARTMENTS",
        departments: [{ departmentId: "dept_hr" }],
      })
    ).toBe(false);
    expect(canManageEvent(deptMgr, { scope: "COMPANY", departments: [] })).toBe(false);
  });

  it("Rol atama kurallarını (canAssignRole / canChangeRoleOf) doğru uygular", () => {
    expect(canAssignRole("OWNER", "ADMIN")).toBe(true);
    expect(canAssignRole("HR_MANAGER", "OWNER")).toBe(false);
    expect(canAssignRole("HR_MANAGER", "EVENT_MANAGER")).toBe(true);
    expect(canChangeRoleOf("HR_MANAGER", "OWNER", "EMPLOYEE")).toBe(false);
    expect(canChangeRoleOf("OWNER", "HR_MANAGER", "EVENT_MANAGER")).toBe(true);
    expect(canAssignRole("EMPLOYEE", "EMPLOYEE")).toBe(false);
  });
});
