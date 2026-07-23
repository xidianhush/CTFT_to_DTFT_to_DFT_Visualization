import { useRef, useEffect } from 'react';
import katex from 'katex';

interface FormulaLabelProps {
  formula: string;
  className?: string;
}

export default function FormulaLabel({ formula, className = '' }: FormulaLabelProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ref.current) {
      katex.render(formula, ref.current, {
        throwOnError: false,
        output: 'html',
      });
    }
  }, [formula]);

  return <span ref={ref} className={className} />;
}
