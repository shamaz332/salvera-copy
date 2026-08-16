import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          background: "#0b0b0b",
          border: "2px solid #c6a76b",
          color: "#c6a76b",
          fontSize: 15,
          fontFamily: "serif",
          letterSpacing: -1,
        }}
      >
        SV
      </div>
    ),
    { ...size }
  );
}
