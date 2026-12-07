// Reusable labeled input with an error message. Used by Sign In/Up, Checkout and Contact.
interface FormFieldProps {
  id: string;
  label: string;
  type?: "text" | "email" | "password" | "tel";
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  multiline?: boolean; // true = a <textarea> for longer text (notes, messages)
  rows?: number;
}

export default function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
  multiline = false,
  rows = 4,
}: FormFieldProps) {
  const errorId = `${id}-error`;

  // Props both <input> and <textarea> share
  const sharedProps = {
    id,
    value,
    autoComplete,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: `px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-2 outline-none transition-colors focus:border-primary-container ${
      error ? "border-error" : "border-transparent"
    }`,
  };

  return (
    <div className="flex flex-col gap-space-xs">
      <label htmlFor={id} className="font-label-md text-label-md text-on-surface-variant uppercase">
        {label}
      </label>
      {multiline ? (
        <textarea {...sharedProps} rows={rows} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...sharedProps} type={type} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && (
        <p id={errorId} className="font-body-sm text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}