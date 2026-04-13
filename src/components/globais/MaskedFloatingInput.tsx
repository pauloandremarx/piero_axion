import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { InputMask } from '@react-input/mask';
import FloatingInput from './FloatingInput';

interface MaskedFloatingInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'placeholder' | 'value' | 'onChange' | 'type'
  > {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  mask: string;
  replacement?: Record<string, RegExp>;
  type?: 'text' | 'tel' | 'search' | 'url' | 'email';
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  readOnly?: boolean;
  wrapperClassName?: string;
  inputClassName?: string;
}

const defaultReplacement = { _: /\d/ };

const MaskedFloatingInput = forwardRef<HTMLInputElement, MaskedFloatingInputProps>(
  function MaskedFloatingInput(
    {
      label,
      value,
      onChange,
      mask,
      replacement = defaultReplacement,
      type = 'text',
      ...props
    },
    ref,
  ) {
    return (
      <InputMask
        ref={ref}
        component={FloatingInput}
        mask={mask}
        replacement={replacement}
        label={label}
        value={value}
        onChange={onChange}
        type={type}
        {...props}
      />
    );
  },
);

export default MaskedFloatingInput;
