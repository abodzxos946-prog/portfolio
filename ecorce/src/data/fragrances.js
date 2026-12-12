// العطور العشرة — كل عطر برائحة وطابع وثيم بصري مختلف (خلفية/جسيمات/زخارف/زجاجة مرافقة).
// الصور إعادة استخدام موثّقة من مكتبة Pexels المحلية مع قصّات مختلفة (imgPos) — انظر IMAGE_MANIFEST.md
export const FRAGRANCES = [
  {
    id: 'jasmine-night', nameAr: 'ياسمين الليل الأبيض', nameLatin: 'Jasmin de Minuit', family: 'زهري ليلي', fit: 'سهرة ربيعية هادئة',
    notes: 'ندى الياسمين وزهر البرتقال · ياسمين سامي وزنبق ماء · مسك أبيض وعنبر ناعم',
    price: 380, image: 'images/collection/fleur-oranger.webp', imgPos: '50% 30%',
    theme: { from: '#12241a', to: '#3d5c46', particles: 'petals', decor: 'flowers', bottle: 'B', liquid: '#d9c27a' },
  },
  {
    id: 'oud-night', nameAr: 'عود الليل الأسود', nameLatin: 'Oud de Nuit Noire', family: 'شرقي عميق', fit: 'سهرة شتوية فاخرة',
    notes: 'هيل وزعفران · عود كمبودي وورد داكن · بخور وباتشولي وعنبر',
    price: 650, image: 'images/collection/oud-fume.webp', imgPos: '50% 50%',
    theme: { from: '#120a06', to: '#3d1c10', particles: 'sparkles', decor: 'moon', bottle: 'A', liquid: '#2a1409' },
  },
  {
    id: 'golden-desert', nameAr: 'رمال ذهب ملتهبة', nameLatin: "Sable d'Or", family: 'شرقي مشمس', fit: 'نهار صيفي صحراوي',
    notes: 'ليمون صحراوي وهيل · قرفة ناعمة وبخور خفيف · عنبر وصندل وفانيليا دافئة',
    price: 290, image: 'images/collection/vanille-fumee.webp', imgPos: '50% 40%',
    theme: { from: '#8a4d16', to: '#e0a44e', particles: 'sand', decor: 'dunes', bottle: 'B', liquid: '#d98a2b' },
  },
  {
    id: 'snow-forest', nameAr: 'غابة الثلج الصامتة', nameLatin: 'Forêt Enneigée', family: 'خشبي بارد', fit: 'صباح شتوي مثلج',
    notes: 'برغموت بارد وصنوبر مجمّد · أرز أطلسي وإكليل جبل · فيتيفر ومسك بارد',
    price: 430, image: 'images/collection/santal-noir.webp', imgPos: '50% 40%',
    theme: { from: '#33505e', to: '#9db8c4', particles: 'snow', decor: 'pines', bottle: 'A', liquid: '#24333a' },
  },
  {
    id: 'sea-citrus', nameAr: 'نسيم الحمضيات البحري', nameLatin: 'Brise Marine', family: 'حمضي بحري', fit: 'صباح صيفي منعش',
    notes: 'برغموت وليمون أخضر · نسيم ملحي وزهر برتقال · مسك نظيف وطحالب بحرية',
    price: 145, image: 'images/collection/mandarine-givre.webp', imgPos: '50% 50%',
    theme: { from: '#0b3d44', to: '#2b9aa8', particles: 'bubbles', decor: 'waves', bottle: 'B', liquid: '#7ac5bd' },
  },
  {
    id: 'taif-rose', nameAr: 'ورد الطائف الملكي', nameLatin: 'Rose de Taïf', family: 'ورد فاخر', fit: 'نهار ربيعي ومناسبات',
    notes: 'ليتشي وبرغموت وردي · ورد طائفي وفاوانيا · مسك وردي ولمسة عود',
    price: 580, image: 'atelier/wood.webp', imgPos: '50% 30%',
    theme: { from: '#5e122e', to: '#b34a6d', particles: 'petals', decor: 'flowers', bottle: 'A', liquid: '#4a1626' },
  },
  {
    id: 'vanilla-night', nameAr: 'فانيليا دفء الليل', nameLatin: 'Vanille de Minuit', family: 'حلو دافئ', fit: 'سهرة خريفية مريحة',
    notes: 'قرفة وهيل حلو · فانيليا مدغشقر وزهر برتقال · تونكا وخشب كشمير وعنبر',
    price: 340, image: 'images/collection/nuit-ambre.webp', imgPos: '50% 45%',
    theme: { from: '#1e0e05', to: '#7a3e14', particles: 'sparkles', decor: 'vanilla', bottle: 'B', liquid: '#a86a28' },
  },
  {
    id: 'smoked-leather', nameAr: 'جلد دخاني مهيب', nameLatin: 'Cuir Fumé', family: 'جلدي رسمي', fit: 'اجتماعات وسهرات رسمية',
    notes: 'بخور دخاني وفلفل أسود · جلد مدبوغ وسوسن · باتشولي وأرز وأمبروكسان',
    price: 510, image: 'images/detail/bottle-wood.webp', imgPos: '50% 35%',
    theme: { from: '#0d0d0f', to: '#3b2a1e', particles: 'sparkles', decor: 'leather', bottle: 'A', liquid: '#1c1210' },
  },
  {
    id: 'fig-morning', nameAr: 'صباح التين الأخضر', nameLatin: 'Figue Verte', family: 'أخضر صباحي', fit: 'صباح ربيعي حيوي',
    notes: 'ورق تين أخضر وراوند · تين أخضر وزهر برتقال · صندل أخضر ومسك نباتي',
    price: 190, image: 'images/collection/fleur-oranger.webp', imgPos: '50% 70%',
    theme: { from: '#16301c', to: '#5d8f57', particles: 'leaves', decor: 'leaves', bottle: 'B', liquid: '#8fb573' },
  },
  {
    id: 'white-musk', nameAr: 'مسك النقاء الأبيض', nameLatin: 'Musc Blanc', family: 'نظيف يومي', fit: 'يومي طوال العام',
    notes: 'ألدهيدات ناعمة وبرغموت · مسك أبيض وزنبق وادٍ · مسك قطني وعنبر شفاف',
    price: 90, image: 'images/bottle-fallback.webp', imgPos: '50% 50%',
    theme: { from: '#e9eef2', to: '#ffffff', particles: 'feathers', decor: 'feathers', bottle: 'A', liquid: '#d8d2c4', light: true },
  },
];

export const GALLERY = [
  { src: 'images/gallery/worn-1.webp', alt: 'صورة تحريرية من حملة لِحَاء' },
  { src: 'images/gallery/worn-2.webp', alt: 'صورة تحريرية من حملة لِحَاء' },
  { src: 'images/gallery/worn-3.webp', alt: 'صورة تحريرية من حملة لِحَاء' },
  { src: 'images/gallery/worn-4.webp', alt: 'صورة تحريرية من حملة لِحَاء' },
  { src: 'images/gallery/worn-5.webp', alt: 'صورة تحريرية من حملة لِحَاء' },
];
