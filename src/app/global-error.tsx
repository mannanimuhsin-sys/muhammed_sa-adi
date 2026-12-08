"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary caught:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F4F7FC",
          color: "#0F2A78",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "16px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "400px",
            backgroundColor: "#FFFFFF",
            borderRadius: "24px",
            border: "1px solid rgba(15, 42, 120, 0.1)",
            boxShadow: "0 12px 30px rgba(15, 42, 120, 0.1)",
            padding: "28px 24px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "20px", fontWeight: 800, margin: "0 0 8px" }}>
            Connection Interrupted
          </h1>
          <p style={{ fontSize: "14px", fontWeight: 700, color: "#0B5ED7", margin: "0 0 10px" }}>
            പേജ് വീണ്ടും ലോഡ് ചെയ്യുക
          </p>
          <p style={{ fontSize: "13px", color: "#475569", lineHeight: 1.5, margin: "0 0 20px" }}>
            A temporary display or network error occurred. Tap Reload below to continue safely.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                minHeight: "44px",
                borderRadius: "14px",
                border: "none",
                background: "linear-gradient(135deg, #0b5ed7 0%, #2563eb 100%)",
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = "/";
              }}
              style={{
                minHeight: "44px",
                borderRadius: "14px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#FFFFFF",
                color: "#0F2A78",
                fontWeight: 700,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              Back to Home
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
