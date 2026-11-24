import React from "react";
import {
  Home, Compass, ShoppingBag, Target, Users, UserCheck, BookUser, MessageSquare, Bell, Wallet, User, Trophy, Building2, LayoutDashboard,
} from "lucide-react";

/** Rubriques de navigation (menu gauche sur ordinateur ; certaines aussi ailleurs sur téléphone). */
export interface SidebarItem {
  id: string;
  path: string;
  labelFr: string;
  labelAr: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string | number;
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: "feed", path: "/", labelFr: "Accueil", labelAr: "الرئيسية", icon: Home },
  { id: "explorer", path: "/explorer", labelFr: "Explorer", labelAr: "استكشف", icon: Compass },
  { id: "marketplace", path: "/marketplace", labelFr: "Marketplace", labelAr: "السوق", icon: ShoppingBag },
  { id: "missions", path: "/missions", labelFr: "Missions", labelAr: "مهام الحومة", icon: Target, badge: "3" },
  { id: "communauté", path: "/groupes", labelFr: "Communautés", labelAr: "المجتمع", icon: Users },
  { id: "amis", path: "/amis", labelFr: "Amis", labelAr: "الأصدقاء", icon: UserCheck },
  { id: "annuaire", path: "/annuaire", labelFr: "Annuaire", labelAr: "الدليل", icon: BookUser },
  { id: "messages", path: "/messages", labelFr: "Messages", labelAr: "الرسائل", icon: MessageSquare, badge: 2 },
  { id: "notifications", path: "/notifications", labelFr: "Notifications", labelAr: "الإشعارات", icon: Bell, badge: 4 },
  { id: "paiements", path: "/portefeuille", labelFr: "Paiements", labelAr: "المحفظة", icon: Wallet },
  { id: "profil", path: "/profil", labelFr: "Profil", labelAr: "حسابي", icon: User },
  { id: "classement", path: "/classement", labelFr: "Classement", labelAr: "الترتيب", icon: Trophy },
  { id: "smartcity", path: "/smart-city", labelFr: "Smart City", labelAr: "المدينة الذكية", icon: Building2 },
  /** Visible seulement quand l'utilisateur a signé au moins un mandat. */
  { id: "espace", path: "/espace", labelFr: "Mon espace", labelAr: "فضائي", icon: LayoutDashboard },
];
