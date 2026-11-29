import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { TopNavbar } from "./components/common/TopNavbar";
import { BottomNav } from "./components/common/BottomNav";
import { GasraBackground } from "./components/common/GasraBackground";
import { UWSidebar } from "./components/univerwin/UWSidebar";
import { UWRightColumn } from "./components/univerwin/UWRightColumn";
import { useWalletTilt } from "./hooks/useWalletTilt";
import { useAutoHideNav } from "./hooks/useAutoHideNav";
import { SpecialMissionsTab } from "./components/common/SpecialMissionsTab";

// Screen Components
import { ScreenOnboarding } from "./components/screens/ScreenOnboarding";
import { ScreenFeed } from "./components/screens/ScreenFeed";
import { ScreenMissions } from "./components/screens/ScreenMissions";
import { ScreenPostDetail } from "./components/screens/ScreenPostDetail";
import { PublishStudio } from "./components/common/PublishStudio";
import { SearchOverlay } from "./components/common/SearchOverlay";
import { usePublishState, usePublishToast } from "./lib/publishStore";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

/** « Publier » (29/11) : chaque bouton Publier du site ouvre la page complète /publier. */
const PublishRoute: React.FC = () => {
  const ps = usePublishState();
  const navigate = useNavigate();
  const location = useLocation();
  React.useEffect(() => {
    if (ps.open && ps.seq > 0 && location.pathname !== "/publier") navigate("/publier");
  }, [ps.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};
/** Message « Publié dans le fil » : reste affiché après le retour au fil. */
const PublishToast: React.FC = () => {
  const msg = usePublishToast();
  return msg ? <div className="ck-toast" role="status"><CheckCircle2 size={17} /> {msg}</div> : null;
};
import { ScreenProfile } from "./components/screens/ScreenProfile";
import { ScreenExploreMap } from "./components/screens/ScreenExploreMap";
import { ScreenBusiness } from "./components/screens/ScreenBusiness";
import { ScreenGroupsList } from "./components/screens/ScreenGroupsList";
import { ScreenGroupDetail } from "./components/screens/ScreenGroupDetail";
import { ScreenMarketplace } from "./components/screens/ScreenMarketplace";
import { ScreenSmartCity } from "./components/screens/ScreenSmartCity";
import { ScreenLeaderboard } from "./components/screens/ScreenLeaderboard";
import { ScreenMessages } from "./components/screens/ScreenMessages";
import { ScreenFriends } from "./components/screens/ScreenFriends";
import { ScreenPages } from "./components/screens/ScreenPages";
import { ScreenLogin } from "./components/screens/ScreenLogin";
import { ScreenSubscriptions } from "./components/screens/ScreenSubscriptions";
import { ScreenShopManage } from "./components/screens/ScreenShopManage";
import { ScreenInfluencer } from "./components/screens/ScreenInfluencer";
import { ScreenEditProfile } from "./components/screens/ScreenEditProfile";
import { getSessionId } from "./data/accounts";
import { ScreenPageDetail } from "./components/screens/ScreenPageDetail";
import { ScreenNotifications } from "./components/screens/ScreenNotifications";
import { ScreenSettings } from "./components/screens/ScreenSettings";
import { ScreenWallet } from "./components/screens/ScreenWallet";
import { ScreenOrders } from "./components/screens/ScreenOrders";
import { ScreenWebLanding } from "./components/screens/ScreenWebLanding";
import { ScreenMandats } from "./components/screens/ScreenMandats";
import { ScreenEspace } from "./components/screens/ScreenEspace";


/**
 * Structure UniverWin (style Patrimoine) : menu gauche · fil central (640 px) · colonne droite.
 * Pas de barre du haut ni de dock sur ordinateur (tout est dans le menu gauche) ;
 * sur téléphone, barre du haut + barre de navigation en bas comme avant.
 */
/** Barre du haut (téléphone) : reste collée en haut, se cache quand on descend. */
const MobileTop: React.FC = () => {
  const hidden = useAutoHideNav();
  const location = useLocation();
  const onFeed = location.pathname === "/";
  // indique au reste de la page si la barre du haut est visible (pour les onglets collants)
  React.useEffect(() => {
    document.documentElement.setAttribute("data-top", hidden ? "hidden" : "shown");
  }, [hidden]);
  return <div className={`lg:hidden ck-mtop ${hidden ? "is-hidden" : ""} ${onFeed ? "has-sep" : ""}`}><TopNavbar /></div>;
};

/** Accroche au-dessus du titre de chaque page : en arabe quand le site est en français, et inversement. */
const PAGE_EYEBROW: [string, string, string][] = [
  ["/explorer", "اكتشف مدينتك", "Explorer"],
  ["/marketplace", "السوق الوطنية", "Marketplace"],
  ["/missions", "مهام الحومة", "Missions"],
  ["/messages", "الرسائل", "Messages"],
  ["/notifications", "الإشعارات", "Notifications"],
  ["/portefeuille", "محفظتي", "Portefeuille"],
  ["/commandes", "طلباتي", "Mes commandes"],
  ["/parametres", "الإعدادات", "Paramètres"],
  ["/amis", "الأصدقاء", "Amis"],
  ["/groupes", "المجتمعات", "Communautés"],
  ["/annuaire", "الدليل", "Annuaire"],
  ["/smart-city", "المدينة الذكية", "Smart City"],
  ["/classement", "الترتيب", "Classement"],
  ["/publier", "انشر", "Publier"],
  ["/abonnements", "الاشتراكات", "Abonnements"],
  ["/mandats", "تفويضاتي", "Mes mandats"],
];
const PageEyebrow: React.FC = () => {
  const location = useLocation();
  const { language } = useApp();
  const hit = PAGE_EYEBROW.find(([p]) => location.pathname === p);
  if (!hit) return null;
  const isAr = language === "ar";
  return (
    <p className="ck-eyebrow" lang={isAr ? "fr" : "ar"} dir={isAr ? "ltr" : "rtl"}>
      {isAr ? hit[2] : hit[1]}
    </p>
  );
};

const UWLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const onPublish = location.pathname === "/publier";
  const noRightCol = location.pathname.startsWith("/messages") || onPublish;
  useWalletTilt(true);
  // « Mon espace » (mandats) : sa propre mise en page, avec son menu latéral
  if (location.pathname.startsWith("/espace")) {
    return (
      <div className="uw-app es-app relative min-h-screen text-gasra-text">
        <GasraBackground />
        {children}
        <SearchOverlay />
      </div>
    );
  }
  return (
    <div className="uw-app relative min-h-screen text-gasra-text">
      <GasraBackground />
      <MobileTop />
      <div className={`uw-sapp ${noRightCol ? "no-rcol" : ""}`}>
        <UWSidebar className="hidden lg:flex" />
        <main className="uw-center"><div key={location.pathname} className="ck-page"><PageEyebrow />{children}</div></main>
        {!noRightCol && <UWRightColumn className="hidden xl:flex" />}
      </div>
      {/* ordinateur : seul le menu latéral (plus de dock en bas ni d'îlot en haut) */}
      <SpecialMissionsTab />
      <PublishRoute />
      <PublishToast />
      <SearchOverlay />
      {/* pas de pastille « Comparer » flottante ni d'onglet Missions latéral dans ce template :
          « Comparer » est dans l'îlot en haut (ordinateur) ou le menu ☰ (téléphone) */}
      {!onPublish && (
        <div className="lg:hidden">
          <BottomNav />
        </div>
      )}
    </div>
  );
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <UWLayout>{children}</UWLayout>
);

export default function App() {
  // Première arrivée (pas de session) → page de connexion
  const signedIn = !!getSessionId();
  return (
    <BrowserRouter>
      <AppProvider>
        {!signedIn ? (
          <ScreenLogin />
        ) : (
        <AppLayout>
          <Routes>
            {/* Primary Feed */}
            <Route path="/" element={<ScreenFeed />} />
            <Route path="/feed" element={<Navigate to="/" replace />} />
            <Route path="/screen/feed" element={<Navigate to="/" replace />} />
            <Route path="/web-feed" element={<Navigate to="/" replace />} />

            {/* Onboarding & Connexion */}
            <Route path="/onboarding" element={<ScreenOnboarding />} />
            <Route path="/connexion" element={<Navigate to="/onboarding" replace />} />
            <Route path="/screen/onboarding" element={<Navigate to="/onboarding" replace />} />

            {/* Post Detail & Comments */}
            <Route path="/post/:id" element={<ScreenPostDetail />} />

            {/* Create Post */}
            <Route path="/publier" element={<PublishStudio />} />
            <Route path="/creer" element={<Navigate to="/publier" replace />} />
            <Route path="/screen/creer" element={<Navigate to="/creer" replace />} />

            {/* Profile (own and other personas) */}
            <Route path="/profil" element={<ScreenProfile />} />
            <Route path="/profil/modifier" element={<ScreenEditProfile />} />
            <Route path="/abonnements" element={<ScreenSubscriptions />} />
            <Route path="/boutique/gestion" element={<ScreenShopManage />} />
            <Route path="/influenceur" element={<ScreenInfluencer />} />
            <Route path="/profil/:userId" element={<ScreenProfile />} />
            <Route path="/screen/profil" element={<Navigate to="/profil" replace />} />
            <Route path="/amis" element={<ScreenFriends />} />

            {/* Explore, Map & Missions */}
            <Route path="/explorer" element={<ScreenExploreMap />} />
            <Route path="/recherche" element={<Navigate to="/explorer" replace />} />
            <Route path="/screen/explorer" element={<Navigate to="/explorer" replace />} />
            <Route path="/missions" element={<ScreenMissions />} />

            {/* Business / Commerce / Pages */}
            <Route path="/commerce" element={<ScreenBusiness />} />
            <Route path="/commerce/:id" element={<ScreenBusiness />} />
            <Route path="/screen/commerce" element={<Navigate to="/commerce" replace />} />
            <Route path="/annuaire" element={<ScreenPages />} />
            <Route path="/pages" element={<Navigate to="/annuaire" replace />} />
            <Route path="/pages/:id" element={<ScreenPageDetail />} />

            {/* Groups & Community */}
            <Route path="/groupes" element={<ScreenGroupsList />} />
            <Route path="/groupe/:id" element={<ScreenGroupDetail />} />
            <Route path="/communaute" element={<Navigate to="/groupes" replace />} />

            {/* Marketplace */}
            <Route path="/marketplace" element={<ScreenMarketplace />} />
            <Route path="/marketplace/:id" element={<ScreenMarketplace />} />

            {/* City / Ma ville */}
            <Route path="/smart-city" element={<ScreenSmartCity />} />
            <Route path="/ville" element={<Navigate to="/smart-city" replace />} />
            <Route path="/classement" element={<ScreenLeaderboard />} />

            {/* Messaging */}
            <Route path="/messages" element={<ScreenMessages />} />
            <Route path="/messages/:id" element={<ScreenMessages />} />

            {/* Mandats (signés électroniquement) et espaces de travail */}
            <Route path="/mandats" element={<ScreenMandats />} />
            <Route path="/mandats/:id" element={<ScreenMandats />} />
            <Route path="/espace" element={<ScreenEspace />} />
            <Route path="/espace/:mid" element={<ScreenEspace />} />
            <Route path="/espace/:mid/:sec" element={<ScreenEspace />} />
            <Route path="/espace/:mid/:sec/:sub" element={<ScreenEspace />} />

            {/* Notifications */}
            <Route path="/notifications" element={<ScreenNotifications />} />

            {/* Settings */}
            <Route path="/parametres" element={<ScreenSettings />} />

            {/* Wallet / Portefeuille / Paiements */}
            <Route path="/portefeuille" element={<ScreenWallet />} />
            <Route path="/screen/portefeuille" element={<Navigate to="/portefeuille" replace />} />
            <Route path="/paiements" element={<Navigate to="/portefeuille" replace />} />
            <Route path="/commandes" element={<ScreenOrders />} />

            {/* Landing & Web */}
            <Route path="/web" element={<ScreenWebLanding />} />
            <Route path="/accueil" element={<ScreenWebLanding />} />
            <Route path="/screen/web-landing" element={<ScreenWebLanding />} />

            {/* Fallback to Feed */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
        )}
      </AppProvider>
    </BrowserRouter>
  );
}
