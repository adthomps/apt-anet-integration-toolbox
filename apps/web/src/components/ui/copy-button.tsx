import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CopyButtonProps {
  text: string;
  label?: string;
  successLabel?: string;
  className?: string;
  onCopy?: () => void;
}

const CopyButton: React.FC<CopyButtonProps> = ({ text, label = 'Copy', successLabel = 'Copied', className, onCopy }) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handle = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (onCopy) onCopy();
      if (toast) toast({ title: `${label}ed to clipboard` });
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      if (toast) toast({ title: 'Copy failed' });
    }
  };

  return (
    <Button size="sm" variant="outline" onClick={handle} className={className || 'gap-1'}>
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {copied ? successLabel : label}
    </Button>
  );
};

export default CopyButton;
