"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DEMO_USERS,
  BRANCHES,
  UserProfile,
  setCurrentUser,
  requestOtp,
  verifyOtp,
  findUserByEmail,
  findUserByPhone,
} from "@/lib/auth-store";

export default function LoginPage() {
  const router = useRouter();

  // Active Login Mode: "password" | "otp" | "persona" | "sso" | "jobToken"
  const [activeTab, setActiveTab] = useState<"password" | "otp" | "persona" | "sso" | "jobToken">("password");

  // Form states
  const [emailOrId, setEmailOrId] = useState("priya.s@motorworld.in");
  const [password, setPassword] = useState("advisor123");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("chennai-main");
  const [rememberMe, setRememberMe] = useState(true);

  // OTP flow states
  const [phoneNumber, setPhoneNumber] = useState("+91 98765 43210");
  const [otpStep, setOtpStep] = useState<"phone" | "verify">("phone");
  const [otpValue, setOtpValue] = useState(["", "", "", "", "", ""]);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(30);

  // Job token flow state
  const [jobCardNumber, setJobCardNumber] = useState("MW-2026-1001");

  // Feedback & Loading
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successToast, setSuccessToast] = useState("");

  // Forgot password modal
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSubmitted, setResetSubmitted] = useState(false);

  // SSO state
  const [ssoProvider, setSsoProvider] = useState<"google" | "microsoft" | null>(null);

  // OTP Countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpStep === "verify" && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [otpStep, countdown]);

  function handleCompleteLogin(user: UserProfile) {
    setIsLoading(true);
    setErrorMessage("");
    setTimeout(() => {
      // Apply selected branch if staff
      const userWithBranch: UserProfile = {
        ...user,
        branchId: selectedBranch,
        branch: BRANCHES.find(b => b.id === selectedBranch)?.name || user.branch,
      };

      setCurrentUser(userWithBranch);
      setIsLoading(false);
      setSuccessToast(`Welcome back, ${user.name}!`);

      setTimeout(() => {
        if (user.role === "CUSTOMER") {
          router.push("/customer");
        } else if (user.role === "VENDOR") {
          router.push("/vendor");
        } else if (user.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/");
        }
      }, 700);
    }, 600);
  }

  // 1. Password Login
  function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");

    if (!emailOrId.trim()) {
      setErrorMessage("Please enter your work email or employee ID.");
      return;
    }
    if (!password.trim()) {
      setErrorMessage("Please enter your password.");
      return;
    }

    const found = findUserByEmail(emailOrId);
    if (!found) {
      setErrorMessage("User not found with this work email/ID. Try: priya.s@motorworld.in or admin@motorworld.in");
      return;
    }

    handleCompleteLogin(found);
  }

  // 2. Mobile OTP Flow
  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    if (!phoneNumber.trim() || phoneNumber.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = requestOtp(phoneNumber);
      setGeneratedOtp(res.otp);
      setOtpStep("verify");
      setCountdown(30);
      setIsLoading(false);
    }, 500);
  }

  function handleOtpChange(index: number, val: string) {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...otpValue];
    next[index] = val;
    setOtpValue(next);

    // Auto-advance focus
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  }

  function handleAutoFillOtp() {
    if (generatedOtp) {
      const digits = generatedOtp.split("").slice(0, 6);
      setOtpValue(digits);
    }
  }

  function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const code = otpValue.join("");
    if (code.length !== 6) {
      setErrorMessage("Please enter the complete 6-digit OTP.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const isValid = verifyOtp(phoneNumber, code);
      if (!isValid) {
        setIsLoading(false);
        setErrorMessage("Invalid OTP code. Please check or use auto-fill.");
        return;
      }

      const matchedUser = findUserByPhone(phoneNumber);
      handleCompleteLogin(matchedUser);
    }, 600);
  }

  // 3. Quick Role Persona Login
  function handlePersonaSelect(user: UserProfile) {
    handleCompleteLogin(user);
  }

  // 4. Enterprise SSO Login
  function handleSsoLogin(provider: "google" | "microsoft") {
    setSsoProvider(provider);
    setIsLoading(true);
    setTimeout(() => {
      // Pick Director / Admin for SSO simulation
      const ssoUser = DEMO_USERS[0];
      handleCompleteLogin({
        ...ssoUser,
        name: `${ssoUser.name} (${provider === "google" ? "Google SSO" : "Entra ID"})`,
      });
      setSsoProvider(null);
    }, 1200);
  }

  // 5. Job Card / Magic Access Token Login
  function handleJobTokenLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!jobCardNumber.trim()) {
      setErrorMessage("Please enter a valid Job Card Number (e.g. MW-2026-1001)");
      return;
    }

    const customerUser = DEMO_USERS.find(u => u.role === "CUSTOMER") || DEMO_USERS[6];
    handleCompleteLogin({
      ...customerUser,
      assignedJobId: "job-1001",
    });
  }

  return (
    <div className="login-page-container">
      {/* Background Ambience */}
      <div className="login-bg-art">
        <div className="login-circle circle-1" />
        <div className="login-circle circle-2" />
      </div>

      <div className="login-card-wrapper">
        {/* Top Branding */}
        <div className="login-header">
          <div className="brand" style={{ justifyContent: "center", padding: "0 0 16px" }}>
            <span className="brand-mark" style={{ width: 44, height: 44, fontSize: 16 }}>
              MW
            </span>
            <span>
              <b style={{ fontSize: 15, letterSpacing: 2 }}>MOTOR WORLD</b>
              <small style={{ fontSize: 9 }}>WORKSHOP OPERATIONS PLATFORM</small>
            </span>
          </div>
          <h1 className="login-title">Sign in to your account</h1>
          <p className="login-subtitle">
            Secure multi-channel authentication for Workshop Staff, Management & Vehicle Owners
          </p>
        </div>

        {/* Login Method Tabs */}
        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab ${activeTab === "password" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("password");
              setErrorMessage("");
            }}
          >
            <span>🔑</span> Password
          </button>
          <button
            type="button"
            className={`login-tab ${activeTab === "otp" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("otp");
              setErrorMessage("");
            }}
          >
            <span>📱</span> Mobile OTP
          </button>
          <button
            type="button"
            className={`login-tab ${activeTab === "persona" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("persona");
              setErrorMessage("");
            }}
          >
            <span>⚡</span> 1-Click Role
          </button>
          <button
            type="button"
            className={`login-tab ${activeTab === "sso" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("sso");
              setErrorMessage("");
            }}
          >
            <span>🏢</span> SSO
          </button>
          <button
            type="button"
            className={`login-tab ${activeTab === "jobToken" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("jobToken");
              setErrorMessage("");
            }}
          >
            <span>🎫</span> Job Card Token
          </button>
        </div>

        {/* Global Feedback Alert */}
        {errorMessage && <div className="login-alert error">{errorMessage}</div>}
        {successToast && <div className="login-alert success">{successToast}</div>}

        {/* Tab 1: Password Login */}
        {activeTab === "password" && (
          <form className="login-form" onSubmit={handlePasswordLogin}>
            <div className="form-group">
              <label>Work Email or Employee ID</label>
              <input
                type="text"
                value={emailOrId}
                onChange={e => setEmailOrId(e.target.value)}
                placeholder="e.g. priya.s@motorworld.in or EMP-ADV-12"
                required
              />
            </div>

            <div className="form-group">
              <div className="label-with-link">
                <label>Password</label>
                <button
                  type="button"
                  className="text-link-button"
                  onClick={() => setShowForgotPassword(true)}
                >
                  Forgot password?
                </button>
              </div>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Operating Branch</label>
              <select
                value={selectedBranch}
                onChange={e => setSelectedBranch(e.target.value)}
              >
                {BRANCHES.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="remember-me-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                />
                <span>Keep me signed in for 30 days</span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-login" disabled={isLoading}>
              {isLoading ? "Authenticating credentials..." : "Sign In with Password →"}
            </button>

            <div className="credential-hints">
              <small>
                💡 <b>Demo credentials:</b>
                <br />
                • Service Advisor: <code>priya.s@motorworld.in</code> / <code>advisor123</code>
                <br />
                • Administrator: <code>admin@motorworld.in</code> / <code>admin123</code>
              </small>
            </div>
          </form>
        )}

        {/* Tab 2: Mobile OTP Login */}
        {activeTab === "otp" && (
          <div className="login-form">
            {otpStep === "phone" ? (
              <form onSubmit={handleSendOtp}>
                <div className="form-group">
                  <label>Mobile Number (Registered with Workshop)</label>
                  <div className="phone-input-wrap">
                    <span className="phone-prefix">🇮🇳 +91</span>
                    <input
                      type="tel"
                      value={phoneNumber.replace("+91 ", "")}
                      onChange={e => setPhoneNumber(`+91 ${e.target.value}`)}
                      placeholder="98765 43210"
                      required
                    />
                  </div>
                  <small style={{ color: "#8b95a4", fontSize: 10, marginTop: 4, display: "block" }}>
                    Works for Workshop Technicians on floor & Customer self-service
                  </small>
                </div>

                <div className="form-group">
                  <label>Workshop Branch Scope</label>
                  <select
                    value={selectedBranch}
                    onChange={e => setSelectedBranch(e.target.value)}
                  >
                    {BRANCHES.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="btn btn-primary btn-login" disabled={isLoading}>
                  {isLoading ? "Dispatching secure OTP..." : "Send Verification Code (SMS / WhatsApp) →"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <div className="otp-banner">
                  <div className="otp-icon">✉️</div>
                  <div>
                    <b>OTP sent to {phoneNumber}</b>
                    <p>Enter the 6-digit code received via SMS/WhatsApp.</p>
                  </div>
                </div>

                {generatedOtp && (
                  <div className="demo-otp-hint">
                    <span>Demo Simulated Code: <b>{generatedOtp}</b></span>
                    <button type="button" onClick={handleAutoFillOtp} className="btn-autofill">
                      Auto-fill OTP
                    </button>
                  </div>
                )}

                <div className="otp-inputs-grid">
                  {otpValue.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-input-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(idx, e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Backspace" && !digit && idx > 0) {
                          document.getElementById(`otp-input-${idx - 1}`)?.focus();
                        }
                      }}
                      className="otp-box"
                      autoFocus={idx === 0}
                    />
                  ))}
                </div>

                <div className="otp-timer-row">
                  {countdown > 0 ? (
                    <span>Resend code in <b>{countdown}s</b></span>
                  ) : (
                    <button
                      type="button"
                      className="text-link-button"
                      onClick={() => {
                        const res = requestOtp(phoneNumber);
                        setGeneratedOtp(res.otp);
                        setCountdown(30);
                      }}
                    >
                      Resend new OTP code
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-link-button"
                    onClick={() => {
                      setOtpStep("phone");
                      setOtpValue(["", "", "", "", "", ""]);
                    }}
                  >
                    Change phone number
                  </button>
                </div>

                <button type="submit" className="btn btn-primary btn-login" disabled={isLoading}>
                  {isLoading ? "Verifying Token..." : "Verify & Sign In →"}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 3: 1-Click Role Persona Quick Login */}
        {activeTab === "persona" && (
          <div className="persona-selector-grid">
            <p className="persona-intro">
              Select any of the 7 official architecture personas to experience the system from that role&apos;s perspective:
            </p>
            <div className="persona-list">
              {DEMO_USERS.map(u => (
                <div
                  key={u.id}
                  className="persona-card"
                  onClick={() => handlePersonaSelect(u)}
                >
                  <div className={`persona-avatar avatar-${u.role.toLowerCase()}`}>
                    {u.avatar}
                  </div>
                  <div className="persona-details">
                    <div className="persona-header-line">
                      <b>{u.name}</b>
                      <span className={`role-badge badge-${u.role.toLowerCase()}`}>
                        {u.roleLabel}
                      </span>
                    </div>
                    <small>{u.department}</small>
                    <div className="persona-meta">
                      <span>{u.email}</span>
                      <span>{u.branch.split("·")[0]}</span>
                    </div>
                  </div>
                  <div className="persona-action">
                    <span>Login →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Single Sign-On (SSO) */}
        {activeTab === "sso" && (
          <div className="sso-container">
            <p className="sso-description">
              Authenticate via your organization&apos;s Enterprise Identity Provider (Okta, Azure AD, or Google Workspace).
            </p>

            <div className="sso-buttons">
              <button
                type="button"
                className="sso-btn sso-google"
                onClick={() => handleSsoLogin("google")}
                disabled={isLoading}
              >
                <span className="sso-icon">G</span>
                <span>{isLoading && ssoProvider === "google" ? "Authenticating with Google Workspace..." : "Sign in with Google Workspace (@motorworld.in)"}</span>
              </button>

              <button
                type="button"
                className="sso-btn sso-microsoft"
                onClick={() => handleSsoLogin("microsoft")}
                disabled={isLoading}
              >
                <span className="sso-icon">⊞</span>
                <span>{isLoading && ssoProvider === "microsoft" ? "Authenticating with Entra ID..." : "Sign in with Microsoft 365 / Entra ID"}</span>
              </button>
            </div>

            <div className="sso-note">
              <small>
                🔒 Enforces 2FA, enterprise domain restrictions, and branch-level group policy permissions as defined in Section 5.3 of the architecture.
              </small>
            </div>
          </div>
        )}

        {/* Tab 5: Job Card / Magic Token Login */}
        {activeTab === "jobToken" && (
          <form className="login-form" onSubmit={handleJobTokenLogin}>
            <div className="form-group">
              <label>Job Card Number or Direct Approval Token</label>
              <input
                type="text"
                value={jobCardNumber}
                onChange={e => setJobCardNumber(e.target.value)}
                placeholder="e.g. MW-2026-1001"
                required
              />
              <small style={{ color: "#8b95a4", fontSize: 10, marginTop: 4, display: "block" }}>
                Sent to vehicle owners via SMS when estimate is prepared or vehicle is ready
              </small>
            </div>

            <button type="submit" className="btn btn-primary btn-login" disabled={isLoading}>
              {isLoading ? "Locating Service Record..." : "Access Customer Vehicle Portal →"}
            </button>

            <div className="credential-hints">
              <small>
                💡 Try entering: <code>MW-2026-1001</code> (Arun Kumar - Hyundai Creta) or <code>MW-2026-1002</code> (Meena Raj - Maruti Baleno)
              </small>
            </div>
          </form>
        )}

        {/* Footer */}
        <div className="login-card-footer">
          <div>
            <b>Motor World Workshop Management System v1.0</b>
            <small>Compliant with Enterprise Architecture & Security Specifications</small>
          </div>
          <Link href="/" className="text-link">
            Explore Demo as Guest →
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Reset Account Password</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetSubmitted(false);
                }}
              >
                ✕
              </button>
            </div>

            {!resetSubmitted ? (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  setResetSubmitted(true);
                }}
                className="modal-body"
              >
                <p style={{ fontSize: 11, color: "#667085", margin: "0 0 14px" }}>
                  Enter your registered work email or phone number. We will send you a temporary password reset code.
                </p>
                <div className="form-group">
                  <label>Registered Work Email or Phone</label>
                  <input
                    type="text"
                    value={resetEmail}
                    onChange={e => setResetEmail(e.target.value)}
                    placeholder="e.g. priya.s@motorworld.in"
                    required
                  />
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowForgotPassword(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Send Reset Link
                  </button>
                </div>
              </form>
            ) : (
              <div className="modal-body">
                <div className="login-alert success">
                  ✓ Reset link sent to <b>{resetEmail || "your email"}</b>. Please check your inbox or SMS.
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 12 }}
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetSubmitted(false);
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
