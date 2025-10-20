// src/panels/SiteSettings.js
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import { safeGet, safeSet } from "../utils/storage";

/* -------------------------------
   Helpers
-------------------------------- */

// Convert file → Data URL
const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });

// Downscale Data URL for optimization
const downscaleDataUrl = (dataUrl, maxDim = 1200) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      if (ratio === 1) return resolve(dataUrl);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });

/* -------------------------------
   Main Component
-------------------------------- */
export default function SiteSettings() {
  const defaults = {
    title: "My Exam Portal",
    textColor: "#ffffff",
    bgColor: "#000000",
    logoDataUrl: null,
    bgDataUrl: null,
    bgOpacity: 0.5,
  };

  const [settings, setSettings] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* -------------------------------
     Load Settings from Storage
  -------------------------------- */
  useEffect(() => {
    const saved = safeGet("ep_site", null);
    if (saved && typeof saved === "object") {
      setSettings({ ...defaults, ...saved });
    }
    setLoading(false);
  }, []);

  /* -------------------------------
     Apply Settings (Preview)
  -------------------------------- */
  const hexToRgb = (hex) => {
    if (!hex) return [0, 0, 0];
    const h = hex.replace("#", "");
    const bigint = parseInt(h, 16);
    if (h.length === 6)
      return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
    if (h.length === 3)
      return [
        parseInt(h[0] + h[0], 16),
        parseInt(h[1] + h[1], 16),
        parseInt(h[2] + h[2], 16),
      ];
    return [0, 0, 0];
  };

  const applySettings = (s) => {
    try {
      const appEl = document.querySelector(".superadmin-page");
      const target = appEl || document.body;
      if (!target) return;

      target.style.color = s.textColor || defaults.textColor;

      if (s.bgDataUrl) {
        const [r, g, b] = hexToRgb(s.bgColor || "#000000");
        const alpha = s.bgOpacity ?? 0.5;
        const overlay = `linear-gradient(rgba(${r},${g},${b},${alpha}), rgba(${r},${g},${b},${alpha})), url(${s.bgDataUrl})`;
        target.style.backgroundImage = overlay;
        target.style.backgroundSize = "cover";
        target.style.backgroundRepeat = "no-repeat";
        target.style.backgroundPosition = "center";
      } else {
        target.style.backgroundImage = "none";
        target.style.backgroundColor = s.bgColor || defaults.bgColor;
      }

      // keep body color consistent
      document.body.style.color = s.textColor || defaults.textColor;
    } catch (err) {
      console.error("applySettings error:", err);
    }
  };

  // Apply settings live
  useEffect(() => {
    if (!loading) applySettings(settings);

    // Also store live CSS variables
    try {
      const root = document.documentElement;
      root.style.setProperty(
        "--site-text-color",
        settings.textColor || defaults.textColor
      );
      root.style.setProperty(
        "--site-bg-color",
        settings.bgColor || defaults.bgColor
      );
      root.style.setProperty(
        "--site-bg-opacity",
        String(settings.bgOpacity ?? defaults.bgOpacity)
      );
      if (settings.logoDataUrl)
        root.style.setProperty("--site-logo", `url(${settings.logoDataUrl})`);
      else root.style.removeProperty("--site-logo");
    } catch {
      /* ignore */
    }
  }, [loading, settings]);

  /* -------------------------------
     File Handlers
  -------------------------------- */
  const handleLogo = async (file) => {
    if (!file) return;
    try {
      const url = await fileToDataUrl(file);
      const small = await downscaleDataUrl(url, 600);
      setSettings((s) => ({ ...s, logoDataUrl: small }));
    } catch (err) {
      console.error(err);
      alert("Failed to read logo");
    }
  };

  const handleBG = async (file) => {
    if (!file) return;
    try {
      const url = await fileToDataUrl(file);
      const small = await downscaleDataUrl(url, 1400);
      setSettings((s) => ({ ...s, bgDataUrl: small }));
    } catch (err) {
      console.error(err);
      alert("Failed to read background image");
    }
  };

  /* -------------------------------
     Save + Reset Handlers
  -------------------------------- */
  const save = () => {
    try {
      safeSet("ep_site", settings);

      // update CSS variables
      const root = document.documentElement;
      root.style.setProperty("--site-title", `'${settings.title}'`);
      root.style.setProperty("--site-text-color", settings.textColor);
      root.style.setProperty("--site-bg-color", settings.bgColor);
      root.style.setProperty("--site-bg-opacity", String(settings.bgOpacity));

      if (settings.logoDataUrl)
        root.style.setProperty("--site-logo", `url(${settings.logoDataUrl})`);
      else root.style.removeProperty("--site-logo");

      applySettings(settings);

      // notify other components (e.g. TopBar)
      window.dispatchEvent(new CustomEvent("site-settings-updated"));

      alert("✅ Site settings saved");
    } catch (err) {
      console.error("Failed to save site settings:", err);
      setError("Failed to save settings");
    }
  };

  const reset = () => {
    if (!window.confirm("Reset site settings to defaults?")) return;
    setSettings(defaults);
    safeSet("ep_site", defaults);
    applySettings(defaults);
    alert("Settings reset to defaults");
  };

  /* -------------------------------
     UI Render
  -------------------------------- */
  return (
    <div className="card site-settings-card">
      <h3>Site Settings</h3>

      {loading ? (
        <div>Loading…</div>
      ) : (
        <div className="site-settings-grid">
          {/* Form Section */}
          <div className="site-settings-form">
            <label>Site Title</label>
            <input
              className="input"
              value={settings.title}
              onChange={(e) =>
                setSettings({ ...settings, title: e.target.value })
              }
            />

            <label className="mt8">Text Color</label>
            <input
              type="color"
              value={settings.textColor}
              onChange={(e) =>
                setSettings({ ...settings, textColor: e.target.value })
              }
            />

            <label className="mt8">Background Color</label>
            <input
              type="color"
              value={settings.bgColor}
              onChange={(e) =>
                setSettings({ ...settings, bgColor: e.target.value })
              }
            />

            <div className="mt8">
              <label>Logo (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleLogo(e.target.files && e.target.files[0])
                }
              />
              {settings.logoDataUrl && (
                <div className="mt8">
                  <img
                    className="site-preview-logo"
                    src={settings.logoDataUrl}
                    alt="logo"
                  />
                  <div>
                    <button
                      className="btn small"
                      onClick={() =>
                        setSettings({ ...settings, logoDataUrl: null })
                      }
                    >
                      Remove Logo
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt8">
              <label>Background Image (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleBG(e.target.files && e.target.files[0])
                }
              />
              {settings.bgDataUrl && (
                <div className="mt8">
                  <button
                    className="btn small"
                    onClick={() =>
                      setSettings({ ...settings, bgDataUrl: null })
                    }
                  >
                    Remove Background
                  </button>
                </div>
              )}
            </div>

            <div className="mt8">
              <label>
                Background Opacity: {Math.round(settings.bgOpacity * 100)}%
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.bgOpacity}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    bgOpacity: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="mt12 actions-row">
              <button className="btn" onClick={save}>
                Save
              </button>
              <button className="btn" onClick={reset}>
                Reset
              </button>
            </div>
            {error && <div className="error-text">{error}</div>}
          </div>

          {/* Preview Section */}
          <div className="site-preview">
            {settings.bgDataUrl && (
              <img
                className="site-preview-bg"
                src={settings.bgDataUrl}
                alt="bg"
              />
            )}
            <div className="site-preview-inner">
              {settings.logoDataUrl && (
                <img
                  className="site-preview-logo-large"
                  src={settings.logoDataUrl}
                  alt="logo"
                />
              )}
              <h2 style={{ margin: 0 }}>{settings.title}</h2>
              <p style={{ opacity: 0.85 }}>
                Preview of header/text over background
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
