'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Fingerprint, Loader2, LockKeyhole, Mail, Radar } from 'lucide-react';
import { adminRequest, errorMessage } from './api';
import { Notice } from './ui';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(''); setBusy(true);
    try {
      const result = await adminRequest<{ ok: boolean }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });
      if (result.ok !== true) throw new Error('Sign-in could not be confirmed. Please try again.');
      setEmail(''); setPassword('');
      router.replace('/admin/dashboard'); router.refresh();
    } catch (cause) { setError(errorMessage(cause)); setBusy(false); }
  }

  return (
    <main className="admin-login">
      <section className="admin-login-story" aria-label="RADAR Content Studio">
        <Link href="/" className="admin-brand">
          <span className="admin-brand-icon"><Radar size={28} /></span>
          <span className="admin-brand-copy">RADAR<small>CONTENT STUDIO</small></span>
        </Link>
        <div className="admin-login-orbit" aria-hidden="true"><span /><span /><span /><Radar size={60} /></div>
        <div className="admin-login-story-copy">
          <p className="admin-eyebrow">IDEAS DESERVE TO BE SEEN.</p>
          <h1>Behind every discovery,<br />a story worth sharing.</h1>
          <p>Your space to bring RADAR's research, people, and possibilities to the world.</p>
        </div>
        <div className="admin-login-story-footer">
          <span>Research & Development in Applied Radiology</span>
          <span>RADAR / RIT</span>
        </div>
      </section>

      <section className="admin-login-panel">
        <Link href="/" className="admin-back-link"><ArrowLeft size={16} />Back to website</Link>
        <div className="admin-login-form-wrap">
          <div className="admin-login-lock"><Fingerprint size={29} /></div>
          <p className="admin-eyebrow">WELCOME TO YOUR WORKSPACE</p>
          <h2>A little access.<br />A lot of possibility.</h2>
          <p className="admin-description">Sign in with your administrator credentials to continue.</p>

          <form onSubmit={submit} className="admin-login-form">
            {/* Email */}
            <label className="admin-label" htmlFor="admin-email">Email address</label>
            <div className="admin-passcode" style={{ marginBottom: '16px' }}>
              <Mail size={18} />
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="admin@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                disabled={busy}
                aria-invalid={!!error}
              />
            </div>

            {/* Password */}
            <label className="admin-label" htmlFor="admin-password">Password</label>
            <div className="admin-passcode">
              <LockKeyhole size={18} />
              <input
                id="admin-password"
                name="password"
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                disabled={busy}
                aria-invalid={!!error}
                aria-describedby={error ? 'admin-login-error' : undefined}
              />
              <button
                type="button"
                className="admin-icon-button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                onClick={() => setVisible(v => !v)}
              >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && <div id="admin-login-error" style={{ marginTop: '12px' }}><Notice>{error}</Notice></div>}

            <button
              className="admin-button admin-login-submit"
              disabled={busy || !email || !password}
              type="submit"
            >
              {busy
                ? <><Loader2 className="admin-spin" size={18} />Verifying access…</>
                : <>Enter workspace<ArrowRight size={18} /></>}
            </button>
          </form>

          <p className="admin-login-private"><LockKeyhole size={13} />A private workspace for authorized administrators.</p>
        </div>
        <p className="admin-login-help">Need access? Contact your website administrator.</p>
      </section>
    </main>
  );
}
