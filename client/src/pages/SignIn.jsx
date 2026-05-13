import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPopular, imageUrl, POSTER_SIZE } from '../api/tmdb.js';
import SetupNotice from '../components/SetupNotice.jsx';
import { useAuth } from '../hooks/useAuth.js';

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export default function SignIn() {
  const [posters, setPosters] = useState([]);
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState('');
  const navigate = useNavigate();
  const { signIn, signUp, signInWithGoogle, hasFirebaseConfig, missingFirebaseEnv } = useAuth();
  const missingEnv = useMemo(() => {
    const missing = [...missingFirebaseEnv];
    if (!import.meta.env.VITE_TMDB_API_KEY) missing.push('VITE_TMDB_API_KEY');
    if (!import.meta.env.VITE_API_BASE_URL) missing.push('VITE_API_BASE_URL');
    return missing;
  }, [missingFirebaseEnv]);

  useEffect(() => {
    let cancelled = false;

    fetchPopular()
      .then((movies) => {
        if (!cancelled) setPosters(movies.filter((movie) => movie.poster_path).slice(0, 24));
      })
      .catch((error) => {
        if (!cancelled) setPageError(error.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const validate = () => {
    const nextErrors = {};
    if (!isEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setPageError('');

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
      navigate('/browse');
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setPageError('');
    try {
      await signInWithGoogle();
      navigate('/browse');
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="signin-page">
      <div className="poster-mosaic" aria-hidden="true">
        {posters.map((movie) => (
          <img key={movie.id} src={imageUrl(movie.poster_path, POSTER_SIZE)} alt="" />
        ))}
      </div>
      <div className="signin-overlay" />
      <a href="/signin" className="absolute left-6 top-5 z-10 font-display text-5xl tracking-wide text-vault-red sm:left-16 sm:top-8">
        STREAMVAULT
      </a>
      <section className="signin-card">
        <h1 className="mb-8 font-heading text-4xl font-extrabold text-white">{mode === 'signin' ? 'Sign In' : 'Sign Up'}</h1>
        {!!missingEnv.length && <SetupNotice items={missingEnv} />}
        {pageError && <p className="mt-4 rounded bg-vault-red/20 p-3 text-sm text-red-200">{pageError}</p>}
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="sr-only">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              className="auth-input"
              autoComplete="email"
            />
            {errors.email && <span className="mt-1 block text-sm text-red-400">{errors.email}</span>}
          </label>
          <label className="relative block">
            <span className="sr-only">Password</span>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="auth-input pr-12"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-vault-muted">
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
            {errors.password && <span className="mt-1 block text-sm text-red-400">{errors.password}</span>}
          </label>
          <button type="submit" disabled={loading || !hasFirebaseConfig} className="auth-button">
            {loading ? <span className="button-spinner" /> : mode === 'signin' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>
        <button type="button" disabled={loading || !hasFirebaseConfig} onClick={handleGoogle} className="auth-button mt-4 flex items-center justify-center gap-3">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white font-heading text-sm text-vault-red">G</span>
          Sign In with Google
        </button>
        <div className="mt-4 flex items-center justify-between text-sm text-vault-muted">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 accent-vault-red" />
            Remember Me
          </label>
          <a href="/signin" className="hover:underline">
            Need Help?
          </a>
        </div>
        <p className="mt-10 text-vault-muted">
          {mode === 'signin' ? 'New to StreamVault?' : 'Already streaming?'}{' '}
          <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="font-bold text-white hover:underline">
            {mode === 'signin' ? 'Sign Up Now' : 'Sign In Now'}
          </button>
        </p>
      </section>
    </main>
  );
}

