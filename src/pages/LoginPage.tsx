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
import { focusFirstError } from '../lib/form';
import { useDocumentTitle } from '../lib/use-document-title';
import { productListQuery } from '../products/queries';

export const DEMO_EMAIL = 'demo@google.com';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email.')
    .pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.'),
});

type LoginErrors = { email?: string; password?: string };

function loginErrorMessage(error: unknown) {
  // La API contesta 400 si la clave no cumple su formato y 401 si es incorrecta.
  // Para quien la escribe es lo mismo.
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
  const [errors, setErrors] = useState<LoginErrors>({});
  const [demoFilled, setDemoFilled] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  // Si la API está dormida, pedir el catálogo ahora la despierta mientras la persona
  // escribe. Además es la página a la que llega después de entrar.
  useEffect(() => {
    void queryClient.prefetchQuery(productListQuery({ gender: null, page: 1 }));
  }, [queryClient]);

  // Ya tenía la sesión abierta cuando entró acá
  if (user && login.isIdle) return <Navigate to="/" replace />;

  function fillDemo() {
    // Solo el email: la clave viaja con el link a la demo, nunca en el código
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
      const { fieldErrors } = z.flattenError(result.error);
      // Primero se muestran los errores y después se mueve el foco, así se leen
      flushSync(() =>
        setErrors({ email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] }),
      );
      focusFirstError(formRef.current);
      return;
    }
    setErrors({});
    try {
      const signedIn = await login.mutateAsync(result.data);
      showToast(`Welcome, ${signedIn.fullName}.`, 'success');
      navigate(from ? `${from.pathname}${from.search}` : '/', { replace: true });
    } catch {
      // El motivo queda en login.error y se muestra abajo
    }
  }

  return (
    <div className="login">
      <div className="login__card">
        <h1 className="login__title">Sign in</h1>
        <p className="login__lead">Sign in to add products to the catalog.</p>

        <section className="login__demo" aria-labelledby="demo-title">
          <h2 id="demo-title" className="login__demo-title">
            Trying the demo?
          </h2>
          <p className="login__demo-text">
            The demo account can browse and create products. Editing and deleting them is for
            admins.
          </p>
          <Button variant="secondary" onClick={fillDemo}>
            Try the demo
          </Button>
          <p className="login__demo-text" role="status">
            {demoFilled && 'Demo email filled in. Type the password that came with the link.'}
          </p>
        </section>

        <form ref={formRef} className="login__form" onSubmit={handleSubmit} noValidate>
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
          <label className="login__checkbox">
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

        <p className="login__note">Sign-ups are closed: this store is a demo.</p>
      </div>
    </div>
  );
}
