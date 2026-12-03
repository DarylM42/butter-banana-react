import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FormField from "./FormField";

type Fields = { name: string; email: string; password: string; confirmPassword: string };
type Errors = Partial<Record<keyof Fields, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fields: Fields): Errors {
  const errors: Errors = {};
  if (!fields.name.trim()) errors.name = "Please enter your name.";
  if (!EMAIL_PATTERN.test(fields.email.trim())) errors.email = "Please enter a valid email address.";
  if (fields.password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (fields.confirmPassword !== fields.password) errors.confirmPassword = "Passwords don't match.";
  return errors;
}

export default function SignUp() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/home";

  // One state object for the whole form
  const [fields, setFields] = useState<Fields>({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  // Returns an onChange handler for one field, e.g. updateField("email")
  function updateField(name: keyof Fields) {
    return (value: string) => setFields((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);

    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);
    try {
      await signUp(fields.name, fields.email, fields.password);
      navigate(from, { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-surface-container-lowest rounded-2xl p-8 shadow-md">
      <h1 className="font-headline-lg text-headline-lg text-primary mb-2">Create your account</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mb-space-lg">
        Save favourites, check out faster and track your orders.
      </p>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md">
        <FormField id="name" label="Name" autoComplete="name"
          value={fields.name} onChange={updateField("name")} error={errors.name} />
        <FormField id="email" label="Email" type="email" autoComplete="email"
          value={fields.email} onChange={updateField("email")} error={errors.email} />
        <FormField id="password" label="Password" type="password" autoComplete="new-password"
          placeholder="At least 8 characters"
          value={fields.password} onChange={updateField("password")} error={errors.password} />
        <FormField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password"
          value={fields.confirmPassword} onChange={updateField("confirmPassword")} error={errors.confirmPassword} />

        {submitError && (
          <p role="alert" className="font-body-sm text-body-sm text-on-error-container bg-error-container rounded-xl px-4 py-3">
            {submitError}
          </p>
        )}

        <button type="submit" disabled={isSubmitting}
          className="mt-space-sm px-6 py-3.5 rounded-xl bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          {isSubmitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-lg text-center">
        Already have an account?{" "}
        <Link to="/signin" state={location.state} className="text-secondary font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}