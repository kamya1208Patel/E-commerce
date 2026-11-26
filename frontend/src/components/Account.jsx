import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogOut, Package, UserRound } from 'lucide-react';
import { api } from '../service/api';
import { LoadState } from './Common';

export function Account({ auth, setUser }) {
  const [register, setRegister] = useState(false);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      const user = await api(register ? '/auth/register' : '/auth/login', form);
      setUser(user);
      if (location.state?.next) navigate(location.state.next, { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError('');
    try {
      await api('/auth/logout', {});
      setUser(null);
      setRegister(false);
      setVisible(false);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function choose(value) {
    setRegister(value);
    setError('');
    setVisible(false);
  }

  if (auth.loading || auth.error) return <div className="page"><LoadState result={auth} /></div>;
  return <div className="page account-page">
    <div className="panel account-panel">
      <div className="account-icon"><UserRound /></div>
      {auth.user ? <>
        <h1>Hi, {auth.user.name}</h1>
        <p>{auth.user.email}</p>
        <Link className="button wide" to="/orders"><Package size={20} /> My orders</Link>
        <button className="button secondary wide" onClick={logout} disabled={busy}><LogOut size={19} /> Sign out</button>
      </> : <>
        <h1>{register ? 'Create an account' : 'Welcome back'}</h1>
        <p>{register ? 'Join ShopEase to place and track orders.' : 'Sign in to your ShopEase account.'}</p>
        <div className="switch">
          <button type="button" aria-pressed={!register} disabled={busy} onClick={() => choose(false)}>Sign in</button>
          <button type="button" aria-pressed={register} disabled={busy} onClick={() => choose(true)}>Register</button>
        </div>
        <form onSubmit={submit} className="fields">
          {register && <label>Full name<input name="name" autoComplete="name" maxLength={80} required /></label>}
          <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>Password<span className="password-field"><input key={String(register)} name="password" type={visible ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} maxLength={72} required />
            <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(value => !value)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>
          </label>
          {register && <small>Use at least 8 characters.</small>}
          <button className="button wide" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </form>
      </>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  </div>;
}

