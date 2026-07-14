"use client";

export default function GlobalError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main
          style={{ margin: "4rem auto", maxWidth: "40rem", padding: "1.5rem" }}
        >
          <h1>UrduGo could not load.</h1>
          <p>Please try the page again.</p>
          <button type="button" onClick={() => unstable_retry()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
