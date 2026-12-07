import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function TextField({ label, id, className = "", ...props }: TextFieldProps) {
  const fieldId = id ?? props.name ?? "search-field";
  return (
    <label className="block w-full" htmlFor={fieldId}>
      <span className="mb-1 block text-center text-sm font-medium text-lions-silver sm:text-left">{label}</span>
      <input
        id={fieldId}
        className={`min-h-11 w-full rounded-lg border border-lions-silver bg-lions-panel px-3 py-2 text-base text-lions-white placeholder:text-lions-silver ${className}`}
        {...props}
      />
    </label>
  );
}
