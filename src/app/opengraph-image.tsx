import { ImageResponse } from "next/og";

export const alt =
  "NSR — Navneet Skanda R | Full-Stack Web Engineer & Cybersecurity";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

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
          padding: "56px 64px",
          backgroundColor: "#010101",
          backgroundImage:
            "radial-gradient(circle at 82% 24%, rgba(255, 15, 57, 0.34) 0%, rgba(106, 16, 39, 0.22) 38%, rgba(1, 1, 1, 0.98) 76%)",
          color: "#f5f1f2",
          fontFamily: "sans-serif",
          border: "1px solid rgba(255, 255, 255, 0.14)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: "0.16em",
              color: "#ffffff",
            }}
          >
            NSR
          </span>
          <span
            style={{
              fontSize: 18,
              letterSpacing: "0.22em",
              color: "#ff4d6d",
              textTransform: "uppercase",
            }}
          >
            STAGE // V4.0
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <span
            style={{
              fontSize: 20,
              letterSpacing: "0.18em",
              color: "#ff4d6d",
              textTransform: "uppercase",
            }}
          >
            FULL-STACK WEB ENGINEER • CYBERSECURITY • UI ARCHITECTURE
          </span>
          <span
            style={{
              fontSize: 64,
              fontWeight: 800,
              letterSpacing: "0.04em",
              color: "#ffffff",
              lineHeight: 1.08,
            }}
          >
            Navneet Skanda R
          </span>
          <span
            style={{
              fontSize: 26,
              color: "#d4d4d8",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            Custom Next.js applications, interactive spatial interfaces, and
            OWASP-hardened full-stack systems.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            paddingTop: "24px",
            fontSize: 18,
            letterSpacing: "0.16em",
            color: "#a3a3a3",
          }}
        >
          <span>QUALITY OVER TIME, SPEED, AND QUANTITY</span>
          <span style={{ color: "#ff4d6d" }}>BENGALURU // IN</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
