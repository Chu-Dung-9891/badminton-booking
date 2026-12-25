// Các ô nhập liệu dùng chung cho form thêm/sửa sân theo docs/design-system.md

type FieldBaseProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
};

function FieldWrapper({
  id,
  label,
  error,
  hint,
  required,
  children,
}: FieldBaseProps & { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs leading-[18px] text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-[18px] text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function getControlClassName(error?: string, isTextarea = false): string {
  return `${isTextarea ? "min-h-[96px] py-2.5" : "h-11"} w-full rounded-[10px] border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/30 ${
    error ? "border-red-500" : "border-slate-300"
  }`;
}

export function CourtTextField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required,
  type = "text",
  inputMode,
}: FieldBaseProps & {
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "number";
  inputMode?: "text" | "numeric";
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldWrapper id={id} label={label} error={error} hint={hint} required={required}>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={getControlClassName(error)}
      />
    </FieldWrapper>
  );
}

export function CourtTextareaField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required,
}: FieldBaseProps & {
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldWrapper id={id} label={label} error={error} hint={hint} required={required}>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={getControlClassName(error, true)}
      />
    </FieldWrapper>
  );
}

export function CourtSelectField({
  id,
  label,
  value,
  onChange,
  options,
  error,
  hint,
  required,
}: FieldBaseProps & {
  value: string;
  onChange: (value: string) => void;
  options: { value: string | number; label: string }[];
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldWrapper id={id} label={label} error={error} hint={hint} required={required}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={getControlClassName(error)}
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}
