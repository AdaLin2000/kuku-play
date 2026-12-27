/* Speak French, Spanish or Russian and the same pen draws it: every line is one thing the pen knows, and what it is called
   in those languages. * = the word may go on. Longest match wins. A paper that listens in one of them carries sc.lang. */
{
const WORDS = `cat|chat chats chatte chaton*|gato* gata gatas gatit*|кот кота коту котом коты котик* кошк* котен* котят*
dog|chien* chiot*|perro* perra* perrit*|собак* собач* пес пса псу щен*
fish|poisson*|pez peces pescado*|рыб*
bird|oiseau* pigeon*|pajaro* paloma*|птиц* птич* голуб*
bug|insecte* cafard* fourmi*|bicho* insecto* cucaracha* hormiga*|жук* насеком* таракан* муравь* муравеи
spider|araignee*|arana*|паук*
bee|abeille* guepe*|abeja* avispa*|пчел* оса осы осу
mosquito|moustique*|mosquito*|комар*
butterfly|papillon*|mariposa*|бабочк*
horse|cheval chevaux|caballo*|лошад* конь коня кони
cow|vache*|vaca vacas|корова коровы корову коров
pig|cochon*|cerdo* cerdit*|свин* поросен*
sheep|mouton*|oveja*|овца овцы овцу овец
rabbit|lapin*|conejo*|кролик* заяц заиц*
hamster|hamster*|hamster*|хомяк* хомяч*
mouse|souris rat rats|raton* rata ratas|мышь мыши мышк* крыс*
bear|ours ourson*|oso osos osit*|медвед* мишк*
lion|lion lions|leon leones|лев льва львы
tiger|tigre*|tigre*|тигр*
monkey|singe singes|mono monos|обезьян*
elephant|elephant*|elefante*|слон слона слоны слонов
fox|renard*|zorro*|лис лиса лису лисы лисиц*
wolf|loup loups|lobo lobos|волк*
frog|grenouille*|rana ranas|лягушк*
turtle|tortue*|tortuga*|черепах*
snake|serpent*|serpiente* culebra*|змея змеи змею
shark|requin*|tiburon*|акул*
whale|baleine*|ballena*|кит кита киты
dolphin|dauphin*|delfin*|дельфин*
penguin|manchot* pingouin*|pinguino*|пингвин*
duck|canard*|pato patos|утка утки утку
hen|poule poules coq|gallina* gallo|куриц* петух*
owl|hibou* chouette*|buho* lechuza*|сова совы сову
raccoon|raton|mapache*|енот*
dinosaur|dinosaure*|dinosaurio*|динозавр*
dragon|dragon dragons|dragon dragones|дракон*
unicorn|licorne*|unicornio*|единорог*
person|quelquun homme femme gens type mec fille garcon|alguien hombre mujer gente chico chica tipo|кто-то человек* люди людеи мужчин* женщин* парень парня девушк* мальчик* девочк*
friend|ami amis amie amies copain* copine* pote potes|amigo* amiga*|друг друга друзья друзеи подруг*
mom|maman mere|mama madre|мама маму мамы маме мамои
dad|papa pere|papa padre|папа папу папы папе папои
family|famille* frere* soeur* cousin* cousine* mari oncle tante|familia* hermano* hermana* primo* prima* marido esposa tio tia|семья семьи семью брат* сестр* муж мужа жена жену дядя тетя
grandma|grandmere mamie|abuela* abuelita*|бабушк*
grandpa|grandpere papi papy|abuelo abuelito|дедушк*
baby|bebe bebes|bebe bebes|малыш* ребен* младен*
boss|patron patronne chef chefe|jefe jefa jefes|босс* начальн* шеф*
teacher|professeur* prof profs|profesor* maestro* maestra*|учител* преподава*
doctor|medecin* docteur*|medico* doctor* doctora*|врач* доктор*
police|police policier* flic flics|policia*|полици* полицеи*
chef|cuisinier* cuisiniere*|cocinero* cocinera*|повар*
clock|retard heure heures reunion* horloge* reveil lundi vendredi|tarde hora horas reunion* reloj* alarma lunes viernes|опозда* поздно час часа часов встреч* будильник* совещан* понедельник пятниц*
run|courir couru courais cours court courant|correr corri corria corriendo corrio|бежа* бегу бегал* бежит побежа*
gym|gym muscu musculation|gimnasio gym|спортзал* качалк* тренировк*
phone|telephone* portable* appel* appele*|telefono* movil celular* llamada* llame llamo|телефон* звон* позвон*
laptop|ordinateur* ordi mail mails travail bureau travaille*|ordenador* computadora* portatil correo trabajo oficina trabajando|компьютер* ноутбук* почт* работа работу работе работал* офис*
bed|lit dormir dormi dors dort dormait sommeil fatigue fatiguee|cama dormir dormi dormido durmiendo duermo sueno cansado cansada|кровать кровати спать спал* сплю спит проспал* устал*
rain|pluie pleut pleuvait pleuvoir orage mouille*|lluvia llueve llovia llover tormenta mojado mojada|дождь дождя дожд* ливень промок*
sun|soleil chaud chaude chaleur ete|sol calor verano caliente|солнц* жар* лето летом
snow|neige* hiver froid|nieve* nevando invierno frio|снег* зима зимои холод*
car|voiture* conduire conduit conduis conduisait|coche* carro* auto conducir conduciendo|машин* авто автомобил*
taxi|taxi*|taxi*|такси
bus|bus autobus car|autobus* bus|автобус* маршрутк*
train|train trains metro tgv|tren trenes metro|поезд* метро электричк*
bike|velo velos bicyclette*|bici bicis bicicleta*|велосипед*
plane|avion* aeroport* vol voyage* vacances|avion* aeropuerto* vuelo viaje* vacaciones|самолет* аэропорт* реис отпуск*
boat|bateau* voilier*|barco* barca*|лодк* корабл* яхт*
rocket|fusee*|cohete*|ракет*
scooter|trottinette*|patinete*|самокат*
house|maison* appartement* appart chambre immeuble|casa casas piso apartamento* habitacion edificio|дом дома дому доме домои квартир* комнат*
door|porte portes|puerta*|двер*
key|cle cles clef clefs|llave llaves|ключ ключи ключа ключеи
window|fenetre*|ventana*|окно окна окне
sofa|canape*|sofa sofas|диван*
chair|chaise*|silla sillas|стул стула стулья
lamp|lampe* ampoule* lumiere|lampara* bombilla* luz|ламп* свет
money|argent payer paye payee euros loyer salaire cher billet*|dinero pagar pague pagado euros alquiler sueldo caro billete*|деньг* денег платит* заплат* зарплат* рубл* аренд*
book|livre* devoirs examen* ecole cours etudier|libro* deberes examen* escuela colegio clase estudiar|книг* экзамен* школ* урок* домашк* учеб*
heart|amour aime aimer coeur amoureux amoureuse saintvalentin|amor quiero corazon enamorado enamorada novio novia|любов* люблю любит сердц* влюб*
kiss|bisou* embrasse* embrasser|beso besos bese|поцелу* целова*
breakup|rupture quittee largue* divorce*|ruptura divorcio* rompimos|расста* развод* бросил
wedding|mariage* marie* epouse*|boda bodas casamos casar|свадьб* женит* замуж*
ghost|fantome* peur|fantasma* miedo|призрак* привиден* страшно
toilet|toilette* wc|bano inodoro vater|туалет* унитаз*
poop|caca merde|caca mierda|какашк* говно
shower|douche* bain baignoire|ducha* duche banarme|душ душе ванн*
cup|cafe cafes tasse* the verre eau|cafe cafes taza* te vaso agua|кофе чаи чашк* кружк* стакан* вода воду воды
pan|diner dejeuner repas cuisine cuisiner manger mange nourriture|cena comida cocina cocinar comer comi almuerzo|ужин* обед* готов* еда еду кухн* ел ела есть
pizza|pizza*|pizza*|пицц*
burger|burger* hamburger*|hamburguesa*|бургер* гамбургер*
fries|frite*|patatas papas|картошк* фри
noodles|nouille* pates ramen|fideos tallarines ramen|лапш* рамен
sushi|sushi*|sushi*|суши роллы
soup|soupe*|sopa sopas|суп супа борщ*
rice|riz|arroz|рис риса
bread|pain baguette*|pan|хлеб* батон*
croissant|croissant*|cruasan*|круассан*
cheese|fromage*|queso*|сыр сыра сыром
egg|oeuf*|huevo*|яицо яица яиц* яичниц*
chicken|poulet*|pollo*|курица курицу
steak|viande steak*|carne bistec filete*|мясо стеик*
salad|salade*|ensalada*|салат*
pancake|crepe*|tortitas|блин блины блинов
cake|gateau* anniversaire|pastel tarta cumpleanos|торт* день-рождения рождени* пирожн*
icecream|glace glaces|helado*|морожен*
cookie|biscuit* cookie*|galleta*|печень*
chocolate|chocolat*|chocolate*|шоколад*
candy|bonbon*|caramelo* dulces|конфет*
apple|pomme pommes|manzana*|яблок*
banana|banane*|platano* banana*|банан*
strawberry|fraise*|fresa*|клубник*
watermelon|pasteque*|sandia*|арбуз*
orange|orange*|naranja*|апельсин* мандарин*
lemon|citron*|limon*|лимон*
avocado|avocat*|aguacate*|авокадо
potato|patate*|patata*|картофел*
carrot|carotte*|zanahoria*|морков*
corn|mais|maiz|кукуруз*
mushroom|champignon*|seta setas champinon*|гриб гриба грибы грибов
bottle|bouteille* alcool ivre bourre vodka|botella* borracho borracha vodka resaca|бутылк* пьян* водк* напил*
beer|biere*|cerveza*|пиво пива
wine|vin vins|vino vinos|вино вина
milk|lait|leche|молок*
movie|film films cinema*|pelicula* cine|фильм* кино
tv|tele television serie series|tele television serie series|телевизор* сериал*
game|jeu jeux jouer joue|juego juegos jugar jugando|игра игры игру играл* играю
music|musique chanson*|musica cancion*|музык* песн* песню
sing|chanter chante chantait concert*|cantar canto cantando concierto*|пел пела петь пою концерт* караоке
dance|danse danser dansait|bailar baile bailando|танц*
guitar|guitare*|guitarra*|гитар*
piano|piano*|piano*|пианино
party|fete fetes soiree*|fiesta fiestas|вечеринк* праздник* тусовк*
gift|cadeau*|regalo*|подар*
balloon|ballon* montgolfiere|globo globos|шарик* воздушныи
christmas|noel|navidad|рождеств* елка елку елки
halloween|halloween citrouille*|halloween calabaza*|хэллоуин тыкв*
fireworks|artifice*|petardo* cohetes|феиерверк* салют*
football|foot football|futbol|футбол*
basketball|basket*|baloncesto|баскетбол*
tennis|tennis|tenis|теннис*
skiing|ski skier|esqui esquiar|лыж*
swim|nager nage piscine|nadar nadando piscina|плава* бассеин*
beach|plage*|playa playas|пляж*
sea|mer ocean vagues|mar oceano olas|море моря океан*
mountain|montagne* randonnee*|montana* senderismo|гора горы горах горы
camping|camping tente|acampar tienda|палатк* поход*
tree|arbre* foret*|arbol* bosque*|дерев* лес лесу
flower|fleur*|flor flores|цвет цветы цветок цветов
rose|rose roses|rosa rosas|роза розы розу
cactus|cactus|cactus|кактус*
leaf|feuille* automne|hoja hojas otono|лист листья осень осенью
moon|lune nuit minuit|luna noche medianoche|луна луну ночь ночью
star|etoile*|estrella*|звезд*
fire|feu incendie flammes|fuego incendio llamas|огонь пожар* костер
lightning|eclair eclairs foudre|rayo relampago*|молни* гроза грозу
rainbow|arcenciel|arcoiris|радуг*
umbrella|parapluie*|paraguas|зонт*
wind|vent|viento|ветер ветра
volcano|volcan*|volcan*|вулкан*
bag|sac sacs courses supermarche magasin*|bolsa* compras supermercado tienda*|сумк* пакет* магазин* покупк*
suitcase|valise* bagage*|maleta* equipaje|чемодан* багаж
package|colis paquet* livraison|paquete* envio|посылк* доставк* коробк*
shoe|chaussure* basket baskets|zapato* zapatilla*|туфл* обувь кроссовк* ботин*
sock|chaussette*|calcetin*|носок носки носков
dress|robe robes|vestido*|платье платья
shirt|chemise* vetement* linge|camisa* camiseta* ropa|рубашк* футболк* одежд*
jeans|pantalon* jean|pantalon* vaqueros|штаны джинс* брюк*
hat|chapeau* casquette*|sombrero* gorra*|шапк* шляп* кепк*
coat|manteau* veste*|abrigo* chaqueta*|пальто куртк*
glasses|lunettes|gafas lentes|очки очков
ring|bague*|anillo*|кольцо кольца
crown|couronne* roi reine|corona* rey reina|корон* король королев*
haircut|cheveux coiffeur* coiffure*|pelo peluqueria peluquero|волос* стрижк* парикмахер* подстриг*
lipstick|maquillage|maquillaje|помад* макияж*
tooth|dent dents dentiste*|diente* muela* dentista*|зуб зубы зуба зубнои стоматолог*
hospital|hopital ambulance|hospital ambulancia|больниц* скорая скорую
pill|medicament* malade grippe|medicina* pastilla* enfermo enferma gripe|лекарств* таблетк* заболел* болею
injection|vaccin* piqure*|vacuna* inyeccion*|укол* прививк* кровь
letter|lettre*|carta cartas|письмо письма
camera|photo photos appareil|foto fotos camara|фото фотк* камер*
wifi|wifi internet reseau|wifi internet red|интернет* ваифаи вай-фай
battery|batterie*|bateria*|зарядк* разряди* батаре*
fridge|frigo refrigerateur* glacon*|nevera* refrigerador* hielo|холодильник* лед льда
elevator|ascenseur*|ascensor*|лифт*
trash|poubelle* ordures|basura*|мусор* помоик*
broom|menage nettoyer|limpiar limpieza escoba|уборк* убира*
knife|couteau*|cuchillo*|нож ножа ножом
scissors|ciseaux|tijeras|ножниц*
hammer|marteau* reparer repare|martillo* reparar|молот* починил* ремонт*
map|carte perdu perdue|mapa perdido perdida|карта карту потерял* заблуд*
castle|chateau*|castillo*|замок замка
tower|tour paris eiffel|torre paris eiffel|башн* париж*
police|police gendarme*|policia*|полици*
robot|robot*|robot*|робот*
zombie|zombie* zombi*|zombi*|зомби
vampire|vampire*|vampiro*|вампир*
alien|extraterrestre*|extraterrestre* marciano*|инопланет*
wizard|sorcier* magie|mago magos magia|волшеб* колдун*
clown|clown*|payaso*|клоун*
skeleton|squelette* mort morte|esqueleto* muerto muerta|скелет* череп умер*
bomb|bombe* explosion explose*|bomba* explosion exploto|бомб* взорвал* взрыв*
diamond|diamant*|diamante*|бриллиант* алмаз*
trophy|gagne gagner coupe trophee*|gane ganamos ganar trofeo*|выигра* победил* побед* кубок
fight|bagarre* battu battus|pelea* pelear|драка драку подрал* дрались
knocked|renverse* casse cassee tombe tombee|tiro tumbo rompio roto rota|опрокинул* уронил разбил* сломал*
dropped|laisse-tomber echappe|cayo caido cayeron|упал* уронила
burnt|brule brulee brules|quemo queme quemada quemado|сгорел* сжег сожгла подгорел*
crying|pleure pleurer pleurait pleurs|llorar llorando lloro llore|плака* плачу плачет заплака*
angry|colere enerve enervee furieux|enfadado enfadada enojado enojada furioso|злои злая злюсь злит* разозли*
laughing|rire riait rigole rigoler|reir riendo rie|смея* смеюсь смешно`;
const norm = w => String(w).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’]/g, "'").replace(/[^\p{L}\p{N}'-]/gu, '');
const L = {fr: {is: new Map(), pre: []}, es: {is: new Map(), pre: []}, ru: {is: new Map(), pre: []}};
/* what the pen calls it, if the pen has it at all: a line that points nowhere is left out */
for (const row of WORDS.split('\n')) { const [en, ...rest] = row.split('|'); const to = [en, {icecream: 'icecream', skiing: 'ski', lamp: 'lamp'}[en]].find(x => x && Doodle.known(x)); if (!to) { (window.LINGOMISS = window.LINGOMISS || []).push(en); continue; }
  ['fr', 'es', 'ru'].forEach((k, i) => { for (const w of (rest[i] || '').split(' ')) { if (!w) continue; const star = w.endsWith('*'), n = norm(star ? w.slice(0, -1) : w); if (star) L[k].pre.push([n, to]); if (!L[k].is.has(n)) L[k].is.set(n, to); } }); }
for (const k in L) L[k].pre.sort((a, b) => b[0].length - a[0].length);
window.toPen = (word, lang) => { const D = L[lang]; if (!D) return ''; const n = norm(word); if (!n) return ''; const tries = [n, n.replace(/^(l|d|j|m|t|s|c|n|qu|jusqu|lorsqu)'/, ''), ...n.split(/['-]/).filter(x => x.length > 2)]; for (const t of tries) { const a = D.is.get(t) || (lang !== 'ru' && (D.is.get(t.replace(/s$/, '')) || D.is.get(t.replace(/es$/, '')))); if (a) return a; const p = D.pre.find(([s]) => s.length > 2 && t.startsWith(s)); if (p) return p[1]; } return ''; };
/* the languages you can pick, and how a phone calls them */
window.TALK = {en: ['English', 'en-US'], zh: ['Chinese', 'zh-CN'], fr: ['French', 'fr-FR'], es: ['Spanish', 'es-ES'], ru: ['Russian', 'ru-RU']};
const hear = Doodle.hear, known = Doodle.known; Doodle.known = (w, lang) => lang && L[lang] ? !!toPen(w, lang) : known(w);
Doodle.hear = (sc, w, all) => { if (!sc.lang || !L[sc.lang]) return hear(sc, w, all); const en = toPen(w, sc.lang); sc.lx = (sc.lx || '') + ' ' + w; if (en) return hear(sc, en); sc.heard = (sc.heard || 0) + 1; return isFamous(sc.lx) ? hear(sc, '', sc.lx) : false; };
}
