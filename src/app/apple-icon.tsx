import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#050102",
          backgroundImage:
            "radial-gradient(circle at 50% 35%, rgba(255, 15, 57, 0.34) 0%, #050102 75%)",
          border: "6px solid #ff0f39",
          color: "#ffffff",
          fontSize: 64,
          fontWeight: 900,
          letterSpacing: "0.08em",
          fontFamily: "sans-serif",
        }}
      >
        NSR
      </div>
    ),
    {
      ...size,
    },
  );
}
