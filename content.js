/* ============================================================
   מעדניית שם טוב — אתר הזמנות · תוכן דו-לשוני (עברית / English)
   כל התוכן כאן. לשינוי מחיר/שם/טקסט — עורכים כאן (או דרך ?admin).
   מבנה: window.SITE = { he:{...}, en:{...} }. המחירים מוגדרים פעם אחת
   (MENU) ומשותפים לשתי השפות — מתרגמים רק שם/יחידה/תיאור/תגית.
   אל תיגעו בקוד שבקבצים האחרים.
   ============================================================ */
(function(){
"use strict";

/* ---------- נתונים משותפים (לא מתורגמים) ---------- */
var SHARED = {
  whatsapp: "972542178860",
  whatsappDisplay: "054-2178860",
  phone: "079-6999148",
  email: "shemtov.deli@gmail.com",
  instagram: "https://www.instagram.com/shemtov.deli/",
  facebook: "https://www.facebook.com/shemtov.deli.haifa/"
};
var BRAND = {
  indigo:"#2C2E6E", cream:"#F8F4E9", red:"#C0552F", gold:"#BE9A42", teal:"#1E7E7E", ink:"#20223F",
  fontHead:"'Frank Ruhl Libre', 'Bona Nova', serif",
  fontBody:"'Assistant', 'Heebo', sans-serif",
  logo:"https://shemtov-deli.netlify.app/assets/logo.png", badatz:"https://shemtov-deli.netlify.app/assets/badatz.svg"
};
var DNUM = { minOrder:80, feeNear:30, feeFar:65, freeFrom:null, fridayLastDelivery:"13:30" };
var PHOTOS = { hero:"https://shemtov-deli.netlify.app/assets/photos/photo1.jpeg", about:"https://shemtov-deli.netlify.app/assets/photos/about-chalot-chamin.jpeg", store:"https://shemtov-deli.netlify.app/assets/photos/photo8.jpeg" };
var TRACKING = { metaPixelId:"", tiktokPixelId:"" };
var UPSELL = ["challa-shabbat","wine-amuka","marak-of","chamin-basar"];
var GALLERY = [
  "https://shemtov-deli.netlify.app/assets/gallery/g01.jpg","https://shemtov-deli.netlify.app/assets/gallery/g02.jpg","https://shemtov-deli.netlify.app/assets/gallery/g03.jpg","https://shemtov-deli.netlify.app/assets/gallery/g04.jpg",
  "https://shemtov-deli.netlify.app/assets/gallery/g05.jpg","https://shemtov-deli.netlify.app/assets/gallery/g06.jpg","https://shemtov-deli.netlify.app/assets/gallery/g07.jpg","https://shemtov-deli.netlify.app/assets/gallery/g08.jpg",
  "https://shemtov-deli.netlify.app/assets/gallery/g09.jpg","https://shemtov-deli.netlify.app/assets/gallery/g10.jpg","https://shemtov-deli.netlify.app/assets/gallery/g11.jpg","https://shemtov-deli.netlify.app/assets/gallery/g12.jpg",
  "https://shemtov-deli.netlify.app/assets/gallery/g13.jpg","https://shemtov-deli.netlify.app/assets/gallery/g14.jpg","https://shemtov-deli.netlify.app/assets/gallery/g15.jpg","https://shemtov-deli.netlify.app/assets/gallery/g16.jpg",
  "https://shemtov-deli.netlify.app/assets/gallery/g17.jpg","https://shemtov-deli.netlify.app/assets/gallery/g18.jpg","https://shemtov-deli.netlify.app/assets/gallery/g19.jpg","https://shemtov-deli.netlify.app/assets/gallery/g20.jpg"
];
var MAP = {
  lat:32.8030034, lng:34.9867505,
  waze:"https://ul.waze.com/ul?place=ChIJdV5MCCC7HRURS2xPmjita6o&ll=32.80300340%2C34.98675050&navigate=yes",
  gmaps:"https://www.google.com/maps/place/?q=place_id:ChIJdV5MCCC7HRURS2xPmjita6o"
};
var REVIEW_META = { rating:4.8, count:56, url:"https://www.google.com/maps/place/?q=place_id:ChIJdV5MCCC7HRURS2xPmjita6o" };
var GOOGLE_REVIEW = "https://www.google.com/maps/search/?api=1&query=%D7%9E%D7%A2%D7%93%D7%A0%D7%99%D7%99%D7%AA+%D7%A9%D7%9D+%D7%98%D7%95%D7%91+%D7%97%D7%99%D7%A4%D7%94";

/* ---------- חלוקה לפי יום (מזהים — משותף) ---------- */
var OCC_SHABBAT = [
  "salmon-kavush","hatzil-thina","hatzil-tahmitz","gezer-mayo","hamutzim","gefilte","regel",
  "challa-shabbat","challa-benonit","challa-vizhnitz","challa-metuka",
  "kugel-itriot","kugel-tapu","kugel-yerushalmi",
  "musht-hraime","ktzitzot-dag","livrak","shokayim","karey-of",
  "chamin-basar","chamin-tivoni","tzli","asado","mafrum","chalaschnitzel","majadra","pire","ugat-shmarim"
];
var OCC_WEEK = ["matias","hering","levivot-tapu","blintz-tapu","blintz-basar","marak-yerakot","salmon","schnitzel","goulash","couscous","sheuit"];
var BUNDLE_IDS = ["challa-shabbat","marak-of","kugel-yerushalmi","chamin-basar","matbucha","hatzil-thina","gezer-marokai"];
var MEAL_IDS = ["challa-shabbat","marak-of","kugel-yerushalmi","chamin-basar","matbucha","hatzil-thina","gezer-marokai"];

/* ---------- התפריט: מחיר/תמונה/מזהה מוגדרים פעם אחת ---------- */
/* name/unit/desc/tag בעברית כאן; האנגלית ב-TR למטה. */
var MENU = [
  { id:"new", title:"חדש אצלנו", items:[
    { id:"ale-gefen", name:"עלי גפן ממולאים", price:27, unit:"6 יח׳", desc:"בד״ץ בית יוסף", img:"ale-gefen" },
    { id:"salmon-kavush", name:"סלמון בכבישה ביתית", price:32, unit:"150 מ״ל · במגוון רטבים", desc:"החל מ-25 ₪ לפי הרוטב — שאלו אותנו", img:"salmon-kavush", tag:"טווח מחיר" },
    { id:"liker-lavi", name:"ליקר לביא", price:99, unit:"דובדבן / שוקולד מריר / פיסטוק", desc:"יחידה 99 ₪ · זוג 180 ₪", img:"liker-lavi" }
  ]},
  { id:"salads-s", title:"סלטים 150 מ״ל", items:[
    { id:"shug", name:"סחוג", price:17, img:null },
    { id:"limon-kavush", name:"לימון כבוש", price:17, img:"limon-kavush" },
    { id:"kaved", name:"כבד קצוץ", price:24, img:null },
    { id:"matias", name:"מטיאס הולנדי אמיתי", price:24, img:"matias", desc:"בשמן, עם בצל סגול, עלי דפנה ופלפל אנגלי" },
    { id:"hazeret", name:"החזרת של בוריס", price:17, img:"hazeret", desc:"חריף" },
    { id:"ribat-pilpel", name:"ריבת פלפלים חריפים", price:17, img:"ribat-pilpel" }
  ]},
  { id:"salads-l", title:"סלטים 270 מ״ל", items:[
    { id:"humus", name:"חומוס ברדיצ׳ב", price:19, img:null, pop:true },
    { id:"thina", name:"טחינה", price:19, img:null },
    { id:"thina-green", name:"טחינה ירוקה", price:21, img:null },
    { id:"matbucha", name:"מטבוחה", price:19, img:"matbucha", desc:"עגבניות, פלפלים קלויים, שום · פיקנטי", pop:true },
    { id:"hatzil-romani", name:"חציל רומני", price:24, img:null },
    { id:"hatzil-thina", name:"חציל בטחינה", price:23, img:"hatzil-thina" },
    { id:"hatzil-tahmitz", name:"חציל מטוגן בתחמיץ", price:22, img:"hatzil-tahmitz" },
    { id:"pilpel-kalui", name:"פלפל קלוי אדום / חריף", price:22, img:null },
    { id:"gezer-kusbara", name:"סלט גזר עם כוסברה", price:17, unit:"פיקנטי", img:"gezer-marokai" },
    { id:"gezer-marokai", name:"גזר מרוקאי", price:17, img:"gezer-marokai" },
    { id:"gezer-mayo", name:"גזר מגורד עם מיונז ושום", price:21, img:"gezer-mayo" },
    { id:"selek-marokai", name:"סלק מרוקאי", price:17, img:"selek-marokai" },
    { id:"selek-selery", name:"סלק עם סלרי ואגוזים", price:17, img:null },
    { id:"selek-mayo", name:"סלק מגורד עם מיונז ושזיפים", price:21, img:null },
    { id:"kruv-shamir", name:"סלט כרוב עם שמיר", price:17, img:null },
    { id:"coleslaw", name:"סלט קולסלאו", price:21, img:null },
    { id:"tapuah-mayo", name:"סלט תפו״א במיונז", price:22, img:null },
    { id:"beitzim", name:"סלט ביצים עם בצל מטוגן", price:23, img:null },
    { id:"kinoa", name:"קינואה עם עדשים שחורות", price:23, img:null },
    { id:"tabula", name:"סלט טאבולה", price:18, img:null },
    { id:"hamutzim", name:"חמוצי הבית", price:17, img:"hamutzim", desc:"סלרי, כרוב, גזר ופלפל חריף מוחמצים" },
    { id:"hering", name:"פילה הרינג אדום בשמן", price:11, unit:"100 גר׳", img:"hering" }
  ]},
  { id:"first", title:"ראשונות", items:[
    { id:"gefilte", name:"גפילטע פיש ביתי", price:28, unit:"זוג", img:"gefilte", pop:true },
    { id:"regel", name:"רגל קרושה", price:32, unit:"בשר בקר · 270 מ״ל", img:"regel-krusha" },
    { id:"varenikes-tapu", name:"ורניקס (כיסונים) תפו״א", price:28, unit:"8 יח׳", desc:"עם בצל מטוגן · טבעוני", img:"varenikes" },
    { id:"varenikes-basar", name:"ורניקס (כיסונים) בשר", price:29, unit:"8 יח׳", desc:"בתוספת בצל מטוגן", img:"varenikes" },
    { id:"pashtida-brokoli", name:"פשטידת ברוקולי", price:10, unit:"100 גר׳", img:null },
    { id:"levivot-tapu", name:"לביבות תפו״א, גזר, בצל וקישוא", price:7, unit:"יחידה · 4 יח׳ ב-24 ₪", img:"levivot" },
    { id:"levivot-kishu", name:"לביבות קישואים", price:26, unit:"4 יח׳", img:"levivot" },
    { id:"blintz-tapu", name:"בלינצ׳ס תפו״א", price:30, unit:"4 יח׳", img:"blintz" },
    { id:"blintz-basar", name:"בלינצ׳ס בשר", price:32, unit:"4 יח׳", img:"blintz" },
    { id:"blintz-kaved", name:"בלינצ׳ס במילוי כבד קצוץ", price:12, unit:"יחידה", img:"blintz" },
    { id:"memula-tivoni", name:"פלפל / כרוב / בצל / קישוא ממולא טבעוני", price:10, unit:"100 גר׳", img:"pilpel-memula" }
  ]},
  { id:"chalot", title:"חלות ולחמים", items:[
    { id:"lachmaniot", name:"לחמניות ויזניץ", price:7, unit:"יחידה · זוג 12 ₪", img:"lachmaniot" },
    { id:"challa-shabbat", name:"חלת סופ״ש", price:22, unit:"רגילה / קמח מלא / כוסמין", img:"challot", pop:true },
    { id:"challa-benonit", name:"חלה בינונית", price:14, img:"challot" },
    { id:"rogalach", name:"רוגלך גרליץ", price:33, img:null },
    { id:"challa-vizhnitz", name:"חלת ויזניץ", price:22, img:"challot" },
    { id:"challa-metuka", name:"חלה מתוקה", price:17, img:"challot" }
  ]},
  { id:"soups", title:"מרקים", items:[
    { id:"marak-of", name:"מרק עוף עם קניידלעך", price:38, unit:"מנה", img:"marak-of-kneidlach", pop:true },
    { id:"marak-yerakot", name:"מרק ירקות", price:30, unit:"חצי ליטר", img:"marak-yerakot" }
  ]},
  { id:"kugels", title:"קיגלים", items:[
    { id:"kugel-itriot", name:"קיגל אטריות מתוק", price:39, desc:"תפוחי עץ, צימוקים ואגוזי מלך", img:"kugel-itriot", pop:true },
    { id:"kugel-tapu", name:"קיגל תפו״א", price:36, desc:"תפוח אדמה ובצל", img:"kugel-tapu" },
    { id:"kugel-yerushalmi", name:"קיגל ירושלמי", price:36, desc:"מעט פיקנטי", img:"kugel-yerushalmi" }
  ]},
  { id:"mains", title:"מנות עיקריות", items:[
    { id:"salmon", name:"פילה סלמון", price:38, unit:"מנה", desc:"ברוטב חרדל דיז׳ון ודבש", img:"salmon", pop:true },
    { id:"musht-hraime", name:"פילה מושט ברוטב חריימה", price:33, unit:"מנה · פיקנטי", img:"musht-hraime" },
    { id:"musht-fried", name:"פילה מושט מטוגן", price:13.5, unit:"100 גר׳", img:"musht-fried" },
    { id:"ktzitzot-dag", name:"קציצות דג ברוטב חריימה", price:52, unit:"מנה · פיקנטי", img:"musht-hraime" },
    { id:"livrak", name:"פילה לברק ברוטב קארי ירוק וקרם קוקוס", price:45, img:"livrak" },
    { id:"kube", name:"מרק קובה סלק / חמוסטה בשרי", price:52, unit:"4 יח׳", img:null },
    { id:"schnitzel", name:"שניצל עוף", price:48, unit:"מנה זוגית · כ-350 גר׳", img:"schnitzel", pop:true },
    { id:"shokayim", name:"שוקיים בתנור ברוטב מתקתק", price:13, unit:"100 גר׳", img:"shokayim" },
    { id:"karey-of", name:"כרעי עוף עם תפו״א בתנור", price:50, unit:"מנה · בישול ארוך", img:"karey-of" },
    { id:"of-mukpatz", name:"עוף מוקפץ עם ירקות", price:12, unit:"100 גר׳", img:"of-mukpatz" },
    { id:"goulash", name:"תבשיל גולאש הונגרי", price:60, unit:"מנה", desc:"בשר בקר, תפו״א, גזר ורוטב עגבניות", img:"goulash" },
    { id:"chamin-basar", name:"חמין (טשולנט) עם בשר", price:39, unit:"500 גר׳", img:"chamin-basar", pop:true },
    { id:"chamin-tivoni", name:"חמין (טשולנט) טבעוני", price:33, unit:"500 גר׳", img:null },
    { id:"tzli", name:"צלי בקר ברוטב השף", price:26, unit:"100 גר׳", img:"tzli" },
    { id:"ktzitzot-bakar", name:"קציצות בקר ברוטב אדום", price:13, unit:"100 גר׳", desc:"שהילדים אוהבים", img:"ktzitzot-bakar" },
    { id:"asado", name:"קדירת אסאדו ביין", price:26, unit:"100 גר׳", img:null },
    { id:"kruv-memula", name:"כרוב ממולא בשרי", price:13.1, unit:"100 גר׳", img:"memula" },
    { id:"artishok", name:"ארטישוק ממולא בשר בקר", price:12.7, unit:"100 גר׳", img:null },
    { id:"burekas-basar", name:"בורקס בשר", price:15.5, unit:"100 גר׳", img:"burekas-basar" },
    { id:"mafrum", name:"מפרום", price:11, unit:"100 גר׳", img:"mafrum" },
    { id:"chalaschnitzel", name:"חלהשניצל", price:39, desc:"חלת ויזניץ עם שניצל, מטבוחה וחציל מטוגן · בשישי בלבד", img:null, tag:"שישי בלבד" }
  ]},
  { id:"sides", title:"תוספות 500 מ״ל", items:[
    { id:"orez-parsi", name:"אורז פרסי בעשבי תיבול", price:24, img:"orez" },
    { id:"orez-basmati", name:"אורז בסמטי לבן", price:17, img:"orez" },
    { id:"majadra", name:"מג׳דרה", price:24, img:"majadra" },
    { id:"couscous", name:"קוסקוס", price:19, img:"couscous" },
    { id:"sheuit", name:"שעועית ירוקה אפויה בתנור", price:19, img:"sheuit" },
    { id:"tapuah-tanur", name:"תפוח אדמה אפוי בתנור", price:19, img:"tapuah-tanur" },
    { id:"afuna", name:"אפונה מבושלת", price:23, img:"afuna" },
    { id:"antipasti", name:"ירקות אנטיפסטי", price:7, unit:"100 גר׳", img:"antipasti" },
    { id:"kusemet", name:"כוסמת עם בצל מטוגן", price:22, img:"kusemet" },
    { id:"pire", name:"פירה תפו״א ובטטה עם בצל מטוגן", price:24, img:"pire" },
    { id:"artishok-pit", name:"תבשיל ארטישוק עם פטריות", price:8.5, unit:"100 גר׳ · טבעוני", img:"artishok-pit" }
  ]},
  { id:"wines", title:"יינות 750 מ״ל · יקב אור הגנוז", items:[
    { id:"wine-amuka", name:"סדרת עמוקה", price:65, desc:"קברנה / מרלו / שיראז / חצי מתוק / גוורץ", img:"wine-amuka", tag:"בד״ץ העדה החרדית" },
    { id:"wine-marom", name:"סדרת מרום", price:99, desc:"קברנה / מרלו / פרנק / אילם / בלנד", img:"wine-amuka" },
    { id:"wine-port", name:"בסגנון פורט הר מירון", price:77, img:null },
    { id:"wine-harsinai", name:"הר סיני", price:129, img:"wine-harsinai", tag:"יין קינוח" }
  ]},
  { id:"desserts", title:"מנות אחרונות", items:[
    { id:"kinuah-shocolad", name:"ריבוע שוקולד אישי עשיר", price:24, unit:"פרווה", img:"kinuah-shocolad", pop:true },
    { id:"brownies", name:"בראוניס אישי", price:15, unit:"פרווה", img:"brownies" },
    { id:"ugat-shmarim", name:"עוגת בבקה שמרים", price:44, desc:"קקאו / קינמון · בשישי בלבד", img:"ugat-shmarim", tag:"שישי בלבד" }
  ]},
  { id:"shelf", title:"מהמדפים · לאפייה בבית", items:[
    { id:"jachnun", name:"ג׳חנון סמאנה", price:44, unit:"5 יח׳ · חלבי · קפוא", desc:"עבודת יד · להכניס לתנור ישר מהמקפיא", img:"jachnun" },
    { id:"kubane-zugit", name:"קובנה סמאנה זוגית", price:30, unit:"חלבי · קפוא", img:"kubane" },
    { id:"kubane-mishp", name:"קובנה סמאנה משפחתית", price:46, unit:"600 גר׳ · חלבי · קפוא", img:"kubane" }
  ]},
  { id:"drinks", title:"שתייה", items:[
    { id:"cola", name:"קוקה קולה פחית", price:10, img:"cola" },
    { id:"soda", name:"סודה", price:10, img:"soda" },
    { id:"sprite", name:"ספרייט", price:10, img:"cola" },
    { id:"cola-bottle", name:"קוקה קולה בקבוק", price:12, img:"cola" }
  ]}
];

/* ---------- תרגום התפריט לאנגלית (לפי מזהה) ---------- */
var CAT_EN = {
  "new":"New", "salads-s":"Salads · 150 ml", "salads-l":"Salads · 270 ml", "first":"Starters",
  "chalot":"Challah & Breads", "soups":"Soups", "kugels":"Kugels", "mains":"Main Courses",
  "sides":"Sides · 500 ml", "wines":"Wines · 750 ml · Or HaGanuz Winery", "desserts":"Desserts",
  "shelf":"From the Shelf · Bake at Home", "drinks":"Drinks"
};
var TR = {
  "ale-gefen":{name:"Stuffed Vine Leaves", unit:"6 pcs", desc:"Badatz Beit Yosef"},
  "salmon-kavush":{name:"House-Cured Salmon", unit:"150 ml · various sauces", desc:"From ₪25 depending on sauce — ask us", tag:"Price range"},
  "liker-lavi":{name:"Lavi Liqueur", unit:"Cherry / Dark Chocolate / Pistachio", desc:"Single ₪99 · Pair ₪180"},
  "shug":{name:"Schug (Yemenite hot sauce)"},
  "limon-kavush":{name:"Preserved Lemon"},
  "kaved":{name:"Chopped Liver"},
  "matias":{name:"Real Dutch Matjes Herring", desc:"In oil, with red onion, bay leaves and allspice"},
  "hazeret":{name:"Boris's Horseradish", desc:"Spicy"},
  "ribat-pilpel":{name:"Hot Pepper Jam"},
  "humus":{name:"Berditchev Hummus"},
  "thina":{name:"Tahini"},
  "thina-green":{name:"Green Tahini"},
  "matbucha":{name:"Matbucha", desc:"Tomatoes, roasted peppers, garlic · piquant"},
  "hatzil-romani":{name:"Romanian Eggplant"},
  "hatzil-thina":{name:"Eggplant in Tahini"},
  "hatzil-tahmitz":{name:"Fried Eggplant in Vinaigrette"},
  "pilpel-kalui":{name:"Roasted Red / Hot Pepper"},
  "gezer-kusbara":{name:"Carrot & Cilantro Salad", unit:"Piquant"},
  "gezer-marokai":{name:"Moroccan Carrots"},
  "gezer-mayo":{name:"Grated Carrot with Mayo & Garlic"},
  "selek-marokai":{name:"Moroccan Beets"},
  "selek-selery":{name:"Beets with Celery & Walnuts"},
  "selek-mayo":{name:"Grated Beets with Mayo & Prunes"},
  "kruv-shamir":{name:"Cabbage Salad with Dill"},
  "coleslaw":{name:"Coleslaw"},
  "tapuah-mayo":{name:"Potato Salad with Mayo"},
  "beitzim":{name:"Egg Salad with Fried Onion"},
  "kinoa":{name:"Quinoa with Black Lentils"},
  "tabula":{name:"Tabbouleh"},
  "hamutzim":{name:"House Pickles", desc:"Pickled celery, cabbage, carrot and hot pepper"},
  "hering":{name:"Red Herring Fillet in Oil", unit:"100 g"},
  "gefilte":{name:"Homemade Gefilte Fish", unit:"Pair"},
  "regel":{name:"Jellied Calf's Foot (Regel Krusha)", unit:"Beef · 270 ml"},
  "varenikes-tapu":{name:"Potato Varenikes (Dumplings)", unit:"8 pcs", desc:"With fried onion · vegan"},
  "varenikes-basar":{name:"Meat Varenikes (Dumplings)", unit:"8 pcs", desc:"With fried onion"},
  "pashtida-brokoli":{name:"Broccoli Quiche", unit:"100 g"},
  "levivot-tapu":{name:"Potato, Carrot, Onion & Zucchini Latkes", unit:"Each · 4 pcs for ₪24"},
  "levivot-kishu":{name:"Zucchini Latkes", unit:"4 pcs"},
  "blintz-tapu":{name:"Potato Blintzes", unit:"4 pcs"},
  "blintz-basar":{name:"Meat Blintzes", unit:"4 pcs"},
  "blintz-kaved":{name:"Chopped-Liver Blintzes", unit:"Each"},
  "memula-tivoni":{name:"Vegan Stuffed Pepper / Cabbage / Onion / Zucchini", unit:"100 g"},
  "lachmaniot":{name:"Vizhnitz Rolls", unit:"Each · Pair ₪12"},
  "challa-shabbat":{name:"Weekend Challah", unit:"Regular / Whole Wheat / Spelt"},
  "challa-benonit":{name:"Medium Challah"},
  "rogalach":{name:"Gerlitz Rugelach"},
  "challa-vizhnitz":{name:"Vizhnitz Challah"},
  "challa-metuka":{name:"Sweet Challah"},
  "marak-of":{name:"Chicken Soup with Kneidlach", unit:"Portion"},
  "marak-yerakot":{name:"Vegetable Soup", unit:"Half liter"},
  "kugel-itriot":{name:"Sweet Noodle Kugel", desc:"Apples, raisins and walnuts"},
  "kugel-tapu":{name:"Potato Kugel", desc:"Potato and onion"},
  "kugel-yerushalmi":{name:"Yerushalmi Kugel", desc:"Slightly piquant"},
  "salmon":{name:"Salmon Fillet", unit:"Portion", desc:"In Dijon mustard & honey sauce"},
  "musht-hraime":{name:"Tilapia Fillet in Chraimeh Sauce", unit:"Portion · piquant"},
  "musht-fried":{name:"Fried Tilapia Fillet", unit:"100 g"},
  "ktzitzot-dag":{name:"Fish Patties in Chraimeh Sauce", unit:"Portion · piquant"},
  "livrak":{name:"Sea Bass Fillet in Green Curry & Coconut Cream"},
  "kube":{name:"Kubeh Beet Soup / Meat Hamusta", unit:"4 pcs"},
  "schnitzel":{name:"Chicken Schnitzel", unit:"Double portion · approx. 350 g"},
  "shokayim":{name:"Oven-Baked Drumsticks in Sweet Sauce", unit:"100 g"},
  "karey-of":{name:"Oven-Baked Chicken Quarters with Potatoes", unit:"Portion · slow-cooked"},
  "of-mukpatz":{name:"Stir-Fried Chicken with Vegetables", unit:"100 g"},
  "goulash":{name:"Hungarian Goulash", unit:"Portion", desc:"Beef, potato, carrot and tomato sauce"},
  "chamin-basar":{name:"Cholent (Chamin) with Beef", unit:"500 g"},
  "chamin-tivoni":{name:"Vegan Cholent (Chamin)", unit:"500 g"},
  "tzli":{name:"Beef Roast in Chef's Sauce", unit:"100 g"},
  "ktzitzot-bakar":{name:"Beef Meatballs in Red Sauce", unit:"100 g", desc:"Kids love them"},
  "asado":{name:"Asado Pot Roast in Wine", unit:"100 g"},
  "kruv-memula":{name:"Meat-Stuffed Cabbage", unit:"100 g"},
  "artishok":{name:"Beef-Stuffed Artichoke", unit:"100 g"},
  "burekas-basar":{name:"Meat Bourekas", unit:"100 g"},
  "mafrum":{name:"Mafrum (stuffed potato)", unit:"100 g"},
  "chalaschnitzel":{name:"Challah-Schnitzel", desc:"Vizhnitz challah with schnitzel, matbucha and fried eggplant · Fridays only", tag:"Fridays only"},
  "orez-parsi":{name:"Persian Herbed Rice"},
  "orez-basmati":{name:"White Basmati Rice"},
  "majadra":{name:"Mujadara"},
  "couscous":{name:"Couscous"},
  "sheuit":{name:"Oven-Baked Green Beans"},
  "tapuah-tanur":{name:"Oven-Baked Potato"},
  "afuna":{name:"Stewed Peas"},
  "antipasti":{name:"Antipasti Vegetables", unit:"100 g"},
  "kusemet":{name:"Buckwheat with Fried Onion"},
  "pire":{name:"Potato & Sweet-Potato Mash with Fried Onion"},
  "artishok-pit":{name:"Artichoke & Mushroom Stew", unit:"100 g · vegan"},
  "wine-amuka":{name:"Amuka Series", desc:"Cabernet / Merlot / Shiraz / Semi-Sweet / Gewürz", tag:"Badatz Eda HaChareidit"},
  "wine-marom":{name:"Marom Series", desc:"Cabernet / Merlot / Franc / Elem / Blend"},
  "wine-port":{name:"Port-Style, Har Meron"},
  "wine-harsinai":{name:"Har Sinai", tag:"Dessert wine"},
  "kinuah-shocolad":{name:"Rich Personal Chocolate Square", unit:"Parve"},
  "brownies":{name:"Personal Brownie", unit:"Parve"},
  "ugat-shmarim":{name:"Babka Yeast Cake", desc:"Cocoa / Cinnamon · Fridays only", tag:"Fridays only"},
  "jachnun":{name:"Smana Jachnun", unit:"5 pcs · dairy · frozen", desc:"Handmade · bake straight from the freezer"},
  "kubane-zugit":{name:"Smana Kubaneh · for Two", unit:"Dairy · frozen"},
  "kubane-mishp":{name:"Smana Kubaneh · Family", unit:"600 g · dairy · frozen"},
  "cola":{name:"Coca-Cola Can"},
  "soda":{name:"Soda"},
  "sprite":{name:"Sprite"},
  "cola-bottle":{name:"Coca-Cola Bottle"}
};
function cloneMenu(){ return JSON.parse(JSON.stringify(MENU)); }
function menuEN(){
  return MENU.map(function(sec){
    return { id:sec.id, title:(CAT_EN[sec.id]||sec.title), items:sec.items.map(function(it){
      var t=TR[it.id]||{}, o={ id:it.id, price:it.price, img:it.img };
      if(it.pop) o.pop=it.pop;
      o.name = t.name || it.name;
      if(it.unit!=null) o.unit = (t.unit!=null? t.unit : it.unit);
      if(it.desc!=null) o.desc = (t.desc!=null? t.desc : it.desc);
      if(it.tag!=null)  o.tag  = (t.tag!=null ? t.tag  : it.tag);
      return o;
    })};
  });
}

/* ============================================================
   עברית
   ============================================================ */
var HE = {
  business: Object.assign({
    name:"מעדניית שם טוב", tagline:"אוכל ביתי יהודי · לכבוד שבת",
    address:"שדרות וודג׳ווד 1, חיפה", phoneExt:"שלוחה 2",
    kashrut:"כשר למהדרין · בד״ץ יורה דעה · הרב שלמה מחפוד",
    priceNote:"המחירים לאיסוף ולמשלוח · המעדנייה רשאית לעדכן מחירים ללא הודעה מוקדמת · ט.ל.ח"
  }, SHARED),
  brand: BRAND,
  delivery: Object.assign({
    zonesNear:["חיפה","נשר","טירת הכרמל"], zonesFar:["עתלית","רכסים","קריות"],
    farNote:"להזמנות לעתלית, רכסים והקריות — נאשר איתך טלפונית לאחר ההזמנה (היום מתקבל בעיקר בטלפון/וואטסאפ).",
    slotsPickup:{ "חמישי":["16:00","17:00","18:00","19:00","20:00"], "שישי":["09:00","10:00","11:00","12:00","13:00"] },
    slotsDelivery:{ "חמישי":["16:00–18:00","18:00–20:00"], "שישי":["09:00–11:00","11:00–13:30"] },
    note:"המחירים באתר הם מחירי משלוח ואיסוף עצמי. בישיבה במקום המחירים שונים."
  }, DNUM),
  value:{ woltLine:"כשמזמינים ישירות מאיתנו — נהנים ממחיר הוגן ומאוכל ביתי טרי, והקשר נשאר אישי.",
    clubTitle:"מועדון הלקוחות של שם טוב", clubBenefit:"הטבות והפתעות למצטרפים — בכפוף לתקנון המועדון.",
    clubCta:"להצטרפות — שלחו לנו 'מועדון' בוואטסאפ" },
  tracking: TRACKING, upsell: UPSELL,
  shabbatBundle:{ title:"סל שבת מוכן", sub:"כל השולחן בלחיצה אחת",
    desc:"חלה לשבת · מרק עוף · קוגל ירושלמי · חמין בשר · 3 סלטי בית",
    items: BUNDLE_IDS, img:"https://shemtov-deli.netlify.app/assets/photos/photo1.jpeg" },
  shabbatMeal:{ title:"ארוחת שבת — הכל כלול", sub:"הכול מוכן, בלי להתלבט — מחיר אחד לכל סועד",
    price:169, unit:"לסועד", img:"https://shemtov-deli.netlify.app/assets/menu/chamin-basar.jpg",
    includes:["חלה טרייה לשבת","מבחר סלטי בית","דג או מנה ראשונה","מרק עוף עם קניידלך","מנה עיקרית — עוף או בשר","קוגל ותוספת חמה","קינוח אישי"],
    minDiners:2, summary:"כולל חלה, סלטים, דג, מרק עוף, עיקרית, קוגל וקינוח — הכול לכל סועד",
    note:"בוחרים כמה סועדים — המחיר לכל סועד. לתיאום מדויק נחזור אליכם לאישור." },
  photos: PHOTOS,
  about:{ title:"נעים להכיר, מעדניית שם טוב", soul:"ע״ש רבי ישראל בעל שם טוב",
    text:"המעדנייה מציעה חוויה קולינרית כשרה למהדרין ללא פשרות: אוכל ביתי יוקרתי בעבודת יד, סלטים ברמה הגבוהה ביותר, וכמובן — הקוגל והחמין המפורסמים שלנו שהפכו לשם דבר בכרמל. אנחנו כאן כדי לספק לכם סל מלא, עשיר ואיכותי לסוף השבוע ולכל ימות השבוע: חלות ויז׳ניץ טריות מבני ברק, עוגות משובחות, פיצוחים, יינות, ואפילו תשמישי קדושה — הכול במקום אחד, באיכות מוקפדת ובטעם של בית.",
    offers:["אוכל מוכן לשבת","אוכל ביתי במהלך השבוע","ארוחות עסקיות במסעדה","קייטרינג לאירועים משפחתיים","אתר הזמנות אונליין","קבוצת וואטסאפ לעדכונים ומבצעים"],
    visitTitle:"בואו לבקר אותנו", visitText:"אפשר לאסוף מהחנות בחיפה או להזמין משלוח לאזור. נשמח לראותכם לכבוד שבת!" },
  services:[
    { title:"לכבוד שבת המלכה — אוכל מוכן לסוף השבוע", text:"השבתות שלכם עומדות להשתנות. במקום לעמוד שעות במטבח, אנחנו מציעים חווית אירוח ביתית, כשרה וטעימה למהדרין. מדי חמישי ושישי המעדנייה מתמלאת בניחוחות של בית — מהסלטים הטריים, דרך הקוגל החם והחמין המסורתי, ועד חלות ויז׳ניץ מבני ברק, יינות, עוגות ופיצוחים. כל מה שצריך לשולחן שבת מפואר, במקום אחד.", cta:"להזמנת אוכל לשבת", href:"#menu", img:"https://shemtov-deli.netlify.app/assets/photos/photo1.jpeg" },
    { title:"קייטרינג לאירועים", text:"חוגגים ציון דרך מרגש? אנחנו כאן כדי שהאורחים לא יפסיקו לדבר על האוכל. שירותי קייטרינג ברמה הגבוהה ביותר לאירועים משפחתיים — שבתות חתן, עליות לתורה, בר ובת מצווה, בריתות ומפגשים חגיגיים. התפריט נבנה בקפידה ובהתאמה אישית, בכשרות למהדרין ללא פשרות, חומרי גלם מובחרים והגשה אסתטית שמתאימה לאופי האירוע.", cta:"להזמנת אירוע — בוחרים תפריט ורואים מחיר", href:"events/", img:"https://shemtov-deli.netlify.app/assets/gallery/g19.jpg" },
    { title:"ארוחות עסקיות בלב הכרמל", text:"הפסקת הצהריים שלכם הולכת להיראות אחרת. בין אם אתם עובדי הייטק ובין אם תושבי האזור — מחכים לכם עם ישיבה נעימה במקום. הארוחה העסקית מציעה מנה עיקרית לבחירה, שתי תוספות חמות, סלט רענן ומטבל ביתי. אוכל אמיתי ומשביע, בקצב שמתאים ליום שלכם.", cta:"לפרטים ולהזמנת מקום", href:"wa:שלום! אשמח לפרטים על ארוחה עסקית במקום", img:"https://shemtov-deli.netlify.app/assets/gallery/g20.jpg" }
  ],
  whyus:[
    { t:"אוכל מוכן לשבת ברמת בוטיק", d:"תפריט עשיר, חגיגי וכשר למהדרין בעבודת יד — סוף שבוע רגוע וטעים." },
    { t:"קייטרינג לאירועים", d:"מענה קולינרי קפדני וחגיגי לאירועים משפחתיים, עם הגשה כשרה למהדרין." },
    { t:"אוכל ביתי למהלך השבוע", d:"מגוון תבשילים, סלטים ומנות ביתיות איכותיות ומזינות — חוסכים זמן בלי להתפשר על האיכות." },
    { t:"אתר הזמנות אונליין", d:"מערכת נוחה ומהירה להזמנת מנות המעדנייה ישירות מהנייד או המחשב." },
    { t:"ארוחות עסקיות במקום", d:"חוויית צהריים משביעה ואיכותית במסעדה — לעובדי הייטק, תושבי האזור וקהל רחב." },
    { t:"איסוף ומשלוח עד הבית", d:"איסוף עצמי מהחנות בחיפה או משלוח לאזור — כל חמישי ושישי." }
  ],
  club:{ heading:"להישאר מעודכנים — ולהצטרף למועדון", cards:[
    { kind:"wa", title:"קבוצת הוואטסאפ", sub:"חינם", points:["קבוצה שקטה — בלי ספאם","התפריט המעודכן לסופ״ש, כל שבוע","עדכונים ומבצעים ראשונים"], cta:"להצטרפות לקבוצה", wa:"שלום! אשמח להצטרף לקבוצת הוואטסאפ של שם טוב" },
    { kind:"loyalty", title:"מועדון הלקוחות", sub:"הטבות וצבירה", points:["הטבת הצטרפות למצטרפים חדשים","צבירת נקודות על כל קנייה (בישיבה או איסוף)","שעה שמחה והטבות לחברי המועדון","הכול לפי תקנון המועדון"], cta:"להצטרפות למועדון", joinUrl:"https://customer-profile.tabit.cloud/701B9F8B-C2D9-44C9-88F2-883ED41DBBB2/auth/login" }
  ]},
  reviews:{ rating:REVIEW_META.rating, count:REVIEW_META.count, url:REVIEW_META.url, list:[
    { name:"אביעד", text:"הזמנתי ברגע האחרון ארוחת צהריים מלאה ל-60 איש לאירוע עבודה. הרגיעו אותי, לקחו את ההזמנה יומיים לפני — והאוכל קטף המון תשבוחות. נראה שכל לביבה וכל סלט נעשו באופן אישי ומושקע מאוד. מאז אני קונה כמעט בכל סופ״ש. מומלץ מאוד!" },
    { name:"יעקב", text:"אני מזמין אצלם ורניקס תפו״א כל שבוע. המשפחה שלי נהנית. תודה רבה!" }
  ]},
  map: Object.assign({ hoursNote:"הזמנות בעיקר לחמישי ושישי · לתיאום בשאר הימים התקשרו 079-6999148" }, MAP),
  gallery: GALLERY, googleReview: GOOGLE_REVIEW,
  promos:[
    { title:"כל שולחן השבת במקום אחד", sub:"חלות, חמין, קיגלים, דגים ומרקים — טריים לכבוד שבת", cta:"להזמנה לשבת", go:"shabbat", img:"https://shemtov-deli.netlify.app/assets/menu/chamin-basar.jpg" },
    { title:"חדש אצלנו", sub:"עלי גפן ממולאים, סלמון בכבישה ביתית, ליקר לביא ועוד", cta:"לתפריט המלא", go:"menu", img:"https://shemtov-deli.netlify.app/assets/menu/salmon.jpg" },
    { title:"מצטרפים למועדון — ונהנים", sub:"הטבת הצטרפות, צבירת נקודות והטבות לחברי המועדון", cta:"להצטרפות", go:"club", img:"https://shemtov-deli.netlify.app/assets/menu/kugel-itriot.jpg" },
    { title:"קייטרינג לאירועים ושמחות", sub:"מנת אירוע מלאה מ-78 ₪ לסועד — בוחרים תפריט, רואים מחיר ומזמינים", cta:"להזמנת אירוע", go:"events", img:"https://shemtov-deli.netlify.app/assets/menu/karey-of.jpg" }
  ],
  occShabbat: OCC_SHABBAT, occWeek: OCC_WEEK,
  menu: cloneMenu(),

  /* ---- מחרוזות ממשק ---- */
  ui:{
    dir:"rtl",
    docTitle:"מעדניית שם טוב | הזמנות אונליין · אוכל ביתי לכבוד שבת · חיפה",
    heroH1:"אוכל ביתי <em>עם נשמה</em>",
    heroBand:"שד׳ וודג׳ווד 1, חיפה · משלוחים לחיפה, נשר, טירת הכרמל, עתלית, רכסים והקריות · איסוף עצמי מהחנות",
    minOrderWord:"מינימום הזמנה",
    heroSub:"אוכל שמוכן לכם מכל הלב — ניחוחות של בית, איכות של שף.",
    trust:["אוכל ביתי טרי","איסוף או משלוח","כל חמישי ושישי"],
    valuePill:"הזמנה ישירה — <b>מחיר הוגן ואוכל ביתי טרי</b>",
    waWord:"וואטסאפ", instaWord:"אינסטגרם", fbWord:"פייסבוק", googleRate:"דרגו אותנו בגוגל",
    deadline:"הזמנות לשבת — <b>חמישי ושישי</b> · משלוח אחרון בשישי יוצא עד <b>{last}</b>",
    bundleRib:"מוכן לשבת", itemsWord:"פריטים", bundleAdd:"הוספת הסל לעגלה",
    mealRib:"הכל כלול", mealAdd:"הוספה לעגלה", mealMinus:"פחות סועדים", mealPlus:"עוד סועדים",
    bestTitle:"הכי נמכרים", bestSub:"מה שאוהבים אצלנו", recommended:"מומלץ", addAria:"הוספת {name}",
    navStore:"ניווט לחנות",
    servicesEyebrow:"השירותים שלנו", servicesTitle:"מה אנחנו מכינים לכם",
    whyEyebrow:"למה אנחנו", whyTitle:"היתרונות של שם טוב",
    galleryEyebrow:"מהמטבח שלנו", galleryTitle:"גלריית טעימות", galleryAlt:"מנה ממעדניית שם טוב",
    reviewsCount:"ביקורות בגוגל", reviewsCta:"קראו את כל הביקורות בגוגל", reviewAria:"ביקורת {n}",
    mapEyebrow:"איפה אנחנו", mapTitle:"בואו לאסוף מהחנות", wazeBtn:"ניווט ב-Waze", gmapsBtn:"גוגל מפות",
    catAll:"הכל", occEyebrow:"התפריט שלנו", occTitle:"לכבוד שבת או לאמצע השבוע?",
    occShabbatLabel:"לכבוד שבת", occWeekLabel:"ימים א׳–ד׳",
    occNoteShabbat:"התפריט המלא לשולחן השבת — חלות, חמין, קיגלים, דגים ועוד",
    occNoteWeek:"אוכל ביתי טרי לאמצע השבוע, בלי מנות השבת הכבדות",
    phMark:"שם טוב", sold:"אזל", soldStock:"אזל מהמלאי",
    cartEmpty:"העגלה עדיין ריקה<br>בחרו מנות מהתפריט לכבוד שבת",
    upsellTitle:"שדרגו את ההזמנה — אולי תרצו גם?", upsellAdd:"הוספה · ",
    progressDone:"הגעתם למינימום ההזמנה למשלוח — אפשר להמשיך!",
    progressLeft:"עוד <b>{amt}</b> כדי להגיע למינימום ההזמנה למשלוח ({min})",
    sumSubtotal:"סכום ביניים", sumDelivery:"משלוח (משוער)", sumTotal:"סה״כ", checkoutGo:"המשך להזמנה",
    pickupWord:"איסוף עצמי", deliveryWord:"משלוח",
    modePickupMeta:"איסוף עצמי מ{addr} · ללא דמי משלוח",
    coTitle:"פרטי ההזמנה", coName:"שם מלא", coNamePh:"השם שלך", coPhone:"טלפון נייד", coPhonePh:"05x-xxxxxxx",
    coZone:"אזור משלוח", coAddr:"כתובת למשלוח", coAddrPh:"רחוב, מספר, קומה, דירה",
    coDay:"יום", coTime:"שעה", coNotes:"הערות (אופציונלי)", coNotesPh:"לדוגמה: בלי חריף, לתאם שעה...",
    payNote:"התשלום מתבצע בעת האיסוף/המשלוח (מזומן/אשראי), או בקישור תשלום מאובטח שנשלח אליך. אנחנו לא שומרים פרטי אשראי באתר.",
    coSend:"שליחת ההזמנה בוואטסאפ", coMail:"או שליחה במייל", coBack:"חזרה לעגלה",
    ordNew:"*הזמנה חדשה — מעדניית שם טוב*", ordDelivery:"סוג: משלוח 🛵", ordPickup:"סוג: איסוף עצמי 🏠",
    ordName:"שם: ", ordPhone:"טלפון: ", ordZone:"אזור: ", ordAddr:"כתובת: ", ordDay:"יום: ", ordTime:" | שעה: ",
    ordItems:"*הפריטים:*", ordSub:"סכום ביניים: ", ordShip:"משלוח: ", ordFarConfirm:" (יאושר טלפונית)",
    ordTotal:"*סה״כ לתשלום: {t}*", ordNotes:"הערות: ", ordSource:"(מקור: {s})",
    mailSubject:"הזמנה חדשה — מעדניית שם טוב ({name})",
    valNamePhone:"נא למלא שם וטלפון תקין", valDayTime:"נא לבחור יום ושעה", valZone:"נא לבחור אזור משלוח", valAddr:"נא למלא כתובת למשלוח",
    heroOrder:"הזמינו עכשיו", heroClub:"מועדון לקוחות", heroNav:"ניווט לחנות", heroAbout:"מי אנחנו",
    quicknav:[["להזמנה","#menu"],["סל שבת","#bundleWrap"],["הזמנת אירוע","events/"],["מועדון","#clubWrap"],["ביקורות","#reviewsWrap"],["אודות","#aboutWrap"],["גלריה","#galleryWrap"],["ניווט","#mapWrap"]],
    promoEyebrow:"מבצעים ועדכונים", promoCta:"לפרטים",
    pmDefaultDesc:"אוכל ביתי טרי במעדניית שם טוב, כשר למהדרין בד״ץ יורה דעה.", pmKosher:"כשר למהדרין · בד״ץ יורה דעה",
    pmAdd:"הוספה לעגלה", pmToCart:"לעגלה",
    designToDark:"כהה", designToMin:"מינימלי",
    botGreet:"שלום וברוך הבא למעדניית שם טוב! 🙏 אני כאן לכל שאלה — על ההזמנות, המשלוחים, הכשרות או התפריט. במה אפשר לעזור?",
    botChips:["מתי אפשר להזמין?","אזורי משלוח ומחיר","מה הכשרות?","איפה אתם?","מועדון לקוחות","קייטרינג לאירוע"],
    botDish:"כן! <b>{name}</b> — {price}. רוצה שאוסיף לעגלה? אפשר ללחוץ על המנה בתפריט לפרטים והוספה.",
    botWhen:"אנחנו מכינים בעיקר ל<b>שבת</b> — הזמנות לימי <b>חמישי ושישי</b>. איסוף בחמישי 16:00–20:00 ובשישי 09:00–13:00. משלוח אחרון בשישי יוצא עד <b>{last}</b>. לשאר הימים אפשר לתאם בטלפון {phone}.",
    botDelivery:"משלוחים ל<b>{near}</b> בעלות {feeNear}, ול<b>{far}</b> בעלות {feeFar}. מינימום הזמנה למשלוח: {min}. אפשר גם <b>איסוף עצמי</b> מהחנות בלי דמי משלוח.",
    botKosher:"הכול <b>כשר למהדרין · בד״ץ יורה דעה, הרב שלמה מחפוד</b>. 🕍",
    botWhere:"אנחנו ב<b>{addr}</b>. אפשר לנווט דרך כפתור הניווט באתר (Waze / גוגל מפות), או להתקשר {phone}.",
    botClub:"יש לנו <b>מועדון לקוחות</b> בחינם: קבוצת וואטסאפ שקטה עם התפריט השבועי, והטבות לחברי המועדון. אפשר להצטרף במקטע המועדון באתר.",
    botEvents:"בשמחה! אנחנו עושים <b>קייטרינג לאירועים</b> בכשרות למהדרין, בהתאמה אישית. נשמח לתאם — {wa} או בטלפון {phone}.",
    botBiz:"יש <b>ארוחות עסקיות</b> במקום: מנה עיקרית לבחירה, 2 תוספות חמות, סלט ומטבל. מוזמן לתאם — {wa}.",
    botPay:"התשלום בעת האיסוף/המשלוח (מזומן או אשראי), או בקישור תשלום מאובטח. אנחנו לא שומרים פרטי אשראי באתר.",
    botVegan:"יש לא מעט מנות טבעוניות ופרווה (ורניקס תפו״א, חמין טבעוני, ממולאים טבעוניים, תוספות ועוד). חפשו בתפריט או שאלו אותי על מנה מסוימת.",
    botThanks:"בשמחה רבה! שבת שלום ובתיאבון 😊",
    botHello:"שלום! 😊 שאל אותי על מועדי הזמנה, משלוחים, כשרות, מועדון או כל מנה בתפריט.",
    botFallback:"לא בטוח שהבנתי 🙂 אפשר לשאול אותי על <b>מועדי הזמנה</b>, <b>משלוחים ומחירים</b>, <b>כשרות</b>, <b>מועדון</b>, <b>קייטרינג</b> או על מנה מסוימת. ואם נוח לך — אפשר לדבר איתנו ישירות ב{wa}.",
    botWaText:"שלום! הגעתי מהאתר ויש לי שאלה",
    waHero:"שלום! אשמח להזמין ממעדניית שם טוב", waVisit:"שלום! אשמח לפרטים ולהזמנה"
  },

  /* ---- נגישות ---- */
  a11y:{
    openLabel:"תפריט נגישות", themeLabel:"החלפת עיצוב", langLabel:"Switch to English", langShort:"EN",
    skip:"דילוג לתוכן הראשי",
    menu:{ title:"נגישות", bigger:"הגדלת טקסט", smaller:"הקטנת טקסט", contrast:"ניגודיות גבוהה",
      links:"הדגשת קישורים", readable:"גופן קריא", stopMotion:"עצירת אנימציות", reset:"איפוס", statement:"הצהרת נגישות", close:"סגירה" },
    statement:{
      title:"הצהרת נגישות",
      updated:"עודכן בדצמבר 2026",
      body:[
        "מעדניית שם טוב רואה חשיבות רבה במתן שירות שוויוני לכלל הלקוחות, ופועלת להנגשת אתר ההזמנות לאנשים עם מוגבלות בהתאם לחוק שוויון זכויות לאנשים עם מוגבלות, התשנ״ח-1998, ולתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג-2013.",
        "האתר נבנה בשאיפה לעמוד בתקן הישראלי ת״י 5568 ברמת AA, המבוסס על הנחיות WCAG 2.0 של ארגון W3C.",
        "באתר מוטמע תפריט נגישות המאפשר: הגדלה והקטנה של גודל הטקסט, ניגודיות גבוהה, הדגשת קישורים, מעבר לגופן קריא ועצירת אנימציות. ההעדפות נשמרות בדפדפן בין הביקורים.",
        "האתר תומך בניווט מלא במקלדת, בסימון מוקד (פוקוס) נראה, בקישור דילוג לתוכן, ובמבנה כותרות ותיאורים לטקסט חלופי עבור קוראי מסך.",
        "למרות מאמצינו, ייתכן שחלקים מהאתר עדיין אינם נגישים במלואם. אם נתקלתם בקושי — נשמח שתפנו אלינו ונטפל בכך בהקדם."
      ],
      coordinatorTitle:"פנייה בנושא נגישות",
      coordinatorNote:"נתקלתם בבעיית נגישות או שיש לכם הצעה לשיפור? אנחנו כאן. אפשר לפנות אלינו בטלפון או בוואטסאפ ונחזור אליכם.",
      phoneLabel:"טלפון", waLabel:"וואטסאפ"
    }
  }
};

/* ============================================================
   English
   ============================================================ */
var EN = {
  business: Object.assign({
    name:"Shem Tov Deli", tagline:"Jewish home cooking · for Shabbat",
    address:"1 Wedgwood Blvd, Haifa", phoneExt:"ext. 2",
    kashrut:"Glatt kosher · Badatz Yoreh De'ah · Rabbi Shlomo Machfoud",
    priceNote:"Prices are for pickup and delivery · the deli may update prices without prior notice · E&OE"
  }, SHARED),
  brand: BRAND,
  delivery: Object.assign({
    zonesNear:["Haifa","Nesher","Tirat Carmel"], zonesFar:["Atlit","Rechasim","Krayot"],
    farNote:"For orders to Atlit, Rechasim and the Krayot — we'll confirm by phone after the order (currently taken mainly by phone / WhatsApp).",
    slotsPickup:{ "Thursday":["16:00","17:00","18:00","19:00","20:00"], "Friday":["09:00","10:00","11:00","12:00","13:00"] },
    slotsDelivery:{ "Thursday":["16:00–18:00","18:00–20:00"], "Friday":["09:00–11:00","11:00–13:30"] },
    note:"Website prices are pickup and delivery prices. Dine-in prices differ."
  }, DNUM),
  value:{ woltLine:"When you order directly from us — you enjoy a fair price, fresh home cooking, and a personal connection.",
    clubTitle:"Shem Tov Customer Club", clubBenefit:"Benefits and surprises for members — subject to club terms.",
    clubCta:"To join — send us 'club' on WhatsApp" },
  tracking: TRACKING, upsell: UPSELL,
  shabbatBundle:{ title:"Ready Shabbat Basket", sub:"The whole table in one click",
    desc:"Shabbat challah · chicken soup · Yerushalmi kugel · beef cholent · 3 house salads",
    items: BUNDLE_IDS, img:"https://shemtov-deli.netlify.app/assets/photos/photo1.jpeg" },
  shabbatMeal:{ title:"Shabbat Meal — All Inclusive", sub:"Everything ready, no deciding — one price per diner",
    price:169, unit:"per diner", img:"https://shemtov-deli.netlify.app/assets/menu/chamin-basar.jpg",
    includes:["Fresh Shabbat challah","A selection of house salads","Fish or a starter","Chicken soup with kneidlach","Main course — chicken or beef","Kugel and a hot side","Personal dessert"],
    minDiners:2, summary:"Includes challah, salads, fish, chicken soup, a main, kugel and dessert — all per diner",
    note:"Choose how many diners — the price is per diner. We'll call to confirm the exact details." },
  photos: PHOTOS,
  about:{ title:"Nice to meet you — Shem Tov Deli", soul:"Named after Rabbi Israel Baal Shem Tov",
    text:"The deli offers an uncompromising glatt-kosher culinary experience: premium handmade home cooking, salads of the highest level, and of course our famous kugel and cholent that have become a byword on the Carmel. We're here to give you a full, rich and high-quality basket for the weekend and for every day of the week: fresh Vizhnitz challahs from Bnei Brak, fine cakes, nuts, wines, and even Judaica — all in one place, carefully made and with the taste of home.",
    offers:["Ready-made Shabbat food","Home cooking through the week","Business lunches at the restaurant","Catering for family events","Online ordering website","A WhatsApp group for updates and deals"],
    visitTitle:"Come visit us", visitText:"You can pick up from the shop in Haifa or order delivery to the area. We'd love to see you for Shabbat!" },
  services:[
    { title:"For Shabbat the Queen — ready food for the weekend", text:"Your Shabbats are about to change. Instead of standing in the kitchen for hours, we offer a homey, glatt-kosher and delicious hosting experience. Every Thursday and Friday the deli fills with the aromas of home — from the fresh salads, through the warm kugel and traditional cholent, to Vizhnitz challahs from Bnei Brak, wines, cakes and nuts. Everything you need for a magnificent Shabbat table, in one place.", cta:"Order food for Shabbat", href:"#menu", img:"https://shemtov-deli.netlify.app/assets/photos/photo1.jpeg" },
    { title:"Catering for events", text:"Celebrating a moving milestone? We're here to make sure your guests can't stop talking about the food. Top-level catering for family events — sheva brachot, aliyot la-Torah, bar and bat mitzvahs, brit milahs and festive gatherings. The menu is built carefully and personally, with uncompromising glatt kashrut, select ingredients and elegant presentation to match the event.", cta:"Order an event — pick a menu and see the price", href:"events/", img:"https://shemtov-deli.netlify.app/assets/gallery/g19.jpg" },
    { title:"Business lunches in the heart of the Carmel", text:"Your lunch break is about to look different. Whether you're in high-tech or a local resident — a pleasant seat awaits you here. The business lunch offers a main course of your choice, two hot sides, a fresh salad and a house dip. Real, satisfying food, at a pace that suits your day.", cta:"Details and reservations", href:"wa:Hi! I'd like details about a business lunch at the restaurant", img:"https://shemtov-deli.netlify.app/assets/gallery/g20.jpg" }
  ],
  whyus:[
    { t:"Boutique-level Shabbat food", d:"A rich, festive, handmade glatt-kosher menu — a calm, tasty weekend." },
    { t:"Catering for events", d:"Meticulous, festive culinary service for family events, with glatt-kosher presentation." },
    { t:"Home cooking for the week", d:"A range of stews, salads and quality, nourishing home dishes — saving time without compromising on quality." },
    { t:"Online ordering website", d:"A convenient, fast system to order the deli's dishes straight from your phone or computer." },
    { t:"Business lunches on-site", d:"A satisfying, quality lunch experience at the restaurant — for high-tech workers, local residents and a wide audience." },
    { t:"Pickup and home delivery", d:"Self-pickup from the shop in Haifa or delivery to the area — every Thursday and Friday." }
  ],
  club:{ heading:"Stay updated — and join the club", cards:[
    { kind:"wa", title:"The WhatsApp group", sub:"Free", points:["A quiet group — no spam","The updated weekend menu, every week","Updates and deals first"], cta:"Join the group", wa:"Hi! I'd like to join the Shem Tov WhatsApp group" },
    { kind:"loyalty", title:"The Customer Club", sub:"Benefits & points", points:["A joining benefit for new members","Points on every purchase (dine-in or pickup)","Happy hour and benefits for club members","All subject to the club terms"], cta:"Join the club", joinUrl:"https://customer-profile.tabit.cloud/701B9F8B-C2D9-44C9-88F2-883ED41DBBB2/auth/login" }
  ]},
  reviews:{ rating:REVIEW_META.rating, count:REVIEW_META.count, url:REVIEW_META.url, list:[
    { name:"Aviad", text:"I ordered a full lunch for 60 people for a work event at the last minute. They calmed me down, took the order two days before — and the food drew endless praise. It looked like every latke and every salad was made personally and with great care. Since then I buy almost every weekend. Highly recommended!" },
    { name:"Yaakov", text:"I order potato varenikes from them every week. My family loves it. Thank you so much!" }
  ]},
  map: Object.assign({ hoursNote:"Orders mainly for Thursday and Friday · for other days call 079-6999148" }, MAP),
  gallery: GALLERY, googleReview: GOOGLE_REVIEW,
  promos:[
    { title:"The whole Shabbat table in one place", sub:"Challahs, cholent, kugels, fish and soups — fresh for Shabbat", cta:"Order for Shabbat", go:"shabbat", img:"https://shemtov-deli.netlify.app/assets/menu/chamin-basar.jpg" },
    { title:"New at the deli", sub:"Stuffed vine leaves, house-cured salmon, Lavi liqueur and more", cta:"See the full menu", go:"menu", img:"https://shemtov-deli.netlify.app/assets/menu/salmon.jpg" },
    { title:"Join the club — and enjoy", sub:"A joining benefit, points and member perks", cta:"Join", go:"club", img:"https://shemtov-deli.netlify.app/assets/menu/kugel-itriot.jpg" },
    { title:"Catering for events & celebrations", sub:"A full event plate from ₪78 per diner — pick a menu, see the price and order", cta:"Order an event", go:"events", img:"https://shemtov-deli.netlify.app/assets/menu/karey-of.jpg" }
  ],
  occShabbat: OCC_SHABBAT, occWeek: OCC_WEEK,
  menu: menuEN(),

  ui:{
    dir:"ltr",
    docTitle:"Shem Tov Deli | Online Orders · Jewish home cooking for Shabbat · Haifa",
    heroH1:"Home cooking <em>with soul</em>",
    heroBand:"1 Wedgwood Blvd, Haifa · Delivery to Haifa, Nesher, Tirat Carmel, Atlit, Rechasim and the Krayot · Self-pickup from the shop",
    minOrderWord:"Minimum order",
    heroSub:"Food made for you with all our heart — the aromas of home, the quality of a chef.",
    trust:["Fresh home cooking","Pickup or delivery","Every Thursday & Friday"],
    valuePill:"Order directly — <b>a fair price and fresh home cooking</b>",
    waWord:"WhatsApp", instaWord:"Instagram", fbWord:"Facebook", googleRate:"Rate us on Google",
    deadline:"Shabbat orders — <b>Thursday & Friday</b> · last Friday delivery leaves by <b>{last}</b>",
    bundleRib:"Ready for Shabbat", itemsWord:"items", bundleAdd:"Add the basket to cart",
    mealRib:"All inclusive", mealAdd:"Add to cart", mealMinus:"Fewer diners", mealPlus:"More diners",
    bestTitle:"Best sellers", bestSub:"What people love here", recommended:"Recommended", addAria:"Add {name}",
    navStore:"Navigate to the shop",
    servicesEyebrow:"Our services", servicesTitle:"What we make for you",
    whyEyebrow:"Why us", whyTitle:"The Shem Tov advantages",
    galleryEyebrow:"From our kitchen", galleryTitle:"A taste gallery", galleryAlt:"A dish from Shem Tov Deli",
    reviewsCount:"Google reviews", reviewsCta:"Read all the reviews on Google", reviewAria:"Review {n}",
    mapEyebrow:"Where we are", mapTitle:"Come pick up from the shop", wazeBtn:"Navigate with Waze", gmapsBtn:"Google Maps",
    catAll:"All", occEyebrow:"Our menu", occTitle:"For Shabbat or midweek?",
    occShabbatLabel:"For Shabbat", occWeekLabel:"Sun–Wed",
    occNoteShabbat:"The full menu for the Shabbat table — challahs, cholent, kugels, fish and more",
    occNoteWeek:"Fresh home cooking for midweek, without the heavy Shabbat dishes",
    phMark:"Shem Tov", sold:"Sold out", soldStock:"Out of stock",
    cartEmpty:"Your cart is still empty<br>Choose dishes from the Shabbat menu",
    upsellTitle:"Upgrade your order — maybe you'd also like?", upsellAdd:"Add · ",
    progressDone:"You've reached the delivery minimum — you can continue!",
    progressLeft:"<b>{amt}</b> more to reach the delivery minimum ({min})",
    sumSubtotal:"Subtotal", sumDelivery:"Delivery (estimated)", sumTotal:"Total", checkoutGo:"Continue to order",
    pickupWord:"Self-pickup", deliveryWord:"Delivery",
    modePickupMeta:"Self-pickup from {addr} · no delivery fee",
    coTitle:"Order details", coName:"Full name", coNamePh:"Your name", coPhone:"Mobile phone", coPhonePh:"05x-xxxxxxx",
    coZone:"Delivery area", coAddr:"Delivery address", coAddrPh:"Street, number, floor, apartment",
    coDay:"Day", coTime:"Time", coNotes:"Notes (optional)", coNotesPh:"e.g. no spicy, coordinate a time...",
    payNote:"Payment is made on pickup / delivery (cash / card), or via a secure payment link sent to you. We do not store card details on the site.",
    coSend:"Send the order on WhatsApp", coMail:"Or send by email", coBack:"Back to cart",
    ordNew:"*New order — Shem Tov Deli*", ordDelivery:"Type: Delivery 🛵", ordPickup:"Type: Self-pickup 🏠",
    ordName:"Name: ", ordPhone:"Phone: ", ordZone:"Area: ", ordAddr:"Address: ", ordDay:"Day: ", ordTime:" | Time: ",
    ordItems:"*Items:*", ordSub:"Subtotal: ", ordShip:"Delivery: ", ordFarConfirm:" (to be confirmed by phone)",
    ordTotal:"*Total to pay: {t}*", ordNotes:"Notes: ", ordSource:"(source: {s})",
    mailSubject:"New order — Shem Tov Deli ({name})",
    valNamePhone:"Please enter a name and a valid phone", valDayTime:"Please choose a day and time", valZone:"Please choose a delivery area", valAddr:"Please enter a delivery address",
    heroOrder:"Order now", heroClub:"Customer club", heroNav:"Navigate to the shop", heroAbout:"About us",
    quicknav:[["Order","#menu"],["Shabbat basket","#bundleWrap"],["Order an event","events/"],["Club","#clubWrap"],["Reviews","#reviewsWrap"],["About","#aboutWrap"],["Gallery","#galleryWrap"],["Navigate","#mapWrap"]],
    promoEyebrow:"Deals & updates", promoCta:"Details",
    pmDefaultDesc:"Fresh home cooking at Shem Tov Deli, glatt kosher Badatz Yoreh De'ah.", pmKosher:"Glatt kosher · Badatz Yoreh De'ah",
    pmAdd:"Add to cart", pmToCart:"To cart",
    designToDark:"Dark", designToMin:"Minimal",
    botGreet:"Hello and welcome to Shem Tov Deli! 🙏 I'm here for any question — about orders, delivery, kashrut or the menu. How can I help?",
    botChips:["When can I order?","Delivery areas & price","What's the kashrut?","Where are you?","Customer club","Catering for an event"],
    botDish:"Yes! <b>{name}</b> — {price}. Want me to add it to the cart? You can tap the dish in the menu for details and to add it.",
    botWhen:"We cook mainly for <b>Shabbat</b> — orders for <b>Thursday & Friday</b>. Pickup Thursday 16:00–20:00 and Friday 09:00–13:00. The last Friday delivery leaves by <b>{last}</b>. For other days you can coordinate by phone {phone}.",
    botDelivery:"Deliveries to <b>{near}</b> for {feeNear}, and to <b>{far}</b> for {feeFar}. Delivery minimum: {min}. You can also <b>self-pickup</b> from the shop with no delivery fee.",
    botKosher:"Everything is <b>glatt kosher · Badatz Yoreh De'ah, Rabbi Shlomo Machfoud</b>. 🕍",
    botWhere:"We're at <b>{addr}</b>. You can navigate via the navigation button on the site (Waze / Google Maps), or call {phone}.",
    botClub:"We have a free <b>customer club</b>: a quiet WhatsApp group with the weekly menu, and perks for club members. You can join in the club section on the site.",
    botEvents:"Gladly! We do <b>catering for events</b> with glatt kashrut, tailored to you. We'd love to coordinate — {wa} or by phone {phone}.",
    botBiz:"There are <b>business lunches</b> on-site: a main course of choice, 2 hot sides, a salad and a dip. Feel free to coordinate — {wa}.",
    botPay:"Payment is on pickup / delivery (cash or card), or via a secure payment link. We do not store card details on the site.",
    botVegan:"There are quite a few vegan and parve dishes (potato varenikes, vegan cholent, vegan stuffed vegetables, sides and more). Search the menu or ask me about a specific dish.",
    botThanks:"My pleasure! Shabbat shalom and bon appétit 😊",
    botHello:"Hi! 😊 Ask me about order times, delivery, kashrut, the club or any dish on the menu.",
    botFallback:"I'm not sure I understood 🙂 You can ask me about <b>order times</b>, <b>delivery & prices</b>, <b>kashrut</b>, <b>the club</b>, <b>catering</b> or a specific dish. And if it's easier — you can talk to us directly on {wa}.",
    botWaText:"Hi! I came from the website and I have a question",
    waHero:"Hi! I'd like to order from Shem Tov Deli", waVisit:"Hi! I'd like details and to place an order"
  },

  a11y:{
    openLabel:"Accessibility menu", themeLabel:"Toggle design", langLabel:"מעבר לעברית", langShort:"עב",
    skip:"Skip to main content",
    menu:{ title:"Accessibility", bigger:"Larger text", smaller:"Smaller text", contrast:"High contrast",
      links:"Highlight links", readable:"Readable font", stopMotion:"Stop motion", reset:"Reset", statement:"Accessibility statement", close:"Close" },
    statement:{
      title:"Accessibility statement",
      updated:"Updated December 2026",
      body:[
        "Shem Tov Deli places great importance on providing equal service to all customers, and works to make its ordering website accessible to people with disabilities in accordance with Israel's Equal Rights for Persons with Disabilities Law, 5758-1998, and the Equal Rights for Persons with Disabilities Regulations (Service Accessibility Adjustments), 5773-2013.",
        "The site was built aiming to meet Israeli Standard SI 5568 at Level AA, based on the W3C's WCAG 2.0 guidelines.",
        "The site includes an accessibility menu that allows: increasing and decreasing text size, high contrast, highlighting links, switching to a readable font and stopping animations. Preferences are saved in the browser between visits.",
        "The site supports full keyboard navigation, a visible focus indicator, a skip-to-content link, and a heading structure with alternative text for screen readers.",
        "Despite our efforts, some parts of the site may not yet be fully accessible. If you run into a difficulty — please contact us and we'll address it promptly."
      ],
      coordinatorTitle:"Accessibility contact",
      coordinatorNote:"Ran into an accessibility issue or have a suggestion for improvement? We're here. You can reach us by phone or WhatsApp and we'll get back to you.",
      phoneLabel:"Phone", waLabel:"WhatsApp"
    }
  }
};

window.SITE = { he: HE, en: EN };
})();
