import React, { useEffect, useMemo, useState } from "react";

// ---- Endpoint (env override supported) ----
const ENDPOINT =
  import.meta.env.VITE_API_ENDPOINT ||
  "https://process2-587089515796.europe-west1.run.app";

function useQueryParams() {
  return useMemo(() => new URLSearchParams(window.location.search), []);
}

function Dot({ color = "#16a34a", label = "status" }) {
  return <span aria-label={label} className="dot" style={{ backgroundColor: color }} />;
}
function Spinner() { return <div className="spinner" aria-hidden="true" />; }

export default function App() {
  const qp = useQueryParams();
  const campaign_name = qp.get("campaign_name") || qp.get("campaign") || "";
  const customer_id   = qp.get("customer_id")   || qp.get("clientId")  || "";

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");        // "PAUSED" | "ENABLED"/"ACTIVE"
  const [budget, setBudget] = useState(0);
  const [toast, setToast] = useState("");
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");
  const currency = "₪";

  const isPaused = status === "PAUSED";
  const isEnabled = !isPaused;

  function showToast(msg) {
    setToast(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(""), 2400);
  }

  async function postAction(action, extra = {}) {
    const body = { action, customer_id, campaign_name, ...extra };
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  }

  async function fetchDetails() {
    setLoading(true);
    setError("");
    try {
      const data = await postAction("campaign_details");
      if (data?.success && data?.campaign_details) {
        const d = data.campaign_details;
        setStatus(d.campaign_status || "");
        setBudget(Number(d.daily_budget) || 0);
      } else {
        throw new Error("Bad response");
      }
    } catch (e) {
      console.error(e);
      setError("Failed to load campaign details.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!campaign_name || !customer_id) {
      setError("Missing campaign_name or customer_id in the URL.");
      setLoading(false);
      return;
    }
    fetchDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign_name, customer_id]);

  async function handleToggle() {
    if (busy || loading) return;
    setBusy(true); setError("");
    try {
      const action = isEnabled ? "pause" : "start";
      const data = await postAction(action);
      if (!data?.success) throw new Error("Toggle failed");
      await fetchDetails();
      showToast(isEnabled ? "Campaign paused" : "Campaign enabled");
    } catch (e) {
      console.error(e);
      setError("Could not update campaign state.");
    } finally {
      setBusy(false);
    }
  }

  async function handleBudgetSave() {
    const value = Number(budgetInput);
    if (Number.isNaN(value) || value <= 0) {
      setError("Please enter a valid budget (greater than 0).");
      return;
    }
    setBusy(true); setError("");
    try {
      const data = await postAction("update_budget", { new_amount: value });
      if (!data?.success) throw new Error("Budget update failed");
      await fetchDetails();
      setShowBudgetModal(false);
      setBudgetInput("");
      showToast("Daily budget updated");
    } catch (e) {
      console.error(e);
      setError("Could not update daily budget.");
    } finally {
      setBusy(false);
    }
  }

  const titleStatus = isEnabled ? (
    <>Campaign Status <Dot color="#16a34a" label="enabled" /></>
  ) : (
    <>Campaign Status <span className="paused-ico" aria-label="paused">⏸</span></>
  );

  // Close modal with ESC
  useEffect(() => {
    function onEsc(e) { if (e.key === "Escape") setShowBudgetModal(false); }
    if (showBudgetModal) {
      window.addEventListener("keydown", onEsc);
      return () => window.removeEventListener("keydown", onEsc);
    }
  }, [showBudgetModal]);

  return (
    <div className="wrap">
      {/* Header with your logos (icon on mobile, wordmark on tablet/desktop) */}
      <header className="brand fade-in">
        <img src="/bilift-logo-icon.png" alt="BiLift icon" className="logo-icon" />
        {/* <img src="/bilift-wordmark.png" alt="BiLift wordmark" className="logo-wordmark" /> */}
      </header>

      <main className={`card-container ${loading ? "is-loading" : "ready"}`}>
        {loading ? (
          <div className="loading-panel">
            <Spinner />
            <p className="muted">Fetching campaign details…</p>
          </div>
        ) : (
          <>
            {error && <div className="alert">{error}</div>}

            {/* NEW: Campaign name section (shown before status) */}
            <section className="section fade-slide">
              <h2 className="title" dir="auto">
                Campaign Name: {campaign_name}
              </h2>
            </section>

            <section className="section fade-slide" style={{ animationDelay: "40ms" }}>
              <h2 className="title">{titleStatus}</h2>
              <button
                className={`primary-btn ${isEnabled ? "btn-neutral" : "btn-green"}`}
                onClick={handleToggle}
                disabled={busy}
                aria-busy={busy}
              >
                {busy ? "Please wait…" : isEnabled ? "Pause the campaign" : "Enable the campaign"}
              </button>

              <div className="divider"><span>or</span></div>
            </section>

            <section className="section fade-slide" style={{ animationDelay: "80ms" }}>
              <h2 className="title">
                Daily Budget: {budget}{currency}
              </h2>
              <button
                className="primary-btn btn-primary"
                onClick={() => { setBudgetInput(String(budget || "")); setShowBudgetModal(true); }}
                disabled={busy}
              >
                Update daily budget
              </button>

            </section>
          </>
        )}
      </main>

      {/* <footer className="footer">
        {customer_id && <div className="meta">Customer ID: <strong>{customer_id}</strong></div>}
      </footer> */}

      {toast && <div className="toast">{toast}</div>}

      {showBudgetModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Update daily budget</h3>
            <label className="input-label">
              Amount ({currency})
              <input
                type="number"
                min="0"
                step="1"
                inputMode="decimal"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="input"
                autoFocus
              />
            </label>
            <div className="row">
              <button className="secondary" onClick={() => setShowBudgetModal(false)} disabled={busy}>
                Cancel
              </button>
              <button className="primary" onClick={handleBudgetSave} disabled={busy}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
