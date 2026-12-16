import type { ReactNode } from "react";

interface AdminPageHeaderProps {
  title: string;
  titleTestId?: string;
  description?: ReactNode;
  descriptionTestId?: string;
  children?: ReactNode;
  backButton?: ReactNode;
  inlineMobileAction?: boolean;
}

export function AdminPageHeader({
  title,
  titleTestId,
  description,
  descriptionTestId,
  children,
  backButton,
  inlineMobileAction = false,
}: AdminPageHeaderProps) {
  return (
    <div className="admin-hero relative isolate flex shrink-0 flex-wrap items-start justify-between gap-3 overflow-hidden rounded-[20px] border border-[#c7e7f0] px-4 py-6 sm:p-9">
      <svg
        aria-hidden="true"
        className="admin-wave pointer-events-none absolute inset-y-0 -right-[23%] -z-10 h-full w-[85%] opacity-80 sm:right-0 sm:w-[65%] sm:opacity-100"
        viewBox="0 0 720 180"
        preserveAspectRatio="none"
        fill="none"
      >
        {Array.from({ length: 46 }, (_, i) => (
          <path
            key={i}
            stroke={`hsl(${188 + (i % 14)} 87% 41% / .48)`}
            d={`M0 ${162 + i} C160 ${170 - i * 5} 230 ${-110 + i * 7} 380 ${90 + i * 2} S570 ${-60 - i * 2} 760 ${45 + i * 4}`}
          />
        ))}
      </svg>
      <div
        className={`flex min-w-0 items-center gap-3 sm:flex-[1_1_22rem] ${inlineMobileAction ? "flex-1" : "flex-auto"}`}
      >
        {backButton}
        <div className="min-w-0">
          <h1
            className="font-heading text-[33px] font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-[42px]"
            data-testid={titleTestId}
          >
            {title}
          </h1>
          {description && (
            <p
              className="mt-2 max-w-lg text-[13px] leading-relaxed text-[#405e6c] sm:text-sm"
              data-testid={descriptionTestId}
            >
              {description}
            </p>
          )}
        </div>
      </div>
      {children && <div className="flex max-w-full flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
