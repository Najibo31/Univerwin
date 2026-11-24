import React, { useEffect, useMemo, useRef, useState } from "react";
import { Layers, SlidersHorizontal, Inbox, Plus, Search, ChevronUp, ChevronDown, Minus, LocateFixed, Crosshair, X } from "lucide-react";
import geo from "../../data/oranGeo.json";
import { SECTORS, ZONES, zonesOf, scopeZones, scopeLabel, mandatsFor, type Mandat, type Scope } from "../../data/mandats";
import { useEspace, setEspace, uid, type PlaceStatus, type AddedPlace } from "../../lib/espaceStore";
import { useApp } from "../../context/AppContext";
import { CkModal } from "../common/CkModal";
import { CkSheet } from "../common/CkSheet";
import { useCkToast } from "../common/CkToast";
import { useT, hm, Seg, Field, Empty, Badge, dateFr } from "./ui";

/**
 * Carte du territoire (reprise de l'espace mandat) : fond OpenFreeMap (tuiles vectorielles
 * OpenMapTiles, données OpenStreetMap) affiché avec MapLibre GL, chargé à la demande.
 * La carte est bornée à la wilaya d'Oran ; elle s'ouvre sur le périmètre attribué.
 */
const MAPLIBRE = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl";
const RTL_PLUGIN = "https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js";
const STYLE_PLAN = "https://tiles.openfreemap.org/styles/dark";
const STYLE_SAT: any = {
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: { sat: { type: "raster", tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"], tileSize: 256, attribution: "Imagerie © Esri" } },
  layers: [{ id: "sat", type: "raster", source: "sat" }],
};
const WILAYA_BOUNDS: [number, number, number, number] = [-1.07, 35.38, -0.08, 35.9];

let libPromise: Promise<any> | null = null;
function loadMapLibre(): Promise<any> {
  const w = window as any;
  if (w.maplibregl) return Promise.resolve(w.maplibregl);
  if (libPromise) return libPromise;
  libPromise = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = MAPLIBRE + ".css";
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = MAPLIBRE + ".js"; s.async = true;
    s.onload = () => {
      const lib = w.maplibregl;
      try { if (lib.getRTLTextPluginStatus?.() === "unavailable") lib.setRTLTextPlugin(RTL_PLUGIN, true); } catch {}
      resolve(lib);
    };
    s.onerror = () => { libPromise = null; reject(new Error("maplibre")); };
    document.head.appendChild(s);
  });
  return libPromise;
}

export const STATUS: Record<PlaceStatus, { fr: string; ar: string; color: string }> = {
  a_prospecter: { fr: "À prospecter", ar: "للزيارة", color: "#94A3B8" },
  en_cours: { fr: "En cours", ar: "قيد المتابعة", color: "#F59E0B" },
  refus: { fr: "Refus", ar: "رفض", color: "#EF4444" },
  a_rejoint: { fr: "A rejoint", ar: "انضم", color: "#22C55E" },
};
export const CATS: Record<string, { fr: string; ar: string; types: [string, string][] }> = {
  commerce: { fr: "Commerces et services", ar: "تجارة وخدمات", types: [["Restaurant", "مطعم"], ["Café et pâtisserie", "مقهى وحلويات"], ["Alimentation", "مواد غذائية"], ["Habillement", "ملابس"], ["Beauté", "تجميل"], ["Téléphonie et électronique", "هواتف وإلكترونيات"], ["Maison", "المنزل"], ["Automobile", "سيارات"], ["Banque et assurance", "بنك وتأمين"], ["Services", "خدمات"], ["Commerce autre", "تجارة أخرى"]] },
  relais: { fr: "Relais et colis", ar: "نقاط الطرود", types: [["Consigne à colis", "خزانة طرود"], ["Livraison", "توصيل"], ["Bureau de poste", "مكتب بريد"]] },
  gd: { fr: "Grande distribution", ar: "التوزيع الكبير", types: [["Centre commercial", "مركز تجاري"], ["Supermarché", "متجر كبير"], ["Grossiste", "تاجر جملة"], ["Concessionnaire", "وكيل سيارات"], ["Bricolage et matériaux", "مواد البناء"], ["Marché", "سوق"], ["Hôtel", "فندق"]] },
  admin: { fr: "Administration", ar: "الإدارة", types: [["Mairie (APC)", "البلدية"], ["Justice", "العدالة"], ["Police", "الشرطة"], ["Protection civile", "الحماية المدنية"], ["Représentation diplomatique", "تمثيلية دبلوماسية"], ["Impôts", "الضرائب"], ["Emploi", "التشغيل"], ["Service public", "مرفق عمومي"], ["Administration", "إدارة"]] },
  edu: { fr: "Éducation", ar: "التعليم", types: [["Université", "جامعة"], ["Recherche", "بحث"], ["Formation", "تكوين"], ["École", "مدرسة"], ["Crèche", "روضة"], ["Bibliothèque", "مكتبة"], ["Éducation autre", "تعليم آخر"]] },
  sante: { fr: "Santé", ar: "الصحة", types: [["Hôpital", "مستشفى"], ["Clinique", "عيادة"], ["Laboratoire", "مخبر"], ["Pharmacie", "صيدلية"], ["Dentiste", "طبيب أسنان"], ["Médecin", "طبيب"], ["Vétérinaire", "بيطري"], ["Opticien", "نظاراتي"], ["Santé autre", "صحة أخرى"]] },
  asso: { fr: "Associations", ar: "الجمعيات", types: [["Association caritative", "جمعية خيرية"], ["Syndicat ou parti", "نقابة أو حزب"], ["Maison de jeunes", "دار الشباب"], ["Centre culturel", "مركز ثقافي"], ["Association", "جمعية"]] },
  sport: { fr: "Sport", ar: "الرياضة", types: [["Club sportif", "نادٍ رياضي"], ["Stade", "ملعب"], ["Piscine", "مسبح"], ["Salle de sport", "قاعة رياضة"], ["Complexe sportif", "مركب رياضي"]] },
};
export const typeLabel = (type: string, isAr: boolean) => {
  if (!isAr) return type;
  for (const c of Object.values(CATS)) { const hit = c.types.find(([f]) => f === type); if (hit) return hit[1]; }
  return type;
};

export interface PlaceProps { id: string; name: string; cat: string; type: string; zone: string; sector: string; status: PlaceStatus; lng: number; lat: number; changedAt?: number; added?: boolean }
const BASE: PlaceProps[] = (geo as any).places.features.map((f: any) => ({ ...f.properties, lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));

/** Lieux avec les statuts modifiés et les ajouts de la démo. */
export function usePlaces(): PlaceProps[] {
  const s = useEspace();
  return useMemo(() => {
    const last: Record<string, number> = {};
    s.changes.forEach((c) => { last[c.placeId] = Math.max(last[c.placeId] || 0, c.at); });
    const base = BASE.map((p) => ({ ...p, status: s.placeStatus[p.id] ?? p.status, changedAt: last[p.id] }));
    const add = s.added.map((a) => ({ ...a, status: s.placeStatus[a.id] ?? a.status, changedAt: last[a.id] ?? Number(a.id.split("-")[1] || 0), added: true }));
    return [...base, ...add];
  }, [s.placeStatus, s.added, s.changes]);
}

function bboxOf(zoneIds: string[]): [number, number, number, number] {
  const feats = (geo as any).areas.features.filter((f: any) => f.properties.kind === "zone" && zoneIds.includes(f.properties.id));
  if (!feats.length) return WILAYA_BOUNDS;
  let b = [180, 90, -180, -90];
  feats.forEach((f: any) => f.geometry.coordinates[0].forEach(([x, y]: number[]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }));
  return b as [number, number, number, number];
}
function zoneAt(lng: number, lat: number): string | null {
  for (const f of (geo as any).areas.features) {
    if (f.properties.kind !== "zone") continue;
    const poly = f.geometry.coordinates[0];
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
    }
    if (c) return f.properties.id;
  }
  return null;
}

interface Layers { base: "plan" | "sat"; sectors: boolean; zones: boolean; regions: boolean; wilaya: boolean; communes: boolean; points: boolean; cats: Record<string, boolean>; statuses: Record<PlaceStatus, boolean> }
const allTrue = (keys: string[]) => Object.fromEntries(keys.map((k) => [k, true]));

export const TerritoryMap: React.FC<{ mandat: Mandat; height?: number; caption?: React.ReactNode }> = ({ mandat, height = 520, caption }) => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const s = useEspace();
  const places = usePlaces();
  const toast = useCkToast();
  const mine = mandatsFor(user.name);
  const perims: { key: string; label: string; scope: Scope }[] = useMemo(() => [
    ...mine.map((m) => ({ key: m.id, label: `${isAr ? m.shortAr : m.shortFr} · ${scopeLabel(m.scope, isAr)}`, scope: m.scope })),
    { key: "wilaya", label: t("Toute la wilaya d'Oran", "كامل ولاية وهران"), scope: { kind: "national" } as Scope },
  ], [mine, isAr]);
  const [perim, setPerim] = useState<string>(mandat.id);
  const scope = perims.find((p) => p.key === perim)?.scope ?? mandat.scope;
  const scopeIds = useMemo(() => scopeZones(scope).map((z) => z.id), [scope]);

  const [view, setView] = useState<"carte" | "liste" | "couv">("carte");
  const [panel, setPanel] = useState<null | "calques" | "filtres">(null);
  const [legend, setLegend] = useState(() => typeof window === "undefined" || window.innerWidth > 640);
  const [changesOpen, setChangesOpen] = useState(false);
  const [changesTab, setChangesTab] = useState<"miens" | "equipe">("miens");
  const [layers, setLayers] = useState<Layers>({ base: "plan", sectors: true, zones: true, regions: true, wilaya: true, communes: false, points: true, cats: allTrue(Object.keys(CATS)), statuses: allTrue(Object.keys(STATUS)) as any });
  const [types, setTypes] = useState<Record<string, boolean>>({});
  const [period, setPeriod] = useState<"all" | "7" | "30" | "90">("all");
  const [regionQ, setRegionQ] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<PlaceProps | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<{ lat: number; lng: number; n: number } | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "offline">("loading");
  const [stamp, setStamp] = useState(hm());

  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const pickRef = useRef(false);
  const labelsRef = useRef<any[]>([]);
  const pendingRef = useRef<[number, number, number, number] | null>(null);
  pickRef.current = picking;

  const filtered = useMemo(() => {
    const anyType = Object.values(types).some(Boolean);
    const cutoff = period === "all" ? 0 : Date.now() - Number(period) * 86400000;
    return places.filter((p) =>
      layers.cats[p.cat] !== false && layers.statuses[p.status] !== false &&
      (!anyType || types[p.type]) && (!sectorFilter || p.sector === sectorFilter) &&
      (period === "all" || (p.changedAt || 0) >= cutoff));
  }, [places, layers.cats, layers.statuses, types, sectorFilter, period]);

  const fc = useMemo(() => ({ type: "FeatureCollection", features: filtered.map((p) => ({ type: "Feature", properties: { id: p.id, status: p.status }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) }), [filtered]);

  /* ---- création de la carte ---- */
  useEffect(() => {
    if (view !== "carte") return;
    let dead = false;
    let map: any;
    const timer = window.setTimeout(() => { if (!mapRef.current) setState("offline"); }, 9000);
    loadMapLibre().then((lib) => {
      if (dead || !boxRef.current) return;
      map = new lib.Map({
        container: boxRef.current,
        style: layers.base === "sat" ? STYLE_SAT : STYLE_PLAN,
        bounds: pendingRef.current ?? bboxOf(scopeIds), fitBoundsOptions: { padding: 40 },
        maxBounds: [[-1.75, 34.95], [0.55, 36.3]], minZoom: 7.4, maxZoom: 17,
        attributionControl: { compact: false },
      });
      map.addControl(new lib.ScaleControl({ unit: "metric" }), "bottom-left");
      mapRef.current = map;
      pendingRef.current = null;
      map.on("style.load", () => { addOverlay(map); setState("ready"); });
      map.on("error", () => {});
      map.on("click", "ck-clusters", (e: any) => {
        const f = e.features[0];
        const src = map.getSource("ck-places");
        Promise.resolve(src.getClusterExpansionZoom(f.properties.cluster_id)).then((z: number) => map.easeTo({ center: f.geometry.coordinates, zoom: z + 0.3 }));
      });
      map.on("click", "ck-points", (e: any) => {
        const id = e.features[0].properties.id;
        setSel(placesRef.current.find((p) => p.id === id) ?? null);
      });
      map.on("click", (e: any) => {
        if (!pickRef.current) return;
        setPicked({ lng: e.lngLat.lng, lat: e.lngLat.lat, n: Date.now() });
        setPicking(false);
        setAddOpen(true);
      });
      ["ck-clusters", "ck-points"].forEach((l) => {
        map.on("mouseenter", l, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", l, () => (map.getCanvas().style.cursor = ""));
      });
    }).catch(() => !dead && setState("offline"));
    return () => { dead = true; window.clearTimeout(timer); try { map?.remove(); } catch {} mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const placesRef = useRef(places);
  placesRef.current = places;
  const fcRef = useRef(fc);
  fcRef.current = fc;
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const scopeRef = useRef(scopeIds);
  scopeRef.current = scopeIds;
  const { lang } = useT();
  const langRef = useRef(lang);
  langRef.current = lang;

  function addOverlay(map: any) {
    const ar = langRef.current === "ar";
    const lib = (window as any).maplibregl;
    const rtlOk = ar && lib?.getRTLTextPluginStatus?.() !== "error";
    // libellés du fond : français, arabe ou anglais uniquement (jamais d'autre écriture)
    const nameExpr = rtlOk
      ? ["coalesce", ["get", "name:ar"], ["get", "name:fr"], ["get", "name:latin"], ["get", "name"]]
      : langRef.current === "en"
        ? ["coalesce", ["get", "name:en"], ["get", "name_int"], ["get", "name:latin"], ["get", "name:fr"], ["get", "name"]]
        : ["coalesce", ["get", "name:fr"], ["get", "name:latin"], ["get", "name_int"], ["get", "name"]];
    (map.getStyle().layers || []).forEach((l: any) => {
      if (l.type === "symbol" && l.layout && l.layout["text-field"] && !l.id.startsWith("ck-")) {
        try { map.setLayoutProperty(l.id, "text-field", nameExpr); } catch {}
      }
    });
    if (map.getSource("ck-areas")) { applyVisibility(map, layersRef.current); return; }
    const areas = (geo as any).areas;
    map.addSource("ck-areas", { type: "geojson", data: areas });
    map.addSource("ck-labels", { type: "geojson", data: { type: "FeatureCollection", features: SECTORS.map((sc) => ({ type: "Feature", properties: { label: (ar ? sc.ar : sc.fr).toUpperCase(), color: sc.color }, geometry: { type: "Point", coordinates: [sc.lng, sc.lat] } })) } });
    map.addSource("ck-wilaya", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: (geo as any).outline } } });
    map.addSource("ck-places", { type: "geojson", data: fcRef.current, cluster: true, clusterRadius: 46, clusterMaxZoom: 14 });
    map.addLayer({ id: "ck-zone-fill", type: "fill", source: "ck-areas", filter: ["==", ["get", "kind"], "zone"], paint: { "fill-color": ["get", "color"], "fill-opacity": 0.2 } });
    map.addLayer({ id: "ck-zone-line", type: "line", source: "ck-areas", filter: ["==", ["get", "kind"], "zone"], paint: { "line-color": ["get", "color"], "line-width": 1, "line-opacity": 0.75, "line-dasharray": [3, 2] } });
    map.addLayer({ id: "ck-sector-line", type: "line", source: "ck-areas", filter: ["==", ["get", "kind"], "sector"], paint: { "line-color": ["get", "color"], "line-width": 2.4 } });
    map.addLayer({ id: "ck-perim", type: "line", source: "ck-areas", filter: ["in", ["get", "id"], ["literal", scopeRef.current]], paint: { "line-color": "#FFFFFF", "line-width": 2.2, "line-opacity": 0.9, "line-blur": 0.6 } });
    map.addLayer({ id: "ck-wilaya-line", type: "line", source: "ck-wilaya", paint: { "line-color": "#E2E8F0", "line-width": 1.2, "line-opacity": 0.5, "line-dasharray": [1, 2] } });
    labelsRef.current.forEach((mk) => mk.remove());
    labelsRef.current = SECTORS.map((sc) => {
      const el = document.createElement("div");
      el.className = "es-slabel";
      el.style.color = sc.color;
      el.textContent = ar ? sc.ar : sc.fr.toUpperCase();
      return new lib.Marker({ element: el }).setLngLat([sc.lng, sc.lat]).addTo(map);
    });
    map.addLayer({ id: "ck-clusters", type: "circle", source: "ck-places", filter: ["has", "point_count"], paint: { "circle-color": "#1E2330", "circle-stroke-color": "#CBD5E1", "circle-stroke-width": 1.4, "circle-radius": ["step", ["get", "point_count"], 11, 10, 14, 30, 17, 60, 20] } });
    map.addLayer({ id: "ck-cluster-n", type: "symbol", source: "ck-places", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Regular"], "text-size": 11.5 }, paint: { "text-color": "#F8FAFC" } });
    map.addLayer({ id: "ck-points", type: "circle", source: "ck-places", filter: ["!", ["has", "point_count"]], paint: { "circle-radius": 6, "circle-stroke-width": 1.5, "circle-stroke-color": "#0B0F19", "circle-color": ["match", ["get", "status"], "en_cours", STATUS.en_cours.color, "refus", STATUS.refus.color, "a_rejoint", STATUS.a_rejoint.color, STATUS.a_prospecter.color] } });
    applyVisibility(map, layersRef.current);
  }
  function applyVisibility(map: any, L: Layers) {
    const vis = (id: string, on: boolean) => { try { map.setLayoutProperty(id, "visibility", on ? "visible" : "none"); } catch {} };
    vis("ck-zone-fill", L.zones || L.sectors);
    vis("ck-zone-line", L.zones || L.communes);
    vis("ck-sector-line", L.sectors);
    labelsRef.current.forEach((mk) => (mk.getElement().style.display = L.sectors ? "" : "none"));
    vis("ck-wilaya-line", L.wilaya || L.regions);
    ["ck-clusters", "ck-cluster-n", "ck-points"].forEach((id) => vis(id, L.points));
  }

  // mises à jour
  useEffect(() => { const m = mapRef.current; if (m && state === "ready") { try { m.getSource("ck-places")?.setData(fc); } catch {} } }, [fc, state]);
  useEffect(() => { const m = mapRef.current; if (m && state === "ready") applyVisibility(m, layers); }, [layers, state]);
  useEffect(() => {
    const m = mapRef.current;
    if (!m || state !== "ready") return;
    try { m.setFilter("ck-perim", ["in", ["get", "id"], ["literal", scopeIds]]); } catch {}
    m.fitBounds(bboxOf(scopeIds), { padding: 40, duration: 900 });
  }, [scopeIds.join(","), state]);
  const baseRef = useRef(layers.base);
  useEffect(() => {
    const m = mapRef.current;
    if (!m || baseRef.current === layers.base) return;
    baseRef.current = layers.base;
    m.setStyle(layers.base === "sat" ? STYLE_SAT : STYLE_PLAN, { diff: false });
  }, [layers.base]);
  const langOnce = useRef(lang);
  useEffect(() => {
    const m = mapRef.current;
    if (!m || langOnce.current === lang) return;
    langOnce.current = lang;
    m.setStyle(layersRef.current.base === "sat" ? STYLE_SAT : STYLE_PLAN, { diff: false });
  }, [lang]);
  useEffect(() => { const i = window.setInterval(() => setStamp(hm()), 60000); return () => window.clearInterval(i); }, []);

  /* ---- actions ---- */
  const flyZoneList = (ids: string[]) => {
    const b = bboxOf(ids);
    if (view === "carte" && mapRef.current) mapRef.current.fitBounds(b, { padding: 40, duration: 900 });
    else { pendingRef.current = b; setView("carte"); }
  };
  const flyZone = (id: string) => flyZoneList([id]);
  const flySector = (id: string) => flyZoneList(zonesOf(id).map((z) => z.id));
  const changeStatus = (p: PlaceProps, to: PlaceStatus) => {
    if (p.status === to) return;
    setEspace((x) => ({ placeStatus: { ...x.placeStatus, [p.id]: to }, changes: [{ id: uid("c"), placeId: p.id, name: p.name, from: p.status, to, at: Date.now() }, ...x.changes] }));
    setSel({ ...p, status: to });
    toast.show(t("Statut mis à jour", "تم تحديث الحالة"));
  };

  const results = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (k.length < 2) return [];
    const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const kk = norm(k);
    const r: { kind: string; id: string; label: string; sub: string; go: () => void }[] = [];
    SECTORS.forEach((x) => (norm(x.fr).includes(kk) || x.ar.includes(k)) && r.push({ kind: "s", id: x.id, label: isAr ? x.ar : x.fr, sub: t("Secteur", "قطاع"), go: () => flySector(x.id) }));
    ZONES.forEach((x) => (norm(x.fr).includes(kk) || x.ar.includes(k)) && r.push({ kind: "z", id: x.id, label: isAr ? x.ar : x.fr, sub: t("Commune / quartier", "بلدية / حي"), go: () => flyZone(x.id) }));
    places.forEach((p) => norm(p.name).includes(kk) && r.push({ kind: "p", id: p.id, label: p.name, sub: typeLabel(p.type, isAr), go: () => { setView("carte"); setSel(p); mapRef.current?.flyTo({ center: [p.lng, p.lat], zoom: 15 }); } }));
    return r.slice(0, 7);
  }, [q, places, isAr]);

  const zname = (id: string) => { const z = ZONES.find((x) => x.id === id); return z ? (isAr ? z.ar : z.fr) : id; };
  const counts = (ids: string[]) => {
    const ps = places.filter((p) => ids.includes(p.zone));
    const by = (st: PlaceStatus) => ps.filter((p) => p.status === st).length;
    return { total: ps.length, a: by("a_prospecter"), e: by("en_cours"), r: by("refus"), j: by("a_rejoint") };
  };

  const toggleLayer = (k: keyof Layers) => setLayers((L) => ({ ...L, [k]: !L[k] }));
  const Tg: React.FC<{ on: boolean; onClick: () => void; children: React.ReactNode; dot?: string }> = ({ on, onClick, children, dot }) => (
    <button type="button" className="es-tg" role="switch" aria-checked={on} onClick={onClick}>
      {dot && <i style={{ background: dot }} />}<span>{children}</span><em />
    </button>
  );

  return (
    <div className="es-map-wrap">
      <div className="es-map-tabs"><Seg items={[["carte", t("Carte", "الخريطة")], ["liste", t("Liste", "القائمة")], ["couv", t("Couverture", "التغطية")]]} value={view} onChange={setView} /></div>

      <div className="es-map-bar">
        <button type="button" className="es-mbtn" aria-pressed={panel === "calques"} onClick={() => setPanel((p) => (p === "calques" ? null : "calques"))}><Layers size={15} /> {t("Calques", "الطبقات")}</button>
        <button type="button" className="es-mbtn" aria-pressed={panel === "filtres"} onClick={() => setPanel((p) => (p === "filtres" ? null : "filtres"))}><SlidersHorizontal size={15} /> {t("Filtres", "الفلاتر")}</button>
        <select className="es-mselect" value={perim} onChange={(e) => setPerim(e.target.value)} aria-label={t("Mon périmètre", "نطاقي")}>
          {perims.map((p) => <option key={p.key} value={p.key}>{p.key === mandat.id ? `${t("Mon périmètre", "نطاقي")} · ${scopeLabel(p.scope, isAr)}` : p.label}</option>)}
        </select>
        <button type="button" className="es-mbtn" onClick={() => setChangesOpen(true)}><Inbox size={15} /> {t("Changements de statut", "تغييرات الحالة")}{s.changes.length > 0 && <em className="es-mbtn-n">{s.changes.length}</em>}</button>
        <button type="button" className="es-mbtn is-mint" onClick={() => setAddOpen(true)}><Plus size={15} /> {t("Ajouter sur la carte", "إضافة على الخريطة")}</button>
        <div className="es-msearch">
          <Search size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Chercher une zone, une commune ou un lieu", "ابحث عن منطقة أو بلدية أو مكان")} />
          {q && <button type="button" onClick={() => setQ("")} aria-label="Effacer"><X size={14} /></button>}
          {results.length > 0 && (
            <ul className="es-msearch-r">
              {results.map((r) => <li key={r.kind + r.id}><button type="button" onClick={() => { r.go(); setQ(""); }}><b>{r.label}</b><small>{r.sub}</small></button></li>)}
            </ul>
          )}
        </div>
      </div>

      {panel === "calques" && (
        <div className="es-mpanel">
          <header><b>{t("Calques", "الطبقات")}</b><button type="button" onClick={() => setPanel(null)} aria-label="Fermer"><X size={15} /></button></header>
          <p className="es-mp-t">{t("Fond de carte", "خلفية الخريطة")}</p>
          <Seg small items={[["plan", t("Plan", "مخطط")], ["sat", t("Satellite", "قمر صناعي")]]} value={layers.base} onChange={(v) => setLayers((L) => ({ ...L, base: v }))} />
          <p className="es-mp-t">{t("Zones du réseau", "مناطق الشبكة")}</p>
          <Tg on={layers.sectors && layers.zones} onClick={() => setLayers((L) => { const on = !(L.sectors && L.zones); return { ...L, sectors: on, zones: on }; })}>{t("Secteurs et quartiers", "القطاعات والأحياء")}</Tg>
          <Tg on={layers.regions} onClick={() => toggleLayer("regions")}>{t("Régions", "الجهات")}</Tg>
          <Tg on={layers.sectors} onClick={() => toggleLayer("sectors")}>{t("Secteurs", "القطاعات")}</Tg>
          <Tg on={layers.zones} onClick={() => toggleLayer("zones")}>{t("Quartiers", "الأحياء")}</Tg>
          <p className="es-mp-t">{t("Limites administratives", "الحدود الإدارية")}</p>
          <Tg on={layers.wilaya} onClick={() => toggleLayer("wilaya")}>{t("Wilayas", "الولايات")}</Tg>
          <Tg on={layers.communes} onClick={() => toggleLayer("communes")}>{t("Communes", "البلديات")}</Tg>
          <p className="es-mp-t">{t("Lieux", "الأماكن")}</p>
          <Tg on={layers.points} onClick={() => toggleLayer("points")}>{t("Points", "النقاط")}</Tg>
          {Object.entries(CATS).map(([k, c]) => <Tg key={k} on={layers.cats[k] !== false} onClick={() => setLayers((L) => ({ ...L, cats: { ...L.cats, [k]: L.cats[k] === false } }))}>{isAr ? c.ar : c.fr}</Tg>)}
          <p className="es-mp-t">{t("Statut de prospection", "حالة الزيارة")}</p>
          {(Object.keys(STATUS) as PlaceStatus[]).map((k) => <Tg key={k} dot={STATUS[k].color} on={layers.statuses[k] !== false} onClick={() => setLayers((L) => ({ ...L, statuses: { ...L.statuses, [k]: L.statuses[k] === false } }))}>{isAr ? STATUS[k].ar : STATUS[k].fr}</Tg>)}
        </div>
      )}
      {panel === "filtres" && (
        <div className="es-mpanel">
          <header><b>{t("Filtres", "الفلاتر")}</b><button type="button" onClick={() => setPanel(null)} aria-label="Fermer"><X size={15} /></button></header>
          <p className="es-mp-t">{t("Régions", "الجهات")}</p>
          <input className="es-input is-sm" value={regionQ} onChange={(e) => setRegionQ(e.target.value)} placeholder={t("Chercher un secteur", "ابحث عن قطاع")} />
          <div className="es-mp-list">
            <label><input type="radio" checked={!sectorFilter} onChange={() => setSectorFilter("")} /> {t("Région Oran (tout)", "جهة وهران (الكل)")}</label>
            {SECTORS.filter((x) => (isAr ? x.ar : x.fr).toLowerCase().includes(regionQ.toLowerCase())).map((x) => (
              <label key={x.id}><input type="radio" checked={sectorFilter === x.id} onChange={() => setSectorFilter(x.id)} /> <i style={{ background: x.color }} /> {isAr ? x.ar : x.fr}</label>
            ))}
          </div>
          <p className="es-mp-t">{t("Types de commerce", "أنواع النشاط")}</p>
          {Object.entries(CATS).map(([k, c]) => (
            <details key={k} className="es-mp-cat">
              <summary>{isAr ? c.ar : c.fr}<em>{c.types.filter(([f]) => types[f]).length || ""}</em></summary>
              <div className="es-mp-list">{c.types.map(([f, a]) => <label key={f}><input type="checkbox" checked={!!types[f]} onChange={() => setTypes((T) => ({ ...T, [f]: !T[f] }))} /> {isAr ? a : f}</label>)}</div>
            </details>
          ))}
          <p className="es-mp-t">{t("Période (statut modifié ou lieu ajouté)", "الفترة (تغيّر الحالة أو إضافة مكان)")}</p>
          <Seg small items={[["all", t("Tout", "الكل")], ["7", t("7 jours", "7 أيام")], ["30", t("30 jours", "30 يوماً")], ["90", t("90 jours", "90 يوماً")]]} value={period} onChange={setPeriod} />
          <p className="es-mp-t">{t("Personnes", "الأشخاص")}</p>
          <p className="es-note">{t("Ambassadeurs, points relais et commerciaux de ce périmètre : 0 pour l'instant.", "السفراء ونقاط الارتكاز والمندوبون في هذا النطاق: 0 حالياً.")}</p>
          <button type="button" className="es-btn is-ghost is-block is-sm" onClick={() => { setTypes({}); setPeriod("all"); setSectorFilter(""); setRegionQ(""); setLayers((L) => ({ ...L, cats: allTrue(Object.keys(CATS)), statuses: allTrue(Object.keys(STATUS)) as any })); }}>{t("Effacer les filtres", "مسح الفلاتر")}</button>
        </div>
      )}

      {view === "carte" && (
        <div className={`es-map ${picking ? "is-picking" : ""}`} style={{ height }}>
          <div ref={boxRef} className="es-map-gl" />
          {state === "loading" && <div className="es-map-msg">{t("Chargement de la carte…", "جارٍ تحميل الخريطة…")}</div>}
          {state === "offline" && <OfflineMap scopeIds={scopeIds} places={filtered} isAr={isAr} onPick={(p) => setSel(p)} />}
          <div className="es-zoom">
            <button type="button" onClick={() => mapRef.current?.zoomIn()} aria-label={t("Zoomer", "تكبير")}><Plus size={16} /></button>
            <button type="button" onClick={() => mapRef.current?.zoomOut()} aria-label={t("Dézoomer", "تصغير")}><Minus size={16} /></button>
            <button type="button" onClick={() => mapRef.current?.fitBounds(bboxOf(scopeIds), { padding: 40, duration: 800 })} aria-label={t("Revenir à mon périmètre", "العودة إلى نطاقي")}><LocateFixed size={15} /></button>
          </div>
          {picking && <div className="es-map-pick"><Crosshair size={15} /> {t("Touchez la carte pour placer le prospect", "المس الخريطة لوضع المحتمل")} <button type="button" onClick={() => { setPicking(false); setAddOpen(true); }}>{t("Annuler", "إلغاء")}</button></div>}
          <div className="es-legend">
            <button type="button" onClick={() => setLegend((v) => !v)}><b>{t("Légende", "المفتاح")}</b>{legend ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button>
            {legend && (
              <div>
                <small>{t("Régions", "الجهات")}</small>
                <p><i style={{ background: "#3B82F6" }} />{t("Région Oran", "جهة وهران")}</p>
                <small>{t("Statut des lieux", "حالة الأماكن")}</small>
                {(Object.keys(STATUS) as PlaceStatus[]).map((k) => <p key={k}><i style={{ background: STATUS[k].color }} />{isAr ? STATUS[k].ar : STATUS[k].fr}</p>)}
              </div>
            )}
          </div>
          <span className="es-map-stamp">{t("Mis à jour", "حُدّث")} {stamp}</span>
          {sel && (
            <div className="es-place">
              <button type="button" className="es-place-x" onClick={() => setSel(null)} aria-label="Fermer"><X size={15} /></button>
              <b>{sel.name}</b>
              <small>{typeLabel(sel.type, isAr)} · {zname(sel.zone)}</small>
              <p className="es-place-s"><i style={{ background: STATUS[sel.status].color }} />{isAr ? STATUS[sel.status].ar : STATUS[sel.status].fr}</p>
              <div className="es-place-a">
                {(Object.keys(STATUS) as PlaceStatus[]).filter((k) => k !== sel.status).map((k) => <button key={k} type="button" onClick={() => changeStatus(sel, k)}><i style={{ background: STATUS[k].color }} />{isAr ? STATUS[k].ar : STATUS[k].fr}</button>)}
              </div>
            </div>
          )}
        </div>
      )}

      {view === "liste" && (
        <div className="es-mlist">
          {SECTORS.map((sc) => {
            const zs = zonesOf(sc.id);
            const c = counts(zs.map((z) => z.id));
            return (
              <div key={sc.id} className="es-mlist-s">
                <button type="button" className="es-mlist-h" onClick={() => flySector(sc.id)}><i style={{ background: sc.color }} /><b>{isAr ? sc.ar : sc.fr}</b><small>{c.total} {t("lieux", "مكان")}</small></button>
                <ul>{zs.map((z) => { const cz = counts([z.id]); return <li key={z.id}><button type="button" onClick={() => flyZone(z.id)}><span>{isAr ? z.ar : z.fr}{scopeIds.includes(z.id) && <Badge tone="accent">{t("Mon périmètre", "نطاقي")}</Badge>}</span><small>{cz.total} · <em style={{ color: STATUS.en_cours.color }}>{cz.e}</em> · <em style={{ color: STATUS.a_rejoint.color }}>{cz.j}</em></small></button></li>; })}</ul>
              </div>
            );
          })}
        </div>
      )}

      {view === "couv" && (
        <div className="es-couv">
          {(scopeIds.length ? scopeIds : ZONES.map((z) => z.id)).map((id) => {
            const c = counts([id]);
            const done = c.total ? Math.round(((c.e + c.j + c.r) / c.total) * 100) : 0;
            return (
              <div key={id} className="es-couv-r">
                <div className="es-row-between"><b>{zname(id)}</b><small>{done} % {t("prospecté", "تمت زيارته")}</small></div>
                <div className="es-bar"><span style={{ width: `${(c.j / Math.max(c.total, 1)) * 100}%`, background: STATUS.a_rejoint.color }} /><span style={{ width: `${(c.e / Math.max(c.total, 1)) * 100}%`, background: STATUS.en_cours.color }} /><span style={{ width: `${(c.r / Math.max(c.total, 1)) * 100}%`, background: STATUS.refus.color }} /></div>
                <small className="es-muted">{t("Lieux", "أماكن")} {c.total} · {t("À prospecter", "للزيارة")} {c.a} · {t("En cours", "قيد المتابعة")} {c.e} · {t("Refus", "رفض")} {c.r} · {t("A rejoint", "انضم")} {c.j} · {t("Ambassadeurs", "سفراء")} 0 · {t("Points relais", "نقاط ارتكاز")} 0</small>
              </div>
            );
          })}
        </div>
      )}

      {caption && <p className="es-map-cap">{caption}</p>}

      <CkSheet open={changesOpen} onClose={() => setChangesOpen(false)} title={t("Changements de statut", "تغييرات الحالة")} sub={t("Les lieux dont le statut de prospection a changé.", "الأماكن التي تغيّرت حالة زيارتها.")}>
        <Seg items={[["miens", t("Les miens", "تغييراتي")], ["equipe", t("Mon équipe", "فريقي")]]} value={changesTab} onChange={setChangesTab} />
        {changesTab === "equipe" || s.changes.length === 0 ? <Empty>{t("Aucun changement.", "لا تغييرات.")}</Empty> : (
          <ul className="es-list">
            {s.changes.map((c) => (
              <li key={c.id}><div className="min-w-0"><b>{c.name}</b><small>{dateFr(c.at, isAr)} · {hm(new Date(c.at))}</small></div>
                <span className="es-list-a"><Badge tone="muted">{isAr ? STATUS[c.from].ar : STATUS[c.from].fr}</Badge>→<Badge tone={c.to === "a_rejoint" ? "ok" : c.to === "refus" ? "bad" : c.to === "en_cours" ? "warn" : "muted"}>{isAr ? STATUS[c.to].ar : STATUS[c.to].fr}</Badge></span>
              </li>
            ))}
          </ul>
        )}
      </CkSheet>

      <AddProspectModal open={addOpen} onClose={() => setAddOpen(false)} picked={picked} onPickMap={() => { setAddOpen(false); setView("carte"); setPicking(true); }} />
      {toast.node}
    </div>
  );
};


/** Fenêtre « Ajouter un prospect » (carte et Commercial proximité). */
export const AddProspectModal: React.FC<{ open: boolean; onClose: () => void; picked?: { lat: number; lng: number; n: number } | null; onPickMap?: () => void }> = ({ open, onClose, picked, onPickMap }) => {
  const { t, isAr } = useT();
  const places = usePlaces();
  const toast = useCkToast();
  const blank = { name: "", type: "Restaurant", address: "", contact: "", phone: "", note: "", lat: "", lng: "" };
  const [d, setD] = useState(blank);
  useEffect(() => { if (picked) setD((x) => ({ ...x, lat: picked.lat.toFixed(5), lng: picked.lng.toFixed(5) })); }, [picked?.n]);
  const zone = d.lat && d.lng ? zoneAt(Number(d.lng), Number(d.lat)) : null;
  const catOf = (type: string) => Object.entries(CATS).find(([, c]) => c.types.some(([f]) => f === type))?.[0] ?? "commerce";
  const myPos = () => {
    if (!navigator.geolocation) return toast.show(t("Position indisponible", "الموقع غير متاح"));
    navigator.geolocation.getCurrentPosition(
      (pos) => setD((x) => ({ ...x, lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) })),
      () => toast.show(t("Position refusée", "تم رفض الموقع")),
    );
  };
  const add = () => {
    const lng = Number(d.lng), lat = Number(d.lat);
    if (!d.name.trim() || !zone) return;
    // même type à moins de 30 m : on rejoint le lieu existant
    const m = 111320, k = Math.cos((lat * Math.PI) / 180);
    const near = places.find((p) => p.type === d.type && Math.hypot((p.lng - lng) * m * k, (p.lat - lat) * m) < 30);
    if (near) {
      if (near.status === "a_prospecter") setEspace((x) => ({ placeStatus: { ...x.placeStatus, [near.id]: "en_cours" }, changes: [{ id: uid("c"), placeId: near.id, name: near.name, from: "a_prospecter", to: "en_cours", at: Date.now() }, ...x.changes] }));
      toast.show(t(`Rejoint le lieu existant : ${near.name}`, `انضم إلى المكان الموجود: ${near.name}`));
    } else {
      const z = ZONES.find((x) => x.id === zone)!;
      const p: AddedPlace = { id: `A-${Date.now()}`, name: d.name.trim(), cat: catOf(d.type), type: d.type, zone, sector: z.sector!, status: "a_prospecter", lng, lat, address: d.address, contact: d.contact, phone: d.phone, note: d.note };
      setEspace((x) => ({ added: [...x.added, p] }));
      toast.show(t("Prospect ajouté sur la carte", "أضيف المحتمل إلى الخريطة"));
    }
    setD(blank); onClose();
  };
  return (
    <>
      <CkModal open={open} onClose={onClose} title={t("Ajouter un prospect", "إضافة محتمل")} sub={t("Placez-le sur la carte : à votre position, en touchant la carte ou en la saisissant. Il rejoint le lieu de même type à moins de 30 m, sinon un nouveau lieu est créé.", "ضعه على الخريطة: في موقعك، بلمس الخريطة أو بإدخاله. ينضم إلى المكان من النوع نفسه على أقل من 30 م، وإلا يُنشأ مكان جديد.")} wide>
        <div className="es-stack">
          <Field label={t("Nom du commerce ou du prospect", "اسم المحل أو المحتمل")}><input className="es-input" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
          <div className="es-grid2">
            <Field label={t("Catégorie", "الفئة")}>
              <select className="es-input" value={d.type} onChange={(e) => setD({ ...d, type: e.target.value })}>
                {Object.entries(CATS).map(([k, c]) => <optgroup key={k} label={isAr ? c.ar : c.fr}>{c.types.map(([f, a]) => <option key={f} value={f}>{isAr ? a : f}</option>)}</optgroup>)}
              </select>
            </Field>
            <Field label={t("Adresse", "العنوان")}><input className="es-input" value={d.address} onChange={(e) => setD({ ...d, address: e.target.value })} /></Field>
          </div>
          <div className="es-grid2">
            <Field label={t("Nom du contact", "اسم جهة الاتصال")}><input className="es-input" value={d.contact} onChange={(e) => setD({ ...d, contact: e.target.value })} /></Field>
            <Field label={t("Téléphone du contact", "هاتف جهة الاتصال")}><input className="es-input" type="tel" value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} /></Field>
          </div>
          <Field label={t("Note", "ملاحظة")}><textarea className="es-input" rows={3} value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} /></Field>
          <fieldset className="es-fieldset">
            <legend>{t("Position", "الموقع")}</legend>
            <div className="es-row">
              <button type="button" className="es-btn is-ghost is-sm" onClick={myPos}><Crosshair size={14} /> {t("Utiliser ma position", "استعمال موقعي")}</button>
              {onPickMap && <button type="button" className="es-btn is-ghost is-sm" onClick={onPickMap}><LocateFixed size={14} /> {t("Toucher la carte", "المس الخريطة")}</button>}
            </div>
            <div className="es-grid2">
              <Field label="Latitude"><input className="es-input" inputMode="decimal" value={d.lat} onChange={(e) => setD({ ...d, lat: e.target.value })} /></Field>
              <Field label="Longitude"><input className="es-input" inputMode="decimal" value={d.lng} onChange={(e) => setD({ ...d, lng: e.target.value })} /></Field>
            </div>
            {d.lat && d.lng ? (zone ? <p className="es-note">{t("Quartier détecté :", "الحي المكتشف:")} <b>{isAr ? ZONES.find((z) => z.id === zone)?.ar : ZONES.find((z) => z.id === zone)?.fr}</b></p> : <p className="es-field-e">{t("Cette position est hors de la wilaya d'Oran.", "هذا الموقع خارج ولاية وهران.")}</p>)
              : <p className="es-note">{t("Une position est nécessaire : la vôtre, un point touché sur la carte ou saisie.", "الموقع ضروري: موقعك، أو نقطة ملموسة على الخريطة أو مُدخلة.")}</p>}
          </fieldset>
          <button type="button" className="es-btn is-mint is-block" disabled={!d.name.trim() || !zone} onClick={add}>{t("Ajouter le prospect", "إضافة المحتمل")}</button>
        </div>
      </CkModal>
      {toast.node}
    </>
  );
};

/** Aperçu sans connexion : mêmes secteurs dessinés en SVG. */
const OfflineMap: React.FC<{ scopeIds: string[]; places: PlaceProps[]; isAr: boolean; onPick: (p: PlaceProps) => void }> = ({ scopeIds, places, isAr, onPick }) => {
  const [bx0, by0, bx1, by1] = bboxOf(scopeIds.length ? scopeIds : ZONES.map((z) => z.id));
  const padX = (bx1 - bx0) * 0.08, padY = (by1 - by0) * 0.08;
  const vb = [bx0 - padX, by0 - padY, bx1 - bx0 + 2 * padX, by1 - by0 + 2 * padY];
  const k = 1 / Math.cos((35.7 * Math.PI) / 180);
  const P = (p: number[]) => `${((p[0] - vb[0]) * k).toFixed(5)},${(vb[1] + vb[3] - p[1]).toFixed(5)}`;
  const feats = (geo as any).areas.features;
  return (
    <svg className="es-map-svg" viewBox={`0 0 ${vb[2] * k} ${vb[3]}`} preserveAspectRatio="xMidYMid meet">
      {feats.filter((f: any) => f.properties.kind === "zone").map((f: any) => <path key={f.properties.id} d={"M" + f.geometry.coordinates[0].map(P).join("L") + "Z"} fill={f.properties.color} fillOpacity={0.2} stroke={f.properties.color} strokeWidth={0.0009} strokeDasharray="0.003 0.002" />)}
      {feats.filter((f: any) => f.properties.kind === "sector").map((f: any) => <path key={f.properties.id} d={"M" + f.geometry.coordinates[0].map(P).join("L") + "Z"} fill="none" stroke={f.properties.color} strokeWidth={0.0025} />)}
      {places.map((p) => { const [x, y] = P([p.lng, p.lat]).split(","); return <circle key={p.id} cx={x} cy={y} r={(vb[3]) / 140} fill={STATUS[p.status].color} onClick={() => onPick(p)} style={{ cursor: "pointer" }} />; })}
      {SECTORS.map((s) => { const [x, y] = P([s.lng, s.lat]).split(","); return <text key={s.id} x={x} y={y} fontSize={vb[3] / 32} fill={s.color} textAnchor="middle">{(isAr ? s.ar : s.fr).toUpperCase()}</text>; })}
    </svg>
  );
};

export default TerritoryMap;
