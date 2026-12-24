import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, loading } = useAuth();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault();
    setError('');
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    const result = await login(credentials);
    if (!result.success) setError(result.error);
  };
  return (
    <main className="admin-login">
      <form onSubmit={submit}>
        <div className="workspace-brand"><b>SM</b> Portfolio admin</div>
        <h1>Sign in</h1>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" autoComplete="username" required />
        <label htmlFor="password">Password</label>
        <div className="password-field">
          <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required />
          <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
            {show ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="sign-in" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} /></button>
      </form>
    </main>
  );
}
