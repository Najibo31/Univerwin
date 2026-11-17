import React from "react";
import {
  Settings,
  Moon,
  Sun,
  Globe,
  MapPin,
  CreditCard,
  Shield,
  Smartphone,
  Info,
  Check,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ALGERIAN_WILAYAS } from "../../data/wilayas";
import { PWAInstallButton } from "../common/PWAInstallButton";

/** Les palettes du style « Patrimoine » (maquette UniverWin). « uw » : Velours et fil d'or
 *  en mode sombre, Casbah d'Alger en mode clair (comme les deux maquettes fournies). */
const HERITAGE_PALETTES = [
  { id: "uw", letter: "★", fr: "UniverWin (auto)", ar: "يونيفروين تلقائي", font: "Velours la nuit · Casbah le jour", v: ["#2A2F5A", "#1559A0", "#0D3A6C"], orn: "#E2C27A" },
  { id: "f", letter: "F", fr: "UniverWin", ar: "يونيفروين", font: "Alexandria", v: ["#4A2496", "#2A1460", "#140A30"], orn: "#C79BFF" },
  { id: "a", letter: "A", fr: "Velours et fil d'or", ar: "المخمل والخيط الذهبي", font: "El Messiri", v: ["#2A2F5A", "#1B1F3B", "#13162C"], orn: "#E2C27A" },
  { id: "b", letter: "B", fr: "Argent et émaux", ar: "الفضة والمينا", font: "Reem Kufi", v: ["#17775D", "#0F5A46", "#08392C"], orn: "#F2C14E" },
  { id: "c", letter: "C", fr: "Zellige de Tlemcen", ar: "زليج تلمسان", font: "Amiri", v: ["#2A56B5", "#1D3F8F", "#122A63"], orn: "#E8B85A" },
  { id: "d", letter: "D", fr: "Ocre du Tassili", ar: "مغرة الطاسيلي", font: "Alexandria", v: ["#9A4422", "#7A3218", "#4E1E0E"], orn: "#E8C38A" },
  { id: "e", letter: "E", fr: "Casbah d'Alger", ar: "قصبة الجزائر", font: "Aref Ruqaa", v: ["#2373C4", "#1559A0", "#0D3A6C"], orn: "#F4F8FB" },
] as const;

export const ScreenSettings: React.FC = () => {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    heritagePalette,
    setHeritagePalette,
    user,
    currentWilaya,
    setCurrentWilaya,
  } = useApp();
  const isAr = language === "ar";

  return (
    <div className="flex-1 flex flex-col bg-gasra-bg min-h-full pb-20 p-4 text-gasra-text">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-gasra-surface-border">
        <div>
          <h2 className="text-base font-bold text-gasra-text flex items-center gap-2">
            <Settings size={18} />
            <span>{isAr ? "إعدادات التطبيق" : "Paramètres"}</span>
          </h2>
          <p className="text-[11px] text-gasra-text-muted">
            {isAr ? "المظهر، اللغة، الولاية والمحفظة" : "Thème, langue, wilaya et compte"}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* APPEARANCE SECTION */}
        <div className="p-4 rounded-3xl bg-gasra-surface border border-gasra-surface-border shadow-xs space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-wider text-gasra-text-secondary flex items-center gap-1.5">
            {theme === "dark" ? <Moon size={14} /> : <Sun size={14} />}
            <span>{isAr ? "المظهر والسمة" : "Apparence & Thème"}</span>
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => setTheme("light")}
              className={`p-3 rounded-2xl border text-center font-bold flex flex-col items-center gap-1.5 transition-all ${
                theme === "light"
                  ? "btn-gasra-primary shadow-xs ring-2 ring-[#1F5E8C]/30"
                  : "bg-gasra-surface-subtle border-gasra-surface-border text-gasra-text"
              }`}
            >
              <Sun size={20} className={theme === "light" ? "text-amber-500" : ""} />
              <span>{isAr ? "الوضع المضيء" : "Mode Clair"}</span>
            </button>

            <button
              onClick={() => setTheme("dark")}
              className={`p-3 rounded-2xl border text-center font-bold flex flex-col items-center gap-1.5 transition-all ${
                theme === "dark"
                  ? "btn-gasra-primary shadow-xs ring-2 ring-[#F5EDE0]/30"
                  : "bg-gasra-surface-subtle border-gasra-surface-border text-gasra-text"
              }`}
            >
              <Moon size={20} className={theme === "dark" ? "text-[#F5EDE0]" : ""} />
              <span>{isAr ? "الوضع الليلي (قصرة)" : "Mode Sombre"}</span>
            </button>
          </div>
        </div>

        {/* PALETTES DU STYLE PATRIMOINE (UniverWin) */}
        <div className="p-4 rounded-3xl bg-gasra-surface border border-gasra-surface-border shadow-xs space-y-3">
          {(
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold text-gasra-text-secondary px-1">
                {isAr ? "لوحة الألوان" : "Palette du style Patrimoine"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
                {HERITAGE_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setHeritagePalette(p.id)}
                    aria-pressed={heritagePalette === p.id}
                    className={`pal-choice p-2 rounded-2xl border text-start transition-all ${
                      heritagePalette === p.id ? "is-selected" : "border-gasra-surface-border"
                    }`}
                  >
                    <span
                      className="pal-swatch block h-12 rounded-xl mb-2"
                      style={{
                        background: `radial-gradient(120% 140% at 85% 0%, ${p.v[0]} 0%, ${p.v[1]} 45%, ${p.v[2]} 100%)`,
                        ["--sw-orn" as any]: p.orn,
                      }}
                      aria-hidden="true"
                    />
                    <span className="block font-bold text-gasra-text px-1">{p.letter}. {isAr ? p.ar : p.fr}</span>
                    <span className="block text-[10px] text-gasra-text-muted px-1 pb-1">{p.font}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* LANGUAGE SECTION */}
        <div className="p-4 rounded-3xl bg-gasra-surface border border-gasra-surface-border shadow-xs space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-wider text-gasra-text-secondary flex items-center gap-1.5">
            <Globe size={14} />
            <span>{isAr ? "اللغة والاتجاه" : "Langue & Direction"}</span>
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => setLanguage("fr")}
              className={`p-3 rounded-2xl border text-center font-bold transition-all ${
                language === "fr"
                  ? "btn-gasra-primary shadow-xs"
                  : "bg-gasra-surface-subtle border-gasra-surface-border text-gasra-text"
              }`}
            >
              <div>Français (LTR)</div>
              <div className="text-[10px] font-normal opacity-75">Direction de gauche à droite</div>
            </button>

            <button
              onClick={() => setLanguage("ar")}
              className={`p-3 rounded-2xl border text-center font-bold transition-all ${
                language === "ar"
                  ? "btn-gasra-primary shadow-xs"
                  : "bg-gasra-surface-subtle border-gasra-surface-border text-gasra-text"
              }`}
            >
              <div>العربية (RTL)</div>
              <div className="text-[10px] font-normal opacity-75">اتجاه من اليمين إلى اليسار</div>
            </button>
          </div>
        </div>

        {/* WILAYA CHANGER */}
        <div className="p-4 rounded-3xl bg-gasra-surface border border-gasra-surface-border shadow-xs space-y-3">
          <h3 className="font-bold text-xs uppercase tracking-wider text-gasra-text-secondary flex items-center gap-1.5">
            <MapPin size={14} className="text-[#C4552D]" />
            <span>{isAr ? "الولاية النشطة حاليا" : "Wilaya de navigation"}</span>
          </h3>

          <select
            value={currentWilaya.split(" ")[0]}
            onChange={(e) => {
              const selected = ALGERIAN_WILAYAS.find((w) => w.code === e.target.value);
              if (selected) {
                setCurrentWilaya(`${selected.code} - ${selected.nameFr}`);
              }
            }}
            className="w-full p-3 rounded-2xl border border-gasra-surface-border bg-gasra-surface-subtle text-xs font-semibold text-gasra-text outline-none"
          >
            {ALGERIAN_WILAYAS.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} - {w.nameFr} ({w.nameAr})
              </option>
            ))}
          </select>
        </div>

        {/* PAYMENT LINK */}
        <div className="p-4 rounded-3xl bg-gasra-surface border border-gasra-surface-border shadow-xs space-y-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-gasra-text-secondary flex items-center gap-1.5">
            <CreditCard size={14} className="text-[#1F5E8C]" />
            <span>{isAr ? "البطاقة الذهبية وبريدي موب" : "Passerelle Edahabia"}</span>
          </h3>

          <div className="p-3 rounded-2xl bg-blue-50 dark:bg-[#1C2733] border border-blue-200 dark:border-[#2C4F6B] flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-gasra-text">{user.isNew ? "Aucune carte liée" : "Edahabia n° 6280 **** 4819"}</div>
              <div className="text-[10px] text-gasra-text-muted">{user.isNew ? "Lie ta carte Edahabia pour retirer tes gains" : `Liée à ${user.name} (CCP ${user.originWilayaName})`}</div>
            </div>
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
              Active
            </span>
          </div>
        </div>

        {/* PWA Section */}
        <div className="p-4 rounded-3xl bg-gasra-surface border border-gasra-surface-border shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone size={18} className="text-gasra-text" />
            <div>
              <div className="font-bold text-xs text-gasra-text">
                {isAr ? "تطبيق الهاتف (PWA)" : "Application Mobile (PWA)"}
              </div>
              <div className="text-[10px] text-gasra-text-muted">
                {isAr ? "تثبيت للشاشة الكاملة" : "Ajouter à l'écran d'accueil"}
              </div>
            </div>
          </div>
          <PWAInstallButton compact />
        </div>

        {/* App Version Info */}
        <div className="text-center text-[11px] text-gasra-text-muted py-2">
          Gasra V1.0 · « من حومتك، لبلادك » · Défi Design
        </div>
      </div>
    </div>
  );
};
