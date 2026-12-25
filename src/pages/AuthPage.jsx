import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, BarChart3, Check, Eye, EyeOff, LockKeyhole, MessageCircle, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ register = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', workspace: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const field = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await authenticate(register ? 'register' : 'login', form); navigate('/', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <main className="authPage"><section className="authVisual"><div className="authBrand"><span className="authBrandMark"><Activity size={20}/></span><b>LeadFlow</b></div><div className="authVisualContent"><span className="authEyebrow"><i/> THE WORKSPACE FOR GROWTH</span><h1>Every lead.<br/>A better<br/><em>conversation.</em></h1><p>Bring your leads, campaigns and team into one clear view. Build momentum from the first hello.</p><div className="authMiniStats"><div><span><Users size={15}/></span><b>One clear pipeline</b><small>Know what needs attention</small></div><div><span><MessageCircle size={15}/></span><b>Connected conversations</b><small>Keep follow-up moving</small></div></div></div><div className="authVisualFoot">© 2026 LeadFlow <span>•</span> Built for teams that grow</div><div className="authOrb authOrbOne"/><div className="authOrb authOrbTwo"/></section>
    <section className="authFormSide"><div className="authFormWrap"><div className="authFormHead"><span className="authMobileMark"><Activity size={17}/></span><span className="authWelcome">{register ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>{register ? 'Create your workspace' : 'Sign in to LeadFlow'}</h2><p>{register ? 'Set up your account and get your team moving.' : 'Enter your credentials to access your workspace.'}</p></div>
      <form className="authForm" onSubmit={submit}>
        {register && <><label>Your name<input autoComplete="name" required placeholder="e.g. Aisha Khan" value={form.name} onChange={field('name')}/></label><label>Workspace name<input required placeholder="e.g. Acme Growth" value={form.workspace} onChange={field('workspace')}/></label></>}
        <label>Work email<input type="email" autoComplete="email" required placeholder="you@company.com" value={form.email} onChange={field('email')}/></label>
        <label>Password<span className="authPassword"><input type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 10 : undefined} placeholder={register ? 'At least 10 characters' : 'Enter your password'} value={form.password} onChange={field('password')}/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span></label>
        {!register && <div className="authFormMeta"><span><LockKeyhole size={13}/> Your account is secure</span></div>}
        {error && <p className="authError" role="alert">{error}</p>}
        <button className="authSubmit" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create workspace' : 'Sign in'}{!busy && <ArrowRight size={16}/>}</button>
      </form>
      <p className="authSwitch">{register ? 'Already have an account?' : 'New to LeadFlow?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
      {register && <div className="authIncluded"><div><Check size={13}/> Private workspace</div><div><Check size={13}/> Starter plan included</div></div>}
      <div className="authTrust"><LockKeyhole size={13}/> Your workspace and lead data stay private to your account.</div>
    </div></section></main>;
}
