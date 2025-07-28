"use client";

export function Internal505() {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h1>Oops! Something went wrong.</h1>
      <p>We encountered an unexpected error. Please try again later.</p>
      <button onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}

export function Lost404() {
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        color: "#333",
        fontFamily: "Arial, sans-serif",
        padding: "1rem",
      }}
    >
      <h1 style={{ fontSize: "4rem", marginBottom: "1rem" }}>404</h1>
      <p style={{ fontSize: "1.5rem", maxWidth: "600px" }}>
        The page you are looking for does not exist or might have been deleted.
      </p>
    </div>
  );
}