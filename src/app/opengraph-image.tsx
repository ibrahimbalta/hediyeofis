import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Surprillo — Happiness is shared at the office!";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #240611 0%, #541329 55%, #7B1738 100%)",
          color: "#FFFFFF",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "24px",
            color: "#D7B66D",
            letterSpacing: "4px",
            textTransform: "uppercase",
            fontFamily: "Arial, sans-serif",
            fontWeight: 700,
          }}
        >
          SURPRILLO · CORPORATE GIFTING PLATFORM
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "68px", fontWeight: 700, lineHeight: 1.08 }}>
            Happiness is shared at the office!
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#F5EBDF",
              fontFamily: "Arial, sans-serif",
              maxWidth: "900px",
              lineHeight: 1.4,
            }}
          >
            Cryptographically private Secret Santa, smart matching, and Mystery Envelope 2.0.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(215, 182, 109, 0.45)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#D7B66D",
            fontFamily: "Arial, sans-serif",
          }}
        >
          <span>GDPR Ready · Secret Even From Admins</span>
          <span>surprillo.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
