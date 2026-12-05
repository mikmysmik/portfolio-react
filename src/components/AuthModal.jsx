import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

export default function AuthModal({ isOpen, mode, onModeChange, onClose, openerRef }) {
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgot, setIsForgot] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSignUp = async () => {
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    alert("Registration successful! Check your email.");
  };

  const handleLogin = async () => {
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    setLoading(false);

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Incorrect email or password."
          : error.message
      );
      return;
    }

    console.log("Successfully logged in:", data.user);

    onClose();
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: window.location.origin,
      }
    );

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess("Password reset instructions have been sent to your email.");
  };

  const modalWindowRef = useRef(null);
  useEffect(() => {
    if (isOpen) setShowPassword(false);
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const modal = modalWindowRef.current;
    const getFocusableElements = () => {
      if (!modal) return [];
      return Array.from(
        modal.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element instanceof HTMLElement && element.getClientRects().length > 0);
    };

    // Put keyboard focus inside the dialog when it opens.
    const firstInput = modal?.querySelector('input:not([disabled])');
    (firstInput instanceof HTMLElement ? firstInput : modal)?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        modal?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !modal?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !modal?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus to the control that opened the dialog, if it still exists.
      if (openerRef.current?.isConnected) openerRef.current.focus();
    };
  }, [isOpen, onClose, openerRef]);

  const isSignup = mode === "signup";
  const switchMode = () => onModeChange((current) => current === "login" ? "signup" : "login");

  return (
    <div className={`auth-modal${isOpen ? " active is-open" : ""}`} id="authModal" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }} aria-hidden={!isOpen} inert={!isOpen}>
      <div ref={modalWindowRef} tabIndex={-1} className="auth-modal__window" id="authModalWindow" role="dialog" aria-modal="true" aria-labelledby="authModalTitle">
        <button type="button" className="auth-modal__close" id="authModalClose" aria-label="Close modal" onClick={onClose}>×</button>
        <div className="auth-modal__content">
          <span className="auth-modal__label" id="authModalLabel">
              {isForgot
                ? "ACCOUNT RECOVERY"
                : isSignup
                  ? "CREATE ACCOUNT"
                  : "WELCOME BACK"}
          </span>

          <h2 id="authModalTitle">
            {isForgot
              ? "Forgot Password?"
              : isSignup
                ? "Sign Up"
                : "Log In"}
          </h2>
          {!isForgot && (
            <div className="sso-buttons">
              <button type="button" className="sso-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                Continue with Google
              </button>
              <button type="button" className="sso-btn">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.85c.66-.8 1.12-1.92.99-3.05-.97.04-2.15.65-2.85 1.47-.62.72-1.16 1.87-1.01 2.98 1.08.08 2.21-.59 2.87-1.4z"/></svg>
                Continue with Apple
              </button>
            </div>
          )}
          {!isForgot && (
            <div className="auth-divider">
              <span>or email</span>
            </div>
          )}
          <form
            id="authForm"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();

              if (loading) return;

              if (isForgot) {
                handleForgotPassword();
              } else if (isSignup) {
                handleSignUp();
              } else {
                handleLogin();
              }
            }}
          >
            {isSignup && <div className="form-group signup-only">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>}
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                type="email"
                id="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {!isForgot && (
              <div className="form-group">
                <div className="form-group__header">
                  <label htmlFor="password">Password</label>

                  {!isSignup && (
                    <button
                      type="button"
                      className="forgot-link"
                      onClick={() => {
                        setIsForgot(true);
                        setError("");
                        setSuccess("");
                      }}
                    >
                      Forgot?
                    </button>
                  )}
                </div>

                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="toggle-password"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    <svg
                      className="eye-icon"
                      width="18"
                      height="18"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}
            {success && (
              <div className="auth-success" role="status">
                {success}
              </div>
            )}
            {isSignup && !isForgot && <div className="form-terms signup-only">
              <label className="checkbox-container">
                <input type="checkbox" id="termsCheckbox" required />
                <span className="checkmark" />
                <span className="terms-text">I agree to the <a href="#terms" onClick={(event) => event.preventDefault()}>Terms</a> and <a href="#privacy" onClick={(event) => event.preventDefault()}>Privacy Policy</a></span>
              </label>
            </div>}
            <button
              type="submit"
              className="auth-modal__submit"
              disabled={loading}
            >
              <span className="btn-text">
                {loading
                  ? "Please wait..."
                  : isForgot
                    ? "Send Reset Link"
                    : "Continue"}
              </span>
            </button>
          </form>
          <p className="auth-modal__switch">
            {isForgot ? (
              <>
                Remember your password?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsForgot(false);
                    setError("");
                    setSuccess("");
                  }}
                >
                  Log In
                </button>
              </>
            ) : (
              <>
                {isSignup
                  ? "Already have an account? "
                  : "Don't have an account? "}

                <button
                  type="button"
                  id="switchAuth"
                  onClick={switchMode}
                >
                  {isSignup ? "Log In" : "Sign Up"}
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
