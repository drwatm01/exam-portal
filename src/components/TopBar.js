/* eslint-disable react/prop-types */
import React, { useEffect, useState } from "react";
import { safeGet } from "../utils/storage";

function normalizeSite(raw) {
  const defaults = { title: 'Exam Portal', textColor: '#ffffff', bgColor: '#222', bgOpacity: 0.5, logoDataUrl: null, bgDataUrl: null };
  if (!raw || typeof raw !== 'object') return defaults;
  const title = raw.title || raw.name || raw.siteTitle || defaults.title;
  const textColor = raw.textColor || raw.textColour || raw.color || defaults.textColor;
  const bgColor = raw.bgColor || raw.backgroundColor || raw.primaryColor || raw.primary || defaults.bgColor;
  const bgOpacity = raw.bgOpacity ?? raw.backgroundOpacity ?? raw.opacity ?? defaults.bgOpacity;
  const logoDataUrl = raw.logoDataUrl || raw.logo || null;
  const bgDataUrl = raw.bgDataUrl || raw.background || null;
  return { ...defaults, title, textColor, bgColor, bgOpacity, logoDataUrl, bgDataUrl };
}

export default function TopBar({ user, onLogout, site: initialSite }) {
  const initialRaw = safeGet('ep_site', null) || initialSite || {};
  const [site, setSite] = useState(() => normalizeSite(initialRaw));

  useEffect(() => {
    const handler = () => {
      const s = normalizeSite(safeGet('ep_site', null) || initialSite || {});
      setSite(s);
    };
    window.addEventListener('site-settings-updated', handler);
    return () => window.removeEventListener('site-settings-updated', handler);
  }, [initialSite]);

  return (
    <div className="topbar" style={{ color: site.textColor || undefined }}>
      <div className="logo">
        {site.logoDataUrl && <img src={site.logoDataUrl} alt="logo" />}
        <span className="site-title">{site.title || 'Exam Portal'}</span>
      </div>
      {user && (
        <div className="user-info">
          <span>Welcome, {user.role.toUpperCase()}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      )}
    </div>
  );
}
