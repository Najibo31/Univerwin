import React from "react";
import {
  Volleyball, Sandwich, CupSoda, Dumbbell, WashingMachine, Drama, Croissant, Clapperboard, Handshake, Medal,
  Banknote, Smartphone, Laptop, Headphones, Watch, BatteryCharging, Plug, Recycle, Waves, TreePine, Music,
  Footprints, Landmark, House, Building2, Hospital, Shirt, Sparkles, Pill, Lightbulb, Coins, CreditCard,
  TrendingUp, MapPin, Camera, Search, Clock, Map, Car, Construction, ShoppingBag, Shield, CircleDot, Droplets,
  Lamp, Leaf, Hexagon, Target, Hand, Flame, Crown, Sprout, GraduationCap, UtensilsCrossed, Pizza, Star, Gift,
  Trophy, Moon, Coffee, type LucideIcon,
} from "lucide-react";

/**
 * Remplace les émojis utilisés comme icônes par des icônes au trait
 * (rendues « dessinées au feutre » par le filtre #ck-sketch, voir univerwin.css).
 * Taille : 1em, donc l'icône suit la taille du texte autour.
 */
const MAP: Record<string, LucideIcon> = {
  "🛍️": ShoppingBag, "📱": Smartphone, "📲": Smartphone, "👗": Shirt, "🧥": Shirt, "🧶": Shirt, "💄": Sparkles,
  "🍕": Pizza, "🏠": House, "⚽": Volleyball, "☕": Coffee, "🧉": CupSoda, "🍔": Sandwich, "🍽️": UtensilsCrossed,
  "💻": Laptop, "🏋️": Dumbbell, "🌟": Star, "⭐": Star, "📷": Camera, "🎬": Clapperboard, "📍": MapPin,
  "🔍": Search, "🎁": Gift, "🏆": Trophy, "🤝": Handshake, "🧺": WashingMachine, "💡": Lightbulb, "💊": Pill,
  "🎯": Target, "🥇": Medal, "🥈": Medal, "🥉": Medal, "💳": CreditCard, "🟡": CircleDot, "🏢": Building2,
  "💵": Banknote, "💰": Coins, "🌙": Moon, "🎭": Drama, "🚗": Car, "🌱": Sprout, "✨": Sparkles, "🔥": Flame,
  "👑": Crown, "🥐": Croissant, "🎓": GraduationCap, "👋": Hand, "🎧": Headphones, "⌚": Watch,
  "🔋": BatteryCharging, "🔌": Plug, "♻️": Recycle, "🌊": Waves, "🌳": TreePine, "🎶": Music, "🏃": Footprints,
  "👟": Footprints, "🏛️": Landmark, "🏥": Hospital, "📈": TrendingUp, "🕘": Clock, "🗺️": Map,
  "🚧": Construction, "🛡️": Shield, "🧴": Droplets, "🧼": Droplets, "🪔": Lamp, "🫒": Leaf, "🍯": Hexagon,
};

export const Emo: React.FC<{ e?: string; className?: string; size?: number | string }> = ({ e = "", className = "", size = "1em" }) => {
  const Icon = MAP[e.trim()] || MAP[e.trim().replace(/️/g, "")] || Sparkles;
  return <Icon size={size} className={`ck-emo ${className}`} aria-hidden="true" />;
};

export default Emo;
