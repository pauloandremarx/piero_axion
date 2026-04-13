import type { BaseComponentProps } from '@/types/ui';

interface ContainerProps extends BaseComponentProps {}

export default function Container({ children, className = '' }: ContainerProps) {
  return <div className={`container-shell mx-auto max-w-[1680px] ${className}`}>{children}</div>;
}
