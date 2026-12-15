import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Navigate, useLocation, useNavigate, type Location } from 'react-router';
import { z } from 'zod';

import { ApiError } from '../api/errors';
import { useLogin, useSession } from '../auth/session';
import { showToast } from '../components/toast/toast-store';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Field';
import { fieldErrors, focusFirstError } from '../lib/form';
import { useDocumentTitle } from '../lib/use-document-title';
import { productListQuery } from '../products/queries';
import styles from './LoginPage.module.css';

export const DEMO_EMAIL = 'demo@google.com';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email.')
    .pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.'),
});

function loginErrorMessage(error: unknown): string {
  // The API answers 400 when the password breaks its format rules and 401 when it is
  // wrong. Both mean the same to the person typing it.
  if (error instanceof ApiError) {
    return error.status === 400 || error.status === 401
      ? 'Incorrect email or password.'
      : error.message;
  }
  return 'Something went wrong. Try again.';
}

export function LoginPage() {
  useDocumentTitle('Sign in');
  const { user } = useSession();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [demoFilled, setDemoFilled] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  // Whoever lands here may find the API asleep. Asking for the catalog now wakes it up
  // while they type, and it's the page they land on after signing in.
  useEffect(() => {
    void queryClient.prefetchQuery(productListQuery({ gender: null, page: 1 }));
  }, [queryClient]);

  // Already signed in when the page opened: nothing to do here.
  if (user && login.isIdle) return <Navigate to="/" replace />;

  function fillDemo() {
    // Only the email: the password travels with the link to this site, never in the code.
    setEmail(DEMO_EMAIL);
    setErrors({});
    setDemoFilled(true);
    login.reset();
    passwordRef.current?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      flushSync(() => setErrors(fieldErrors(result.error)));
      focusFirstError(formRef.current);
      return;
    }
    setErrors({});
    try {
      const signedIn = await login.mutateAsync(result.data);
      showToast(`Welcome, ${signedIn.fullName}.`, 'success');
      navigate(from ? `${from.pathname}${from.search}` : '/', { replace: true });
    } catch {
      // login.error has the reason; it renders below.
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Sign in</h1>
        <p className={styles.lead}>Sign in to add products to the catalog.</p>

        <section className={styles.demo} aria-labelledby="demo-title">
          <h2 id="demo-title" className={styles.demoTitle}>
            Trying the demo?
          </h2>
          <p className={styles.demoText}>
            The demo account can browse and create products. Editing and deleting them is for
            admins.
          </p>
          <Button variant="secondary" onClick={fillDemo}>
            Try the demo
          </Button>
          <p className={styles.demoText} role="status">
            {demoFilled && 'Demo email filled in. Type the password that came with the link.'}
          </p>
        </section>

        <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              login.reset();
            }}
            error={errors.email}
          />
          <TextField
            ref={passwordRef}
            label="Password"
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              login.reset();
            }}
            error={errors.password}
          />
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show password
          </label>

          {login.isError && <Alert>{loginErrorMessage(login.error)}</Alert>}

          <Button type="submit" block loading={login.isPending}>
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className={styles.note}>Sign-ups are closed: this store is a demo.</p>
      </div>
    </div>
  );
}
