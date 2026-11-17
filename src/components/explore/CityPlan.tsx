import React, { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Tag, Target, Building2, Landmark, MapPin } from "lucide-react";

/**
 * Plan de ville (repris du projet UniverWin) : fond gris Esri clair / sombre
 * qui suit le thème, épingles lumineuses par calque, villes et calques activables.
 */
export type PlanLayer = "bons" | "missions" | "commerces" | "institutions";
export interface PlanPlace { id: string; name: string; layer: PlanLayer; lat: number; lng: number; detail: string; distance: string; ext?: boolean }

export const PLAN_LAYERS: { id: PlanLayer; fr: string; ar: string; icon: typeof Tag }[] = [
  { id: "bons", fr: "Bons plans", ar: "عروض", icon: Tag },
  { id: "missions", fr: "Missions", ar: "مهام", icon: Target },
  { id: "commerces", fr: "Commerces", ar: "محلات", icon: Building2 },
  { id: "institutions", fr: "Institutions", ar: "مؤسسات", icon: Landmark },
];

const CITIES = [
  { id: "houma", fr: "Ma houma", ar: "حومتي", center: [36.718, 3.182] as [number, number], zoom: 15 },
  { id: "oran", fr: "Oran", ar: "وهران", center: [35.6971, -0.6308] as [number, number], zoom: 13 },
  { id: "alger", fr: "Alger", ar: "الجزائر", center: [36.7538, 3.0588] as [number, number], zoom: 12 },
] as const;
type CityId = (typeof CITIES)[number]["id"];

const EXTRA_HOUMA: PlanPlace[] = [
  { id: "h1", name: "APC de Bab Ezzouar", layer: "institutions", lat: 36.7225, lng: 3.1785, detail: "Budget participatif ouvert", distance: "550 m", ext: true },
  { id: "h2", name: "Marché de Bab Ezzouar", layer: "missions", lat: 36.7205, lng: 3.1868, detail: "Photos du marché · +600 DA", distance: "500 m", ext: true },
  { id: "h3", name: "USTHB", layer: "institutions", lat: 36.7125, lng: 3.1795, detail: "Forum des stages jeudi 10 h", distance: "750 m", ext: true },
];
const CITY_PLACES: Record<"oran" | "alger", PlanPlace[]> = {
  oran: [
    { id: "o1", name: "Café El Bahia", layer: "bons", lat: 35.6996, lng: -0.6359, detail: "-20 % petit-déjeuner jusqu'à 11 h", distance: "350 m" },
    { id: "o2", name: "Marché de la Bastille", layer: "missions", lat: 35.6942, lng: -0.6411, detail: "Relevé des prix · +450 DA", distance: "900 m" },
    { id: "o3", name: "APC d'Oran", layer: "institutions", lat: 35.6987, lng: -0.6334, detail: "Budget participatif ouvert", distance: "500 m" },
    { id: "o4", name: "Salon El Bahia", layer: "bons", lat: 35.7057, lng: -0.6262, detail: "Coupe & brushing -25 %", distance: "1,2 km" },
    { id: "o5", name: "Boutique Akid Lotfi", layer: "commerces", lat: 35.7133, lng: -0.5902, detail: "Prêt-à-porter · note 4,7", distance: "4 km" },
    { id: "o6", name: "Front de mer", layer: "missions", lat: 35.7037, lng: -0.6455, detail: "Signaler l'éclairage · +300 pts", distance: "1,1 km" },
    { id: "o7", name: "USTO, campus", layer: "institutions", lat: 35.7058, lng: -0.5786, detail: "Forum des stages jeudi 10 h", distance: "5 km" },
    { id: "o8", name: "Fort de Santa Cruz", layer: "commerces", lat: 35.7048, lng: -0.6672, detail: "Visites guidées · 300 DA", distance: "3 km" },
  ],
  alger: [
    { id: "a1", name: "Sandwicherie El Forno", layer: "bons", lat: 36.7213, lng: 3.1847, detail: "Menu XL -30 %", distance: "200 m" },
    { id: "a2", name: "Marché de Bab Ezzouar", layer: "missions", lat: 36.7262, lng: 3.1823, detail: "Photos du marché · +600 DA", distance: "650 m" },
    { id: "a3", name: "Jardin d'Essai", layer: "institutions", lat: 36.7476, lng: 3.0752, detail: "Allée des palmiers rouverte", distance: "9 km" },
    { id: "a4", name: "TechZone DZ", layer: "commerces", lat: 36.7189, lng: 3.1901, detail: "Accessoires smartphone · 4,8", distance: "400 m" },
    { id: "a5", name: "Café des Amis Kouba", layer: "bons", lat: 36.7243, lng: 3.0858, detail: "Msemen + café presse -20 %", distance: "7 km" },
  ],
};

const useIsDark = () => {
  const [d, setD] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const o = new MutationObserver(() => setD(document.documentElement.classList.contains("dark")));
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => o.disconnect();
  }, []);
  return d;
};

export const CityPlan: React.FC<{
  houma: PlanPlace[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isAr: boolean;
}> = ({ houma, selectedId, onSelect, isAr }) => {
  const L_ = (fr: string, ar: string) => (isAr ? ar : fr);
  const dark = useIsDark();
  const [city, setCity] = useState<CityId>("houma");
  const [layers, setLayers] = useState<PlanLayer[]>(["bons", "missions", "commerces", "institutions"]);
  const [extSel, setExtSel] = useState<string | null>(null);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const tiles = useRef<L.TileLayer | null>(null);
  const group = useRef<L.LayerGroup | null>(null);

  const c = CITIES.find((x) => x.id === city)!;
  const all = useMemo(() => (city === "houma" ? [...houma, ...EXTRA_HOUMA] : CITY_PLACES[city]), [city, houma]);
  const places = all.filter((p) => layers.includes(p.layer));
  const sel = city === "houma" && !extSel ? places.find((p) => p.id === selectedId) : places.find((p) => p.id === extSel);

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { zoomControl: false }).setView(c.center, c.zoom);
    L.control.zoom({ position: "bottomright" }).addTo(map.current);
    group.current = L.layerGroup().addTo(map.current);
    return () => { map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    tiles.current?.remove();
    const layer = dark ? "World_Dark_Gray_Base" : "World_Light_Gray_Base";
    tiles.current = L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${layer}/MapServer/tile/{z}/{y}/{x}`, {
      attribution: 'Fond &copy; <a href="https://www.esri.com/">Esri</a>, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 16,
    }).addTo(m);
  }, [dark]);

  useEffect(() => { map.current?.flyTo(c.center, c.zoom, { duration: 1.1 }); setExtSel(null); }, [city]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    g.clearLayers();
    for (const p of places) {
      const on = sel?.id === p.id;
      const icon = L.divIcon({
        className: "",
        html: `<span class="ck-pin ck-pin-${p.layer}${on ? " is-on" : ""}"><span></span></span>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([p.lat, p.lng], { icon, title: p.name, keyboard: true })
        .on("click", () => {
          if (p.ext || city !== "houma") setExtSel(p.id);
          else { setExtSel(null); onSelect(p.id); }
        })
        .addTo(g);
    }
  }, [places, sel?.id, city, onSelect]);

  useEffect(() => { if (sel && map.current) map.current.panTo([sel.lat, sel.lng], { animate: true }); }, [sel?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (l: PlanLayer) => setLayers((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]));

  return (
    <div className="space-y-2.5">
      <div className="ck-chips" role="tablist" aria-label={L_("Ville", "المدينة")}>
        {CITIES.map((x) => (
          <button key={x.id} role="tab" aria-selected={city === x.id} aria-pressed={city === x.id} onClick={() => setCity(x.id)} className="ck-chip">{L_(x.fr, x.ar)}</button>
        ))}
      </div>
      <div className="cp-layers" role="group" aria-label={L_("Calques", "الطبقات")}>
        {PLAN_LAYERS.map((l) => {
          const Icon = l.icon;
          const on = layers.includes(l.id);
          return (
            <button key={l.id} aria-pressed={on} onClick={() => toggle(l.id)} className={"cp-layer ck-pin-" + l.id}>
              <span className="cp-dot"><Icon size={11} /></span>{L_(l.fr, l.ar)}
            </button>
          );
        })}
      </div>
      <div ref={el} className="cp-map" />
      {places.length === 0 ? (
        <p className="text-xs text-gasra-text-muted text-center">{L_("Active au moins un calque.", "فعّل طبقة واحدة على الأقل.")}</p>
      ) : sel && (sel.ext || city !== "houma") ? (
        <div className={"cp-card ck-pin-" + sel.layer}>
          <span className="cp-dot is-big">{React.createElement(PLAN_LAYERS.find((l) => l.id === sel.layer)!.icon, { size: 15 })}</span>
          <span className="min-w-0 flex-1"><b>{sel.name}</b><small>{sel.detail}</small></span>
          <span className="cp-dist"><MapPin size={11} /> {sel.distance}</span>
        </div>
      ) : null}
    </div>
  );
};
