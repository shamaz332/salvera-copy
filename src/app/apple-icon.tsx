import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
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
          background: "#0b0b0b",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 108,
            height: 108,
            borderRadius: "50%",
            border: "3px solid #c6a76b",
            color: "#c6a76b",
            fontSize: 44,
            fontFamily: "serif",
            letterSpacing: -2,
          }}
        >
          SV
        </div>
      </div>
    ),
    { ...size }
  );
}
