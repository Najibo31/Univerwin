"""Catalogue du nouveau set : nom français (mot à mot, sert surtout à la recherche), nom anglais, catégorie.
Écrit emojiExtra.json : [{ch, file, fr, en, cat}] — variantes de couleur de peau exclues de la palette
(elles restent affichées dans les messages si quelqu'un les envoie)."""
import unicodedata, pathlib, json, re, sys
U = pathlib.Path(sys.argv[1]); OUTJ = sys.argv[2]; OVR = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}

W = dict(x.split("=") for x in """FACE=visage WITH=avec SMILING=souriant GRINNING=grand_sourire TEARS=larmes OF=de JOY=joie HEART=cœur HEARTS=cœurs
EYES=yeux EYE=œil MOUTH=bouche OPEN=ouvert CLOSED=fermé TIGHTLY-CLOSED=bien_fermés SMILE=sourire WINKING=clin_d'œil KISSING=bisou KISS=bisou
TONGUE=langue STUCK-OUT=tirée CRYING=pleure LOUDLY=fort SWEAT=sueur COLD=froid HOT=chaud ANGRY=en_colère POUTING=boude RAGE=rage
SLEEPING=dort SLEEPY=endormi TIRED=fatigué WEARY=épuisé DISAPPOINTED=déçu WORRIED=inquiet CONFUSED=confus FROWNING=renfrogné
ASTONISHED=stupéfait FLUSHED=rougissant FEARFUL=apeuré SCREAMING=crie FEAR=peur HUGGING=câlin THINKING=réfléchit ZIPPER-MOUTH=bouche_cousue
NERD=intello SUNGLASSES=lunettes_de_soleil GLASSES=lunettes HALO=auréole HORNS=cornes SKULL=crâne GHOST=fantôme ALIEN=extraterrestre ROBOT=robot
CLOWN=clown POUTING=boudeur DIZZY=étourdi PARTY=fête PARTYING=fête MONOCLE=monocle COWBOY=cow-boy HAT=chapeau SHUSHING=chut
LYING=menteur NAUSEATED=nauséeux VOMITING=vomit SNEEZING=éternue MASK=masque MEDICAL=médical THERMOMETER=thermomètre BANDAGE=bandage
HEAD=tête MONEY=argent RELIEVED=soulagé PENSIVE=pensif UNAMUSED=blasé NEUTRAL=neutre EXPRESSIONLESS=inexpressif SMIRKING=narquois
ROLLING=roule FLOOR=sol LAUGHING=rit UPSIDE-DOWN=à_l'envers MELTING=fond SALUTING=salue PEEKING=regarde HAND=main HANDS=mains
FINGER=doigt FINGERS=doigts INDEX=index THUMBS=pouce UP=haut DOWN=bas LEFT=gauche RIGHT=droite POINTING=montre RAISED=levée
WAVING=salue CLAPPING=applaudit PALM=paume PALMS=paumes FOLDED=jointes FIST=poing OK=ok VICTORY=victoire CROSSED=croisés
LOVE-YOU=je_t'aime GESTURE=geste CALL=appel ME=moi PINCHED=pincés WRITING=écrit NAIL=ongle POLISH=vernis SELFIE=selfie MUSCLE=muscle FLEXED=contracté
LEG=jambe FOOT=pied EAR=oreille NOSE=nez BRAIN=cerveau TOOTH=dent BONE=os PERSON=personne MAN=homme WOMAN=femme BOY=garçon GIRL=fille
BABY=bébé CHILD=enfant ADULT=adulte OLDER=âgé FAMILY=famille COUPLE=couple PEOPLE=personnes HAIR=cheveux RED=rouge CURLY=bouclés
BLOND=blond BEARD=barbe BEARDED=barbu BALD=chauve WHITE=blanc BLACK=noir GREEN=vert BLUE=bleu YELLOW=jaune ORANGE=orange PURPLE=violet
BROWN=marron PINK=rose GREY=gris LIGHT=clair DARK=foncé STAR=étoile STARS=étoiles SPARKLES=étincelles SPARKLING=étincelant GLOWING=brillant
FIRE=feu WATER=eau DROPLET=goutte SUN=soleil MOON=lune CLOUD=nuage RAIN=pluie SNOW=neige SNOWFLAKE=flocon SNOWMAN=bonhomme_de_neige
LIGHTNING=éclair RAINBOW=arc-en-ciel UMBRELLA=parapluie WIND=vent TORNADO=tornade FOG=brouillard WAVE=vague OCEAN=océan EARTH=terre GLOBE=globe
TREE=arbre PALM=palmier LEAF=feuille LEAVES=feuilles FLOWER=fleur ROSE=rose TULIP=tulipe SUNFLOWER=tournesol BLOSSOM=fleur CACTUS=cactus
SEEDLING=pousse HERB=herbe CLOVER=trèfle MUSHROOM=champignon DOG=chien CAT=chat MOUSE=souris RABBIT=lapin FOX=renard BEAR=ours PANDA=panda
TIGER=tigre LION=lion COW=vache PIG=cochon FROG=grenouille MONKEY=singe CHICKEN=poulet BIRD=oiseau PENGUIN=pingouin CHICK=poussin DUCK=canard
EAGLE=aigle OWL=hibou HORSE=cheval UNICORN=licorne BEE=abeille BUG=insecte BUTTERFLY=papillon SNAIL=escargot SNAKE=serpent TURTLE=tortue
FISH=poisson DOLPHIN=dauphin WHALE=baleine SHARK=requin OCTOPUS=pieuvre CRAB=crabe SHRIMP=crevette CAMEL=chameau ELEPHANT=éléphant GOAT=chèvre
SHEEP=mouton RAM=bélier DRAGON=dragon PAW=patte PRINTS=empreintes APPLE=pomme PEAR=poire LEMON=citron BANANA=banane WATERMELON=pastèque
GRAPES=raisin STRAWBERRY=fraise CHERRIES=cerises PEACH=pêche MANGO=mangue PINEAPPLE=ananas COCONUT=noix_de_coco KIWIFRUIT=kiwi TOMATO=tomate
OLIVE=olive AVOCADO=avocat EGGPLANT=aubergine POTATO=pomme_de_terre CARROT=carotte CORN=maïs PEPPER=piment CUCUMBER=concombre GARLIC=ail
ONION=oignon BREAD=pain CROISSANT=croissant BAGUETTE=baguette CHEESE=fromage EGG=œuf MEAT=viande POULTRY=volaille BACON=bacon HAMBURGER=burger
FRENCH=frites FRIES=frites PIZZA=pizza SANDWICH=sandwich TACO=taco BURRITO=burrito FLATBREAD=galette COUSCOUS=couscous SOUP=soupe POT=marmite
SALAD=salade RICE=riz CAKE=gâteau BIRTHDAY=anniversaire COOKIE=biscuit CHOCOLATE=chocolat CANDY=bonbon HONEY=miel MILK=lait COFFEE=café
TEA=thé TEACUP=tasse_de_thé BEVERAGE=boisson CUP=tasse GLASS=verre WINE=vin BEER=bière DRINK=boisson ICE=glace CREAM=crème DOUGHNUT=beignet
KNIFE=couteau FORK=fourchette SPOON=cuillère PLATE=assiette BOWL=bol CHOPSTICKS=baguettes BALL=ballon SOCCER=foot BASKETBALL=basket
FOOTBALL=football TENNIS=tennis VOLLEYBALL=volley TROPHY=trophée MEDAL=médaille SPORTS=sport GAME=jeu VIDEO=vidéo DICE=dé CHESS=échecs
GUITAR=guitare MUSIC=musique MUSICAL=musical NOTE=note NOTES=notes MICROPHONE=micro HEADPHONE=casque DRUM=tambour PIANO=piano VIOLIN=violon
ART=art PALETTE=palette CAMERA=appareil_photo FILM=film MOVIE=film TELEVISION=télé RADIO=radio PHONE=téléphone MOBILE=portable TELEPHONE=téléphone
COMPUTER=ordinateur LAPTOP=ordinateur_portable KEYBOARD=clavier BATTERY=batterie PLUG=prise BULB=ampoule CANDLE=bougie BOOK=livre BOOKS=livres
NOTEBOOK=cahier PAPER=papier PENCIL=crayon PEN=stylo MEMO=note CALENDAR=calendrier CLIPBOARD=presse-papiers PUSHPIN=punaise SCISSORS=ciseaux
LOCK=cadenas KEY=clé HAMMER=marteau WRENCH=clé_à_molette TOOLBOX=boîte_à_outils GEAR=engrenage MAGNET=aimant BOMB=bombe PILL=pilule SYRINGE=seringue
GIFT=cadeau WRAPPED=emballé BALLOON=ballon CONFETTI=confettis POPPER=cotillon TADA=fête RIBBON=ruban CROWN=couronne RING=bague GEM=diamant
DIAMOND=diamant BAG=sac SHOPPING=courses CART=chariot SHIRT=chemise DRESS=robe SHOE=chaussure SHOES=chaussures SOCKS=chaussettes SCARF=écharpe
GLOVES=gants COAT=manteau JEANS=jean LIPSTICK=rouge_à_lèvres CAR=voiture TAXI=taxi BUS=bus TRAIN=train AIRPLANE=avion ROCKET=fusée SHIP=bateau
BOAT=bateau BICYCLE=vélo MOTORCYCLE=moto TRUCK=camion POLICE=police AMBULANCE=ambulance HOUSE=maison HOME=maison BUILDING=immeuble SCHOOL=école
HOSPITAL=hôpital BANK=banque HOTEL=hôtel STORE=magasin MOSQUE=mosquée CHURCH=église CASTLE=château MOUNTAIN=montagne BEACH=plage DESERT=désert
ISLAND=île CITY=ville NIGHT=nuit SUNRISE=lever_de_soleil SUNSET=coucher_de_soleil MAP=carte WORLD=monde CLOCK=horloge OCLOCK=heure
WATCH=montre HOURGLASS=sablier ALARM=réveil BELL=cloche SPEAKER=haut-parleur LOUDSPEAKER=haut-parleur MEGAPHONE=mégaphone ENVELOPE=enveloppe
LETTER=lettre MAIL=courrier PACKAGE=colis CHART=graphique BANKNOTE=billet DOLLAR=dollar EURO=euro COIN=pièce CREDIT=crédit CARD=carte
CHECK=coche MARK=marque CROSS=croix QUESTION=question EXCLAMATION=exclamation WARNING=attention NO=interdit ENTRY=entrée PROHIBITED=interdit
ARROW=flèche ARROWS=flèches CIRCLE=cercle SQUARE=carré TRIANGLE=triangle LARGE=grand SMALL=petit BUTTON=bouton SIGN=signe SYMBOL=symbole
FLAG=drapeau FLAGS=drapeaux CHEQUERED=à_damier PIRATE=pirate HUNDRED=cent POINTS=points ANGER=colère SPEECH=parole BUBBLE=bulle THOUGHT=pensée
ZZZ=zzz COLLISION=choc DASH=élan DIZZY=étourdi HOLE=trou BROKEN=brisé MENDING=réparé GROWING=grandit BEATING=bat TWO=deux REVOLVING=tournent
DECORATION=décoration EXCLAMATION=exclamation FACE-PALM=se_tape_le_front FACEPALMING=se_tape_le_front SHRUGGING=hausse_les_épaules SHRUG=hausse_les_épaules
BOWING=s'incline RUNNING=court WALKING=marche STANDING=debout KNEELING=à_genoux DANCING=danse DANCER=danseuse SWIMMING=nage SURFING=surf
CLIMBING=escalade BIKING=vélo LIFTING=haltères WEIGHTS=haltères JUGGLING=jongle MEDITATING=méditation LOTUS=lotus POSITION=position
COOK=cuisinier COOKING=cuisine FARMER=agriculteur TEACHER=enseignant STUDENT=étudiant DOCTOR=médecin HEALTH=santé WORKER=travailleur NURSE=infirmier
POLICE=police OFFICER=agent JUDGE=juge PILOT=pilote FIREFIGHTER=pompier ASTRONAUT=astronaute SCIENTIST=scientifique ARTIST=artiste SINGER=chanteur
MECHANIC=mécanicien TECHNOLOGIST=informaticien OFFICE=bureau CONSTRUCTION=chantier GUARD=garde DETECTIVE=détective PRINCE=prince PRINCESS=princesse
SUPERHERO=super-héros SUPERVILLAIN=super-méchant MAGE=mage FAIRY=fée VAMPIRE=vampire ZOMBIE=zombie GENIE=génie ELF=elfe MERMAID=sirène
PREGNANT=enceinte BREAST-FEEDING=allaite HEADSCARF=foulard TURBAN=turban VEIL=voile TUXEDO=smoking BRIDE=mariée GROOM=marié WHEELCHAIR=fauteuil_roulant
CANE=canne PROBING=d'aveugle DEAF=sourd BLOOD=sang SPIRAL=spirale SHAKING=tremble HEAD=tête HORIZONTALLY=non VERTICALLY=oui MALE=homme FEMALE=femme BUNNY=lapin EARS=oreilles""".split())

def fr_name(en):
    return " ".join(W.get(w, w.lower()) for w in en.split()).replace("_", " ")

SKIN = re.compile(r"1f3f[b-f]")
def cps(f): return [int(x, 16) for x in f.split("-")]
def char(f):
    c = cps(f)
    if len(c) == 1 and c[0] < 0x1F000: return chr(c[0]) + "️"
    if 0x20E3 in c: return chr(c[0]) + "️⃣"
    return "".join(chr(x) for x in c)

def en_name(f):
    c = cps(f)
    if len(c) == 2 and all(0x1F1E6 <= x <= 0x1F1FF for x in c):
        return "FLAG " + "".join(chr(x - 0x1F1E6 + 65) for x in c)
    if 0x20E3 in c:
        return "KEYCAP " + chr(c[0])
    parts = [unicodedata.name(chr(x), "") for x in c if x not in (0x200D, 0xFE0F, 0x20E3) and not 0xE0020 <= x <= 0xE007F]
    return " ".join(p for p in parts if p).replace("EMOJI MODIFIER FITZPATRICK", "").strip() or f

def in_(x, *rs): return any(a <= x <= b for a, b in rs)
def cat(f, en):
    c = cps(f); x = c[0]
    if (len(c) >= 2 and all(0x1F1E6 <= y <= 0x1F1FF for y in c[:2])) or x == 0x1F3F4 or x == 0x1F3F3 or x in (0x1F3C1, 0x1F6A9, 0x1F38C): return "drapeaux"
    if in_(x, (0x1F400, 0x1F43F), (0x1F980, 0x1F9AE), (0x1F32D, 0x1F37F), (0x1F4A7, 0x1F4A7), (0x1F950, 0x1F96F), (0x1F9C0, 0x1F9CB), (0x1FAD0, 0x1FADF), (0x1FAB0, 0x1FABF), (0x1F300, 0x1F32C), (0x2600, 0x2604), (0x1F490, 0x1F490), (0x2614, 0x2614), (0x26C4, 0x26C8), (0x2744, 0x2744), (0x1F54A, 0x1F54A), (0x1F577, 0x1F578), (0x1F43F, 0x1F43F), (0x2618, 0x2618), (0x1FAE8, 0x1FAE8)) and "FACE WITH" not in en:
        return "nature & nourriture"
    if in_(x, (0x1F645, 0x1F647), (0x1F64B, 0x1F64F), (0x1F926, 0x1F926)): return "gestes"
    if in_(x, (0x1F600, 0x1F644), (0x1F910, 0x1F917), (0x1F920, 0x1F925), (0x1F927, 0x1F92F), (0x1F970, 0x1F976), (0x1F978, 0x1F97A), (0x1FAE0, 0x1FAE5), (0x1FAE8, 0x1FAE8), (0x1F9D0, 0x1F9D0)): return "smileys"
    if "HEART" in en and not in_(x, (0x1F600, 0x1F64F), (0x1F970, 0x1F97F), (0x1F930, 0x1F93F)) and "FACE" not in en: return "cœurs"
    if x in (0x1F48B, 0x1F48C, 0x1F4AF, 0x1F4A2, 0x1F4A5, 0x1F4AB, 0x1F4A6, 0x1F4A8, 0x1F573, 0x1F4AC, 0x1F5E8, 0x1F5EF, 0x1F4AD, 0x1F4A4) or "FACE" in en and "CLOCK" not in en and "MASSAGE" not in en and not in_(x, (0x1F400, 0x1F43F)) or in_(x, (0x1F648, 0x1F64A), (0x1F479, 0x1F47A), (0x1F47B, 0x1F47D), (0x1F480, 0x1F480), (0x1F4A9, 0x1F4A9), (0x1F916, 0x1F916), (0x1F921, 0x1F921), (0x1F383, 0x1F383)) and x != 0x1F383:
        return "smileys"
    if in_(x, (0x1F440, 0x1F450), (0x1F466, 0x1F487), (0x1F4AA, 0x1F4AA), (0x1F574, 0x1F57A), (0x1F590, 0x1F596), (0x1F645, 0x1F64F), (0x1F6A3, 0x1F6A3), (0x1F6B4, 0x1F6B6), (0x1F6C0, 0x1F6C0), (0x1F6CC, 0x1F6CC), (0x1F90C, 0x1F90F), (0x1F918, 0x1F91F), (0x1F926, 0x1F926), (0x1F930, 0x1F93E), (0x1F977, 0x1F977), (0x1F9B0, 0x1F9B9), (0x1F9BB, 0x1F9BF), (0x1F9CD, 0x1F9DF), (0x1FAC0, 0x1FAC5), (0x1FAF0, 0x1FAF8), (0x261D, 0x261D), (0x26F7, 0x26F9), (0x270A, 0x270D), (0x1F3C2, 0x1F3C4), (0x1F3C7, 0x1F3C7), (0x1F3CA, 0x1F3CC), (0x1F46A, 0x1F46D), (0x1F48F, 0x1F491), (0x1F463, 0x1F463), (0x1F5E3, 0x1F5E3), (0x1FAC6, 0x1FAC8), (0x1F9D1, 0x1F9DF)):
        return "gestes"
    if in_(x, (0x1F680, 0x1F6FF), (0x1F3D4, 0x1F3F0), (0x1F5FA, 0x1F5FF), (0x26E9, 0x26FF), (0x2708, 0x2708), (0x1F30D, 0x1F310), (0x1F3CD, 0x1F3CE), (0x1F6E0, 0x1F6FF), (0x1F9ED, 0x1F9ED), (0x1F9F3, 0x1F9F3), (0x26F0, 0x26F5), (0x1F301, 0x1F301), (0x1F303, 0x1F309), (0x1F320, 0x1F320), (0x1F386, 0x1F387), (0x1F3A0, 0x1F3A2), (0x1F488, 0x1F488), (0x1F4BA, 0x1F4BA), (0x1F6DE, 0x1F6DF), (0x1F94C, 0x1F94C), (0x1F9BC, 0x1F9BD), (0x1FA7C, 0x1FA7C), (0x1FAA7, 0x1FAA7), (0x231A, 0x231B), (0x23F0, 0x23F3), (0x1F550, 0x1F567), (0x1F570, 0x1F570)) and not in_(x, (0x1F6AB, 0x1F6AD), (0x1F6AE, 0x1F6B3), (0x1F6B7, 0x1F6BF), (0x1F6C2, 0x1F6C5)):
        return "voyages"
    if in_(x, (0x1F380, 0x1F393), (0x1F396, 0x1F3CB), (0x1F3CF, 0x1F3D3), (0x1F93A, 0x1F94F), (0x26BD, 0x26BE), (0x1F9E9, 0x1F9E9), (0x1FA80, 0x1FA8F), (0x265F, 0x265F), (0x1F0CF, 0x1F0CF), (0x1F004, 0x1F004), (0x1F3AF, 0x1F3B4), (0x1F3AE, 0x1F3AE), (0x1F579, 0x1F579), (0x1F9F5, 0x1F9F6), (0x1FA70, 0x1FA73), (0x26F3, 0x26F3), (0x26F8, 0x26F8), (0x1F6F7, 0x1F6F7), (0x1F94A, 0x1F94B), (0x1F3BF, 0x1F3BF)):
        return "activités"
    if in_(x, (0x1F500, 0x1F53D), (0x2190, 0x21FF), (0x2194, 0x21AA), (0x2B05, 0x2B55), (0x1F170, 0x1F251), (0x3030, 0x3299), (0x1F7E0, 0x1F7F0), (0x25AA, 0x25FE), (0x2600, 0x26FF), (0x2700, 0x27BF), (0x2934, 0x2935), (0x00A9, 0x00AE), (0x203C, 0x2049), (0x2122, 0x2139), (0x23E9, 0x23FA), (0x24C2, 0x24C2), (0x1F4A0, 0x1F4A0), (0x1F4AF, 0x1F4AF), (0x1F4F3, 0x1F4F6), (0x1F6AB, 0x1F6AD), (0x1F6AE, 0x1F6B3), (0x1F6B7, 0x1F6BF), (0x1F6C2, 0x1F6C5), (0x1F549, 0x1F54E), (0x1F6D0, 0x1F6D0), (0x1FAAF, 0x1FAAF), (0x1F4DB, 0x1F4DB), (0x1F531, 0x1F531), (0x1F4B1, 0x1F4B2)) or 0x20E3 in c or x in (0x23, 0x2A) or 0x30 <= x <= 0x39:
        return "symboles"
    return "fête & objets"

ORDER = ["smileys", "gestes", "cœurs", "nature & nourriture", "activités", "voyages", "fête & objets", "symboles", "drapeaux"]
items = []
for f in sorted(U.glob("*.svg"), key=lambda p: cps(p.stem)):
    s = f.stem
    if SKIN.search(s): continue
    en = en_name(s)
    if en == s: continue
    c = cat(s, en)
    fr = OVR.get(s) or fr_name(en).capitalize()
    items.append({"ch": char(s), "file": s, "fr": fr, "en": en.capitalize(), "cat": c})
FIRST = list(OVR.keys())
def band(e):
    c = cps(e["file"]); x = c[0]
    if e["file"] == "1f1e9-1f1ff": return -1
    if e["file"] in FIRST: return FIRST.index(e["file"])
    if e["cat"] == "smileys":
        for i, (a, b) in enumerate([(0x1F600, 0x1F637), (0x1F641, 0x1F644), (0x1F910, 0x1F92F), (0x1F970, 0x1F97F), (0x1FAE0, 0x1FAEF), (0x1F638, 0x1F640), (0x1F648, 0x1F64A)]):
            if a <= x <= b: return 1000 + i
        return 2000
    return 1000
items.sort(key=lambda e: (ORDER.index(e["cat"]), band(e)))
# Emojis retirés du catalogue chakayen/univerwin (décision produit)
EXCLUDE = {"1f1ee-1f1f1", "2721", "1f52f", "1f48f", "1f491",
           "1f468-200d-2764-fe0f-200d-1f468", "1f468-200d-2764-fe0f-200d-1f48b-200d-1f468",
           "1f469-200d-2764-fe0f-200d-1f469", "1f469-200d-2764-fe0f-200d-1f48b-200d-1f469"}
items = [e for e in items if e["file"] not in EXCLUDE]
json.dump(items, open(OUTJ, "w"), ensure_ascii=False, separators=(",", ":"))
from collections import Counter
print(len(items), Counter(e["cat"] for e in items))
