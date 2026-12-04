import { useState } from "react";
import { authorizeWithTrello } from "../utils/auth";
import { SparkleIcon } from "./Icons";

export default function LoginScreen({ onAuth, onTryDemo }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await authorizeWithTrello();
      onAuth(token);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background:
          "radial-gradient(circle at 20% 15%, rgba(37,99,235,0.18), transparent 40%), radial-gradient(circle at 80% 15%, rgba(124,58,237,0.15), transparent 40%), #070b18",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'DM Sans', sans-serif",
        padding: 20,
      }}
    >
      <div
        style={{
          background:
            "linear-gradient(180deg, rgba(18, 26, 48, 0.94), rgba(11, 17, 35, 0.98))",
          border: "1px solid rgba(148, 163, 184, 0.18)",
          borderRadius: 16,
          padding: "36px 40px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          maxWidth: 420,
          width: "100%",
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "rgba(37, 99, 235, 0.16)",
            border: "1px solid rgba(59, 130, 246, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <SparkleIcon size={28} />
        </div>

        <h1
          style={{
            color: "#f1f5f9",
            fontSize: 22,
            fontWeight: 700,
            margin: "0 0 8px",
            textAlign: "center",
          }}
        >
          Board Declutter V2 ✨
        </h1>
        <p
          style={{
            color: "#94a3b8",
            fontSize: 13.5,
            margin: "0 0 24px",
            textAlign: "center",
            lineHeight: 1.5,
          }}
        >
          Scan your Trello boards, surface overdue &amp; stale cards, and clean them up in bulk.
        </p>

        <div
          style={{
            width: "100%",
            height: 1,
            background: "rgba(148, 163, 184, 0.12)",
            marginBottom: 24,
          }}
        />

        {error && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.14)",
              border: "1px solid rgba(239, 68, 68, 0.4)",
              borderRadius: 8,
              padding: "10px 14px",
              color: "#fca5a5",
              fontSize: 13,
              marginBottom: 16,
              width: "100%",
              textAlign: "center",
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={handleSignIn}
          disabled={loading}
          className="bd-btn-primary"
          style={{ width: "100%", padding: "12px 20px" }}
        >
          {loading ? (
            <>
              <span
                style={{
                  width: 15,
                  height: 15,
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderTopColor: "#fff",
                  borderRadius: "50%",
                  animation: "bdSpin 0.7s linear infinite",
                  display: "inline-block",
                }}
              />
              Connecting…
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <rect x="2" y="2" width="9" height="14" rx="2" />
                <rect x="13" y="2" width="9" height="9" rx="2" />
              </svg>
              Sign in with Trello
            </>
          )}
        </button>

        {typeof onTryDemo === "function" && (
          <button
            type="button"
            className="bd-btn-secondary"
            onClick={onTryDemo}
            style={{ width: "100%", marginTop: 10, padding: "10px 16px" }}
          >
            Preview with Sample Data
          </button>
        )}

        <p
          style={{
            fontSize: 11.5,
            color: "#64748b",
            textAlign: "center",
            margin: "16px 0 0",
            lineHeight: 1.5,
          }}
        >
          By signing in you grant Board Declutter read &amp; write access to clean up your Trello cards.
        </p>
      </div>
    </div>
  );
}
