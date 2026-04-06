import { useState, useMemo } from "react";
import WithdrawModal from "../components/WithdrawModal";
import BlockedModal from "../components/BlockedModal";

// ── Generate a stable unique account ID from user id ─────────────────────
function generateAccountId(userId) {
  const seed = String(userId || Date.now());
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const part1 = String(Math.abs(hash % 10000)).padStart(4, "0");
  const part2 = String(Math.abs((hash >> 8) % 10000)).padStart(4, "0");
  const part3 = String(Math.abs((hash >> 16) % 10000)).padStart(4, "0");
  const part4 = String(Math.abs((hash >> 24) % 10000)).padStart(4, "0");
  return `${part1}-${part2}-${part3}-${part4}`;
}

const TRANSACTIONS = [
  { id: 1, desc: "Direct Deposit — Employer",   date: "Jun 28, 2025", amount: +200000.00, type: "credit" },
  // { id: 2, desc: "Amazon.com Purchase",          date: "Jun 27, 2025", amount: -89.99,  type: "debit"  },
  // { id: 3, desc: "Utility Bill — ConEd",         date: "Jun 25, 2025", amount: -134.50, type: "debit"  },
  // { id: 4, desc: "Zelle Transfer from Mike",     date: "Jun 24, 2025", amount: +500.00, type: "credit" },
  // { id: 5, desc: "Grocery Store — Whole Foods",  date: "Jun 22, 2025", amount: -67.30,  type: "debit"  },
  // { id: 6, desc: "Netflix Subscription",         date: "Jun 20, 2025", amount: -15.99,  type: "debit"  },
  // { id: 7, desc: "Interest Earned",              date: "Jun 18, 2025", amount: +12.40,  type: "credit" },
  // { id: 8, desc: "ATM Withdrawal",               date: "Jun 15, 2025", amount: -200.00, type: "debit"  },
];

export default function Dashboard({ user, onLogout }) {
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showBlocked, setShowBlocked]   = useState(false);
  const [maskId, setMaskId]             = useState(true);

  const balance   = 100000.00;
  const accountId = useMemo(() => generateAccountId(user.id), [user.id]);
  const displayId = maskId
    ? accountId.replace(/\d(?=\d{4})/g, "•").replace(/[^•\-]/g, (c) => (/\d/.test(c) ? c : c))
    : accountId;

  // simpler masking: show last segment only
  const maskedId = maskId
    ? "••••-••••-••••-" + accountId.split("-")[3]
    : accountId;

  const handleWithdrawSubmit = () => {
    setShowWithdraw(false);
    setShowBlocked(true);
  };

  return (
    <div style={s.root}>

      {/* ── Navbar ─────────────────────────────────────────── */}
      <nav style={s.nav}>
        <div style={s.navLeft}>
          <div style={s.navLogo}>
            <div style={s.logoBox}><CreditCardIcon color="#fff" size={18} /></div>
            <span style={s.logoText}>FirstVault Bank</span>
          </div>
          <div style={s.navLinks}>
            {["Overview","Accounts","Transfers","Payments","Invest"].map(l => (
              <span key={l} style={s.navLink}>{l}</span>
            ))}
          </div>
        </div>
        <div style={s.navRight}>
          <div style={s.notifWrap}>
            <BellIcon color="#fff" size={18} />
            <span style={s.notifDot} />
          </div>
          <div style={s.avatar}>{user.name.split(" ").map(n => n[0]).join("")}</div>
          <span style={s.userName}>{user.name}</span>
          <button onClick={onLogout} style={s.logoutBtn}>Sign Out</button>
        </div>
      </nav>

      {/* ── Hero Banner ────────────────────────────────────── */}
      <div style={s.heroBanner}>
        <div style={s.heroContent}>
          <div>
            <p style={s.heroLabel}>Total Account Balance</p>
            <h1 style={s.heroBalance}>
              ${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </h1>
            {/* Account ID row */}
            <div style={s.accountIdRow}>
              <span style={s.heroSub}>Account ID:&nbsp;</span>
              <span style={s.accountIdValue}>{maskedId}</span>
              <button style={s.maskToggle} onClick={() => setMaskId(v => !v)} title={maskId ? "Show full ID" : "Hide ID"}>
                {maskId ? <EyeIcon color="rgba(255,255,255,0.6)" size={14} /> : <EyeOffIcon color="rgba(255,255,255,0.6)" size={14} />}
              </button>
              <button style={s.copyBtn} onClick={() => navigator.clipboard?.writeText(accountId)} title="Copy ID">
                <CopyIcon color="rgba(255,255,255,0.6)" size={14} />
              </button>
            </div>
            <p style={s.heroSub}>Account ending {user.accountNumber} · Checking Account</p>
          </div>
          <div style={s.heroActions}>
            <button style={s.heroBtn} onClick={() => setShowWithdraw(true)}>
              <ArrowDownIcon color="#0a2647" size={16} /> Withdraw
            </button>
            <button style={{ ...s.heroBtn, ...s.heroBtnOutline }}>
              <ArrowRightLeftIcon color="#fff" size={16} /> Transfer
            </button>
            <button style={{ ...s.heroBtn, ...s.heroBtnOutline }}>
              <ReceiptIcon color="#fff" size={16} /> Pay Bills
            </button>
          </div>
        </div>
      </div>

      {/* ── Stat Cards ─────────────────────────────────────── */}
      <div style={s.cardsRow}>
        {[
          { label: "Available Balance",    value: "$200,000.00",  icon: <WalletIcon color="#0a2647" size={20} />,    color: "#0a2647" },
          // { label: "Pending Transactions", value: "$0.00",         icon: <ClockIcon color="#d97706" size={20} />,     color: "#d97706" },
          // { label: "Monthly Spending",     value: "$507.78",       icon: <TrendingDownIcon color="#dc2626" size={20}/>, color: "#dc2626" },
          // { label: "Rewards Points",       value: "12,450 pts",    icon: <StarIcon color="#7c3aed" size={20} />,       color: "#7c3aed" },
        ].map(card => (
          <div key={card.label} style={s.statCard}>
            <div style={{ ...s.statIcon, background: card.color + "18" }}>{card.icon}</div>
            <div>
              <p style={s.statLabel}>{card.label}</p>
              <p style={{ ...s.statValue, color: card.color }}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main body ──────────────────────────────────────── */}
      <div style={s.main}>

        {/* Transactions table */}
        <div style={s.txPanel}>
          <div style={s.panelHeader}>
            <h2 style={s.panelTitle}>Recent Transactions</h2>
            <span style={s.viewAll}>View All →</span>
          </div>
          <div style={s.tableHead}>
            <span style={{ flex: 3 }}>Description</span>
            <span style={{ flex: 1.5, textAlign: "center" }}>Date</span>
            <span style={{ flex: 1, textAlign: "right" }}>Amount</span>
          </div>
          {TRANSACTIONS.map(tx => (
            <div key={tx.id} style={s.txRow}>
              <div style={{ flex: 3, display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ ...s.txDot, background: tx.type === "credit" ? "#16a34a" : "#dc2626" }} />
                <span style={s.txDesc}>{tx.desc}</span>
              </div>
              <span style={{ ...s.txDate, flex: 1.5, textAlign: "center" }}>{tx.date}</span>
              <span style={{ ...s.txAmt, flex: 1, textAlign: "right", color: tx.type === "credit" ? "#16a34a" : "#dc2626" }}>
                {tx.type === "credit" ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        {/* Right sidebar */}
        <div style={s.sidebar}>

          {/* Quick Withdraw */}
          <div style={s.widget}>
            <div style={s.widgetHeader}>
              <BanknoteIcon color="#0a2647" size={16} />
              <h3 style={s.widgetTitle}>Quick Withdraw</h3>
            </div>
            <p style={s.widgetSub}>Tap an amount or enter your own</p>
            <div style={s.quickGrid}>
              {[100, 500, 1000, 5000].map(amt => (
                <button key={amt} style={s.quickBtn} onClick={() => setShowWithdraw(true)}>
                  ${amt.toLocaleString()}
                </button>
              ))}
            </div>
            <button style={s.customBtn} onClick={() => setShowWithdraw(true)}>
              <PencilIcon color="#fff" size={14} /> Custom Amount
            </button>
          </div>

          {/* Account ID card */}
          <div style={{ ...s.widget, marginTop: 16 }}>
            <div style={s.widgetHeader}>
              <FingerprintIcon color="#0a2647" size={16} />
              <h3 style={s.widgetTitle}>Account ID</h3>
            </div>
            <div style={s.idCard}>
              <span style={s.idDisplay}>{maskedId}</span>
              <button style={s.idToggle} onClick={() => setMaskId(v => !v)}>
                {maskId ? <EyeIcon color="#64748b" size={14} /> : <EyeOffIcon color="#64748b" size={14} />}
                {maskId ? "Reveal" : "Hide"}
              </button>
            </div>
            <p style={s.idHint}>Use this ID for incoming transfers</p>
          </div>

          {/* Security */}
          <div style={{ ...s.widget, marginTop: 16 }}>
            <div style={s.widgetHeader}>
              <ShieldCheckIcon color="#0a2647" size={16} />
              <h3 style={s.widgetTitle}>Account Security</h3>
            </div>
            {[
              { icon: <ShieldCheckIcon color="#16a34a" size={14} />, label: "Two-Factor Auth", value: "Active" },
              { icon: <ClockIcon color="#16a34a" size={14} />,       label: "Last Login",      value: "Today, 9:42 AM" },
              { icon: <ZapIcon color="#16a34a" size={14} />,         label: "Fraud Shield",    value: "Enabled" },
            ].map(item => (
              <div key={item.label} style={s.secRow}>
                {item.icon}
                <span style={s.secLabel}>{item.label}:</span>
                <strong style={s.secValue}>{item.value}</strong>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── Modals ─────────────────────────────────────────── */}
      {showWithdraw && (
        <WithdrawModal
          onClose={() => setShowWithdraw(false)}
          onSubmit={handleWithdrawSubmit}
          balance={balance}
          user={user}
          accountId={accountId}
        />
      )}
      {showBlocked && <BlockedModal onClose={() => setShowBlocked(false)} />}
    </div>
  );
}

// ── Lucide-style SVG icon components ─────────────────────────────────────
const ic = (path, extra = "") => ({ color = "#000", size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    dangerouslySetInnerHTML={{ __html: path }} />
);

const CreditCardIcon    = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M2 11h20"/><circle cx="6" cy="15" r="1.5" fill={color} stroke="none"/></svg>;
const BellIcon          = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>;
const ArrowDownIcon     = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>;
const ArrowRightLeftIcon= ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>;
const ReceiptIcon       = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/></svg>;
const WalletIcon        = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-5"/><path d="M16 12h6"/><circle cx="19" cy="12" r="1" fill={color} stroke="none"/></svg>;
const ClockIcon         = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const TrendingDownIcon  = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>;
const StarIcon          = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const BanknoteIcon      = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>;
const PencilIcon        = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const FingerprintIcon   = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0110 10"/><path d="M5 12a7 7 0 017-7"/><path d="M8 12a4 4 0 014-4"/><path d="M12 12v.01"/><path d="M12 16c0-2.5 1-4 3-5"/><path d="M12 20c0-4 2-7 5-8"/></svg>;
const EyeIcon           = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const EyeOffIcon        = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
const CopyIcon          = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>;
const ShieldCheckIcon   = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>;
const ZapIcon           = ({ color, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;

// ── Styles ───────────────────────────────────────────────────────────────
const s = {
  root: { minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Georgia', serif" },

  // nav
  nav: { background: "linear-gradient(90deg,#0a2647,#1a3a5c)", padding: "0 40px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 12px rgba(0,0,0,0.25)" },
  navLeft: { display: "flex", alignItems: "center", gap: 40 },
  navLogo: { display: "flex", alignItems: "center", gap: 10 },
  logoBox: { width: 34, height: 34, borderRadius: 7, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" },
  logoText: { color: "#fff", fontSize: 16, fontWeight: "bold", letterSpacing: "0.04em" },
  navLinks: { display: "flex", gap: 28 },
  navLink: { color: "rgba(255,255,255,0.75)", fontSize: 13.5, cursor: "pointer" },
  navRight: { display: "flex", alignItems: "center", gap: 16 },
  notifWrap: { position: "relative", cursor: "pointer", display: "flex" },
  notifDot: { position: "absolute", top: 0, right: 0, width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", border: "1.5px solid #0a2647" },
  avatar: { width: 34, height: 34, borderRadius: "50%", background: "#fbbf24", color: "#0a2647", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 13 },
  userName: { color: "rgba(255,255,255,0.85)", fontSize: 13 },
  logoutBtn: { background: "rgba(255,255,255,0.12)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 6, padding: "6px 14px", fontSize: 12.5, cursor: "pointer", fontFamily: "inherit" },

  // hero
  heroBanner: { background: "linear-gradient(135deg,#0a2647 0%,#1a3a5c 60%,#205081 100%)", padding: "36px 40px" },
  heroContent: { maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 24 },
  heroLabel: { color: "rgba(255,255,255,0.6)", fontSize: 11, marginBottom: 8, letterSpacing: "0.1em", textTransform: "uppercase" },
  heroBalance: { color: "#fff", fontSize: 44, fontWeight: "bold", margin: "0 0 10px", letterSpacing: "0.02em" },
  accountIdRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 },
  accountIdValue: { color: "rgba(255,255,255,0.9)", fontSize: 13, fontFamily: "monospace", letterSpacing: "0.08em" },
  maskToggle: { background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: 2 },
  copyBtn: { background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: 2 },
  heroSub: { color: "rgba(255,255,255,0.5)", fontSize: 12.5 },
  heroActions: { display: "flex", gap: 12 },
  heroBtn: { display: "flex", alignItems: "center", gap: 8, background: "#fbbf24", color: "#0a2647", border: "none", borderRadius: 8, padding: "12px 20px", fontSize: 14, fontWeight: "bold", cursor: "pointer", fontFamily: "inherit" },
  heroBtnOutline: { background: "rgba(255,255,255,0.1)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.3)" },

  // stat cards
  cardsRow: { display: "flex", gap: 16, padding: "24px 40px 0", maxWidth: 1180, margin: "0 auto", flexWrap: "wrap" },
  statCard: { flex: 1, minWidth: 200, background: "#fff", borderRadius: 12, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #e2e8f0" },
  statIcon: { width: 44, height: 44, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  statLabel: { fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: "bold" },

  // main
  main: { display: "flex", gap: 20, padding: "20px 40px 40px", maxWidth: 1180, margin: "0 auto" },

  // transactions
  txPanel: { flex: 1, background: "#fff", borderRadius: 12, padding: "24px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #e2e8f0" },
  panelHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  panelTitle: { fontSize: 17, fontWeight: "bold", color: "#0a2647", margin: 0 },
  viewAll: { fontSize: 13, color: "#1a3a5c", cursor: "pointer" },
  tableHead: { display: "flex", padding: "8px 12px", background: "#f8fafc", borderRadius: 6, fontSize: 11, color: "#94a3b8", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 },
  txRow: { display: "flex", alignItems: "center", padding: "13px 12px", borderBottom: "1px solid #f1f5f9" },
  txDot: { width: 8, height: 8, borderRadius: "50%", flexShrink: 0 },
  txDesc: { fontSize: 13.5, color: "#334155" },
  txDate: { fontSize: 12.5, color: "#94a3b8" },
  txAmt: { fontSize: 14, fontWeight: "600" },

  // sidebar
  sidebar: { width: 280, flexShrink: 0 },
  widget: { background: "#fff", borderRadius: 12, padding: "20px", boxShadow: "0 1px 6px rgba(0,0,0,0.07)", border: "1px solid #e2e8f0" },
  widgetHeader: { display: "flex", alignItems: "center", gap: 8, marginBottom: 4 },
  widgetTitle: { fontSize: 14, fontWeight: "bold", color: "#0a2647", margin: 0 },
  widgetSub: { fontSize: 11.5, color: "#94a3b8", marginBottom: 14 },
  quickGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 },
  quickBtn: { padding: "10px 0", background: "#f1f5f9", border: "1.5px solid #e2e8f0", borderRadius: 7, fontSize: 13.5, color: "#1a3a5c", cursor: "pointer", fontFamily: "inherit", fontWeight: "600", textAlign: "center" },
  customBtn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", padding: "10px", background: "linear-gradient(135deg,#0a2647,#1a3a5c)", border: "none", borderRadius: 7, fontSize: 13, color: "#fff", cursor: "pointer", fontFamily: "inherit", fontWeight: "600" },

  // account id widget
  idCard: { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, marginBottom: 6 },
  idDisplay: { fontFamily: "monospace", fontSize: 13, color: "#1e293b", letterSpacing: "0.06em" },
  idToggle: { display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", fontSize: 11, color: "#64748b", cursor: "pointer", fontFamily: "inherit" },
  idHint: { fontSize: 11, color: "#94a3b8", margin: 0 },

  // security
  secRow: { display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "#475569", marginTop: 10 },
  secLabel: { flex: 1 },
  secValue: { color: "#0a2647" },
};
