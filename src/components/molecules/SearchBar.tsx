import { TextField } from "@/components/atoms/TextField";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
}

export function SearchBar({ value, onChange, label, placeholder }: SearchBarProps) {
  return (
    <TextField
      label={label}
      name="catalog-search"
      value={value}
      placeholder={placeholder}
      autoComplete="off"
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
