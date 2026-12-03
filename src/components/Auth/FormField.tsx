// Reusable labelled input with an error message. We'll reuse it for the Contact form.
interface FormFieldProps {
  id: string;
  label: string;
  type?: "text" | "email" | "password" | "tel";
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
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
}: FormFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-space-xs">
      <label htmlFor={id} className="font-label-md text-label-md text-on-surface-variant uppercase">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md border-2 outline-none transition-colors focus:border-primary-container ${
          error ? "border-error" : "border-transparent"
        }`}
      />
      {error && (
        <p id={errorId} className="font-body-sm text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}