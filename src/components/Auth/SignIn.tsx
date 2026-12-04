import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FormField from "./FormField";

type Errors = { email?: string; password?: string };

function validate(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!email.trim()) errors.email = "Please enter your email.";
  if (!password) errors.password = "Please enter your password.";
  return errors;
}

export default function SignIn() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Where ProtectedRoute said they were heading (or Home by default)
  const from = (location.state as { from?: string } | null)?.from ?? "/home";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Already signed in? No need to see this page.
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the browser's full-page form submit
    setSubmitError(null);

    const found = validate(email, password);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-surface-container-lowest rounded-2xl p-8 shadow-md">
      <h1 className="font-headline-lg text-headline-lg text-primary mb-2">Welcome back</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mb-space-lg">
        Sign in to access your cart, favourites and order history.
      </p>

      {/* noValidate: use our own error messages instead of the browser's pop-ups */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md">
        <FormField id="email" label="Email" type="email" autoComplete="email"
          value={email} onChange={setEmail} error={errors.email} />
        <FormField id="password" label="Password" type="password" autoComplete="current-password"
          value={password} onChange={setPassword} error={errors.password} />

        {submitError && (
          <p role="alert" className="font-body-sm text-body-sm text-on-error-container bg-error-container rounded-xl px-4 py-3">
            {submitError}
          </p>
        )}

        <button type="submit" disabled={isSubmitting}
          className="mt-space-sm px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-lg text-center">
        New here?{" "}
        <Link to="/signup" state={location.state} className="text-secondary font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}