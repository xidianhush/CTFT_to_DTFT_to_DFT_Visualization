import { useEffect, useRef } from 'react';
import katex from 'katex';

interface FormulaLabelProps {
  formula: string;
  className?: string;
}

export default function FormulaLabel({ formula, className = '' }: FormulaLabelProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    try {
      katex.render(formula, el, { throwOnError: false });
    } catch {
      el.textContent = formula;
    }
  }, [formula]);

  return (
    <span
      ref={ref}
      className={className}
      style={{ flexShrink: 0 }}
    />
  );
}
