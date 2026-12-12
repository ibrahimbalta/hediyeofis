import { NextRequest, NextResponse } from "next/server";
import { MembershipRole } from "@prisma/client";
import readXlsxFile from "read-excel-file/node";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  forbiddenResponse,
  getSessionUser,
  requireCompanyPermission,
  unauthorizedResponse,
} from "@/lib/session";
import {
  checkRateLimit,
  csrfErrorResponse,
  getClientIp,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/security";
import { canAssignRole } from "@/modules/rbac/permissions";
import {
  assertFeature,
  assertWithinMemberLimit,
  getCompanyPlan,
  hasFeature,
  PlanLimitError,
} from "@/modules/billing/plans";
import { createInvitation, InvitationError } from "@/modules/invitations/create";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_ROWS = 500;
const emailCheck = z.string().trim().toLowerCase().email();

/** Strips leading spreadsheet formula-injection characters (=, +, -, @, tab, CR). */
function sanitizeImportedCell(raw: string, maxLen: number): string {
  const stripped = raw.trim().replace(/^[=+\-@\t\r]+/, "").trim();
  return stripped.slice(0, maxLen);
}

/** Verifies ZIP/OOXML magic header (PK\x03\x04) for .xlsx uploads. */
function hasXlsxMagicBytes(buf: Buffer): boolean {
  return (
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    buf[2] === 0x03 &&
    buf[3] === 0x04
  );
}

/** Small RFC-4180 quoted CSV parser supporting comma or semicolon delimiters. */
function parseCsv(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return [];
  const firstLine = cleaned.split(/\r?\n/)[0] || "";
  const sep = firstLine.includes(";") && !firstLine.includes(",") ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"' && cleaned[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === sep) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && cleaned[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function normalizeHeader(h: unknown): string {
  return String(h ?? "")
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

function parseRole(raw: string): MembershipRole {
  const n = normalizeHeader(raw);
  if (n === "owner" || n.includes("sahip")) return "OWNER";
  if (n === "admin" || n === "yonetici") return "ADMIN";
  if (n === "hr_manager" || n.includes("ik") || n.includes("insan kaynak")) return "HR_MANAGER";
  if (n === "event_manager" || n.includes("etkinlik")) return "EVENT_MANAGER";
  if (n === "department_manager" || n.includes("departman")) return "DEPARTMENT_MANAGER";
  return "EMPLOYEE";
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ companyId: string }> }
) {
  if (!verifyCsrfOrigin(request)) return csrfErrorResponse();

  const user = await getSessionUser();
  if (!user) return unauthorizedResponse();

  const { companyId } = await context.params;
  const actor = await requireCompanyPermission(user.id, companyId, "members.manage");
  if (!actor) return forbiddenResponse("Toplu çalışan aktarımı yetkiniz yok.");

  const rl = checkRateLimit(`import:${companyId}:${user.id}`, 10, 15 * 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    await assertFeature(companyId, "bulkImport", "Excel ile Toplu Davet");

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Lütfen bir .xlsx veya .csv dosyası seçin." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Dosya boyutu en fazla 2 MB olabilir." }, { status: 400 });
    }

    const fileName = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());

    let rows: string[][] = [];
    if (fileName.endsWith(".xlsx")) {
      if (!hasXlsxMagicBytes(buffer)) {
        return NextResponse.json(
          { error: "Geçersiz .xlsx dosyası (dosya imzası doğrulanamadı)." },
          { status: 400 }
        );
      }
      const rawXlsx = (await readXlsxFile(buffer)) as unknown;
      const xlsxRows: unknown[][] =
        Array.isArray(rawXlsx) &&
        rawXlsx.length > 0 &&
        rawXlsx[0] &&
        typeof rawXlsx[0] === "object" &&
        !Array.isArray(rawXlsx[0]) &&
        "data" in (rawXlsx[0] as Record<string, unknown>) &&
        Array.isArray((rawXlsx[0] as { data?: unknown }).data)
          ? ((rawXlsx[0] as { data: unknown[][] }).data)
          : Array.isArray(rawXlsx)
            ? (rawXlsx as unknown[][])
            : [];
      rows = xlsxRows.map((r) =>
        (Array.isArray(r) ? r : []).map((c) => (c == null ? "" : String(c).trim()))
      );
    } else if (fileName.endsWith(".csv")) {
      if (buffer.includes(0x00)) {
        return NextResponse.json(
          { error: "Geçersiz .csv dosyası (ikili veri tespit edildi)." },
          { status: 400 }
        );
      }
      rows = parseCsv(buffer.toString("utf8"));
    } else {
      return NextResponse.json(
        { error: "Yalnızca .xlsx ve .csv dosya biçimleri desteklenir." },
        { status: 400 }
      );
    }

    if (rows.length < 2) {
      return NextResponse.json(
        { error: "Dosyada başlık satırı ve en az bir çalışan satırı bulunmalıdır." },
        { status: 400 }
      );
    }

    const headers = rows[0].map(normalizeHeader);
    const emailIdx = headers.findIndex((h) => h === "e-posta" || h === "eposta" || h === "email");
    if (emailIdx === -1) {
      return NextResponse.json(
        { error: "Başlık satırında 'e-posta' veya 'email' sütunu bulunamadı." },
        { status: 400 }
      );
    }
    const nameIdx = headers.findIndex((h) => h === "ad soyad" || h === "ad" || h === "name");
    const deptIdx = headers.findIndex((h) => h === "departman" || h === "department");
    const roleIdx = headers.findIndex((h) => h === "rol" || h === "role");

    const dataRows = rows.slice(1, MAX_ROWS + 1);
    const seenEmails = new Set<string>();
    const validCandidates: Array<{
      rowNum: number;
      email: string;
      name?: string;
      departmentName?: string;
      role: MembershipRole;
    }> = [];
    const skipped: Array<{ row: number; email?: string; reason: string }> = [];

    for (let i = 0; i < dataRows.length; i++) {
      const r = dataRows[i];
      const rowNum = i + 2;
      const rawEmail = r[emailIdx] || "";
      const parsedEmail = emailCheck.safeParse(rawEmail);
      if (!parsedEmail.success) {
        skipped.push({ row: rowNum, email: rawEmail, reason: "Geçersiz e-posta adresi" });
        continue;
      }
      const email = parsedEmail.data;
      if (seenEmails.has(email)) {
        skipped.push({ row: rowNum, email, reason: "Dosyada yinelenen e-posta" });
        continue;
      }
      seenEmails.add(email);

      const role = roleIdx >= 0 && r[roleIdx] ? parseRole(r[roleIdx]) : "EMPLOYEE";
      if (!canAssignRole(actor.role, role)) {
        skipped.push({ row: rowNum, email, reason: "Bu rolü atama yetkiniz yok" });
        continue;
      }

      validCandidates.push({
        rowNum,
        email,
        name: nameIdx >= 0 && r[nameIdx] ? sanitizeImportedCell(r[nameIdx], 80) || undefined : undefined,
        departmentName:
          deptIdx >= 0 && r[deptIdx] ? sanitizeImportedCell(r[deptIdx], 60) || undefined : undefined,
        role,
      });
    }

    if (validCandidates.length > 0) {
      await assertWithinMemberLimit(companyId, validCandidates.length);
    }

    const planInfo = await getCompanyPlan(companyId);
    const allowDepartments = hasFeature(planInfo.tier, "departments");
    const deptCache = new Map<string, string>();
    if (allowDepartments) {
      const existingDepts = await prisma.department.findMany({ where: { companyId } });
      for (const d of existingDepts) deptCache.set(d.name.toLocaleLowerCase("tr-TR"), d.id);
    }

    let created = 0;
    const ipAddress = getClientIp(request);

    for (const c of validCandidates) {
      let departmentId: string | null = null;
      if (allowDepartments && c.departmentName) {
        const key = c.departmentName.toLocaleLowerCase("tr-TR");
        let id = deptCache.get(key);
        if (!id) {
          const dept = await prisma.department.create({
            data: { companyId, name: c.departmentName },
          });
          id = dept.id;
          deptCache.set(key, id);
        }
        departmentId = id;
      }

      try {
        await createInvitation({
          companyId,
          actor: { id: user.id, name: user.name },
          email: c.email,
          role: c.role,
          name: c.name,
          departmentId,
          ipAddress,
          skipLimitCheck: true,
        });
        created++;
      } catch (err) {
        skipped.push({
          row: c.rowNum,
          email: c.email,
          reason: err instanceof InvitationError ? err.message : "Davet oluşturulamadı",
        });
      }
    }

    return NextResponse.json({
      created,
      skipped,
      message: `${created} çalışan davet edildi, ${skipped.length} satır atlandı.`,
    });
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error("[Bulk Import Error]", error);
    return NextResponse.json(
      { error: "Dosya işlenirken beklenmeyen bir hata oluştu." },
      { status: 500 }
    );
  }
}
