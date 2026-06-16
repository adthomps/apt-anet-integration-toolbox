import React from "react";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  onCopy?: () => void;
}

export const CopyButton: React.FC<CopyButtonProps> = ({ value, label = "Copy", className = "", onCopy }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    if (onCopy) onCopy();
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium transition hover:bg-gray-100 active:bg-gray-200 ${className}`}
      onClick={handleCopy}
      aria-label={label}
    >
      {copied ? "Copied" : label}
    </button>
  );
};
