/**
 * Copie de secours pour le projet local (C:/Users/Najib/univerwin).
 *
 * Dans la version Lovable, `useAutoHideNav` importe `useLocation` depuis
 * "@/lib/router-compat". Ce fichier n'existait pas dans le projet local,
 * d'où l'erreur « Failed to resolve import ».
 *
 * À placer dans : src/lib/router-compat.tsx
 * (le projet local utilise react-router-dom, donc ce fichier se contente
 *  de le ré-exposer avec la même forme que la version Lovable).
 */
import {
  Link as RLink,
  useNavigate as RUseNavigate,
  useLocation as RUseLocation,
  useParams as RUseParams,
} from "react-router-dom";

export type Target = { to: string; search?: Record<string, string>; hash?: string };

/** Découpe une adresse de type "/profil/amine?tab=posts#haut" en ses trois parties. */
export function splitTarget(to: string): Target {
  let rest = to;
  let hash: string | undefined;
  const h = rest.indexOf("#");
  if (h >= 0) {
    hash = rest.slice(h + 1);
    rest = rest.slice(0, h);
  }
  let search: Record<string, string> | undefined;
  const q = rest.indexOf("?");
  if (q >= 0) {
    search = Object.fromEntries(new URLSearchParams(rest.slice(q + 1)));
    rest = rest.slice(0, q);
  }
  const out: Target = { to: rest || "/" };
  if (search) out.search = search;
  if (hash) out.hash = hash;
  return out;
}

/** Même chose que le `Link` de react-router-dom. */
export const Link = RLink;

/**
 * Même chose que le `useNavigate` de react-router-dom :
 * accepte un chemin ("/marketplace") ou un nombre (-1 pour revenir en arrière).
 */
export function useNavigate() {
  return RUseNavigate();
}

/** Renvoie { pathname, search, hash, state } — exactement ce que lit `useAutoHideNav`. */
export function useLocation() {
  const loc = RUseLocation();
  return { pathname: loc.pathname, search: loc.search, hash: loc.hash, state: loc.state };
}

/** Renvoie les paramètres de l'URL (ex. { id: "amine" } pour /profil/:id). */
export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  return RUseParams() as T;
}
