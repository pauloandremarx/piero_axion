import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface FloatingInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'placeholder'> {
  label: string;
  inputClassName?: string;
  wrapperClassName?: string;
  labelClassName?: string;
}

const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(function FloatingInput(
  { label, id, className, inputClassName, wrapperClassName, labelClassName, value, defaultValue, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasContent = String(value ?? defaultValue ?? '').trim() !== '';

  return (
    <div className={cn('input-effect relative mt-7', wrapperClassName)}>
      <input
        ref={ref}
        id={inputId}
        value={value}
        defaultValue={defaultValue}
        placeholder=""
        className={cn(
          'effect-22',
          hasContent && 'has-content',
          'autofill:bg-transparent',
          inputClassName,
          className,
        )}
        {...props}
      />
      <label htmlFor={inputId} className={cn('effect-22-label', labelClassName)}>
        {label}
      </label>
      <span className="focus-bg" />
    </div>
  );
});

export default FloatingInput;
