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
      {(["pt", "en"] as const).map((supportedLocale) => (
        <Link
          aria-current={locale === supportedLocale ? "true" : undefined}
          aria-label={localeLabels[supportedLocale]}
          hrefLang={supportedLocale}
          lang={supportedLocale}
          key={supportedLocale}
          to={getLocaleSwitchPath(supportedLocale)}
          rel="nofollow"
          onClick={onNavigate}
        >
          {supportedLocale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
