export default function NotFound() {
  return (
    <main style={{ minHeight: "100svh", background: "#1d62b3", color: "#fff", padding: "20vh 6vw" }}>
      <h1>There’s nothing at this address</h1>
      <p style={{ marginTop: 18, fontSize: 19 }}>
        <a href="/" style={{ color: "inherit" }}>
          Go to the front page
        </a>
      </p>
    </main>
  );
}
