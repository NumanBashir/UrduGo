"use client";

export default function GlobalError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#05241a",
          color: "#17211b",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main
          style={{
            boxSizing: "border-box",
            margin: "2rem auto",
            maxWidth: "40rem",
            minHeight: "calc(100vh - 4rem)",
            padding: "clamp(1.5rem, 6vw, 4rem)",
            borderRadius: "1.5rem",
            background: "#f7faf8",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "1rem",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "clamp(2rem, 6vw, 3rem)" }}>
            UrduGo could not load.
          </h1>
          <p style={{ margin: 0, color: "#4d6256", fontSize: "1.125rem" }}>
            Please try the page again.
          </p>
          <button
            type="button"
            onClick={() => unstable_retry()}
            style={{
              width: "fit-content",
              minHeight: "3rem",
              marginTop: "0.5rem",
              padding: "0.75rem 1.25rem",
              border: 0,
              borderRadius: "0.875rem",
              background: "#105f41",
              color: "white",
              font: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
