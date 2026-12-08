export interface ShippingInfo {
  mode: "OFFICE" | "REMOTE";
  recipientName?: string;
  phone?: string;
  city?: string;
  address?: string;
}

const SHIPPING_MARKER = "\n\n[[SURPRILLO_SHIPPING]]";

export function packGiftNoteWithShipping(
  note: string,
  shipping: ShippingInfo | null
): string {
  const cleanNote = note.trim();
  if (
    !shipping ||
    shipping.mode !== "REMOTE" ||
    (!shipping.address?.trim() && !shipping.city?.trim() && !shipping.phone?.trim())
  ) {
    return cleanNote;
  }

  const payload: ShippingInfo = {
    mode: "REMOTE",
    ...(shipping.recipientName?.trim() ? { recipientName: shipping.recipientName.trim() } : {}),
    ...(shipping.phone?.trim() ? { phone: shipping.phone.trim() } : {}),
    ...(shipping.city?.trim() ? { city: shipping.city.trim() } : {}),
    ...(shipping.address?.trim() ? { address: shipping.address.trim() } : {}),
  };

  return `${cleanNote}${SHIPPING_MARKER}${JSON.stringify(payload)}`;
}

export function unpackGiftNoteWithShipping(raw: string | null | undefined): {
  note: string;
  shipping: ShippingInfo | null;
} {
  if (!raw) return { note: "", shipping: null };
  const idx = raw.indexOf(SHIPPING_MARKER);
  if (idx === -1) {
    return { note: raw, shipping: null };
  }

  const note = raw.slice(0, idx).trim();
  const jsonPart = raw.slice(idx + SHIPPING_MARKER.length).trim();
  try {
    const parsed = JSON.parse(jsonPart) as ShippingInfo;
    if (parsed && parsed.mode === "REMOTE") {
      return { note, shipping: parsed };
    }
  } catch {
    // Fallback gracefully if malformed
  }
  return { note: raw, shipping: null };
}
