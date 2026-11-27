import { useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

const DISMISS_KEY = "mpkbk_cookie_consent_dismissed";

// Has this visitor already accepted cookies? Checked once, up front, so
// there's no flash of the banner on repeat visits.
function readDismissed() {
  try {
    return Boolean(localStorage.getItem(DISMISS_KEY));
  } catch {
    return false;
  }
}

export default function CookieConsent() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(() => !readDismissed());

  const dismiss = (choice) => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, choice);
    } catch {
      // ignore — storage may be unavailable, closing still works
    }
  };

  if (!visible) return null;

  return (
    <div className="cookie-popup" role="dialog" aria-modal="true">
      <div className="cookie-popup__card">
        <p>{t.cookieConsent.message}</p>
        <div className="cookie-popup__actions">
          <button
            type="button"
            className="btn btn--ghost btn--small cookie-popup__decline"
            onClick={() => dismiss("declined")}
          >
            {t.cookieConsent.decline}
          </button>
          <button
            type="button"
            className="btn btn--primary btn--small cookie-popup__accept"
            onClick={() => dismiss("accepted")}
          >
            {t.cookieConsent.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
