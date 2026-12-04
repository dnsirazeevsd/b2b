import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
  rules = true,
}: {
  children: ReactNode;
  className?: string;
  rules?: boolean;
}) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-20 ${className}`}
    >
      {rules && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 col-rules hidden lg:block"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
