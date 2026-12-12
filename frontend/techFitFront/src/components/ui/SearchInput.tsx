import { FaSearch } from "react-icons/fa";

interface SearchInputProps {
  value: string;
  onChange: (valor: string) => void;
  placeholder?: string;
  /** nome acessível do campo */
  label: string;
  className?: string;
}

/** Campo de busca com ícone de lupa */
export default function SearchInput({ value, onChange, placeholder, label, className = "" }: SearchInputProps) {
  return (
    <label className={`ui-search ${className}`.trim()}>
      <FaSearch className="ui-search__icon" />
      <input type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} />
    </label>
  );
}
