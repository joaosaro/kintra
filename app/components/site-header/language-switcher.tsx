import { Link } from "react-router";

import { localeLabels } from "~/lib/i18n";
import { useLocale } from "~/lib/i18n-react";

type LanguageSwitcherProps = {
  className: string;
  label?: string;
  getLocaleSwitchPath: (nextLocale: "en" | "pt") => string;
  onNavigate?: () => void;
};

export function LanguageSwitcher({
  className,
  getLocaleSwitchPath,
  label,
  onNavigate,
}: LanguageSwitcherProps) {
  const locale = useLocale();

  return (
    <div className={className} aria-label={label}>
      {label ? <span>{label}</span> : null}
      {(["pt", "en"] as const).map((supportedLocale) => (
        <Link
          aria-current={locale === supportedLocale ? "true" : undefined}
          key={supportedLocale}
          to={getLocaleSwitchPath(supportedLocale)}
          onClick={onNavigate}
        >
          {localeLabels[supportedLocale]}
        </Link>
      ))}
    </div>
  );
}
