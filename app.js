import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const API_BASE = 'https://api.truestexpress.smrestaurant.com';
const THEME_STORAGE_KEY = 'te_form_theme';
const TELEGRAM_THEME_PROPERTIES = [
  '--tg-bg',
  '--tg-text',
  '--tg-hint',
  '--tg-link',
  '--tg-button',
  '--tg-button-text',
  '--bg',
  '--text',
  '--text-light',
  '--card-bg',
  '--border',
];

let themeMode = 'system';
try {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') themeMode = savedTheme;
} catch {}

// ═════════════════════════════════════════════════════════════════════════════════════
// TELEGRAM BOOTSTRAP + THEME
// ═════════════════════════════════════════════════════════════════════════════════════
const tg = window.Telegram?.WebApp;
if (tg) {
  try {
    tg.ready();
    tg.expand();
  } catch {}
}

/** Apply Telegram's theme by default, while allowing an explicit light/dark choice. */
function applyTheme() {
  const root = document.documentElement;
  const systemTheme = tg?.colorScheme ||
    (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const activeTheme = themeMode === 'system' ? systemTheme : themeMode;
  root.dataset.theme = activeTheme;

  if (themeMode === 'system' && tg?.themeParams) {
    const p = tg.themeParams;
    const set = (name, val) => { if (val) root.style.setProperty(name, val); };
    set('--tg-bg', p.bg_color);
    set('--tg-text', p.text_color);
    set('--tg-hint', p.hint_color);
    set('--tg-link', p.link_color);
    set('--tg-button', p.button_color);
    set('--tg-button-text', p.button_text_color);
    set('--bg', p.bg_color);
    set('--text', p.text_color);
    set('--text-light', p.hint_color);
    set('--card-bg', p.bg_color);
    set('--border', activeTheme === 'dark' ? '#35423c' : '#e5ece8');
  } else {
    TELEGRAM_THEME_PROPERTIES.forEach((property) => root.style.removeProperty(property));
  }

  root.style.setProperty('--mb-height', '0px');

  const styles = getComputedStyle(root);
  const buttonColor = styles.getPropertyValue('--tg-button').trim();
  const buttonTextColor = styles.getPropertyValue('--tg-button-text').trim();
  try {
    tg?.MainButton?.setColor(buttonColor);
    tg?.MainButton?.setTextColor(buttonTextColor);
  } catch {}

  // Header / background color — only supported in Telegram WebApp >= 6.2.
  // On older clients (e.g. v6.0) these are no-ops; our CSS variables handle theming.
  const tgVersion = (tg?.version || '').split('.').map(Number);
  const supportsNativeColors = tgVersion.length >= 2 &&
    (tgVersion[0] > 6 || (tgVersion[0] === 6 && tgVersion[1] >= 2));
  if (supportsNativeColors) {
    try { tg.setHeaderColor(styles.getPropertyValue('--bg').trim()); } catch {}
    try { tg.setBackgroundColor(styles.getPropertyValue('--bg').trim()); } catch {}
  }
}

if (tg) {
  try {
    tg.onEvent('themeChanged', () => {
      applyTheme();
      updateThemeToggle();
    });
  } catch {}
  // applyTheme() is invoked later, after I18N/t/currentLang are defined (below).
}

// ═════════════════════════════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═════════════════════════════════════════════════════════════════════════════════════
const I18N = {
  en: {
    fastDelivery: 'Fast delivery',
    hiName: 'Hi {name} 👋',
    newOrder: 'New order',
    sendParcel: 'Send a parcel anywhere in Ethiopia',
    receiver: 'Receiver',
    whoReceives: 'Who receives the package?',
    fullName: 'Full name',
    namePlaceholder: 'Enter full name',
    phoneNumber: 'Phone number',
    phonePlaceholder: 'Enter phone number',
    deliveryAddress: 'Delivery address',
    deliveryAddressPlaceholder: 'Enter receiver delivery address',
    receiverAddressHint: "Enter the receiver's precise destination address, not your pickup. Trust Express can use it to calculate delivery distance and price.",
    receiverLocationMethod: 'How will you provide the receiver location?',
    receiverWillShare: 'Receiver will share later',
    receiverWillShareHint: 'We will ask the receiver to send their location through @truest_et_bot.',
    senderChooseMap: 'I will choose on the map',
    senderChooseMapHint: 'Select the receiver’s pin now.',
    chooseReceiverMap: 'Choose receiver location on map',
    receiverMapSelected: 'Receiver location selected',
    receiverMapNotSelected: 'Choose the receiver’s pin on the map to continue.',
    receiverMapAddressHint: 'Optional: add a street address or landmark.',
    receiverAddressLookup: 'Finding the address for this pin…',
    receiverAddressLookupFailed: 'Location saved, but we could not find a street address. You can enter it manually.',
    mapPickerTitle: 'Select receiver location',
    mapPickerHint: 'Tap the map or drag the pin to the receiver’s exact location.',
    mapConfirm: 'Use this location',
    mapCancel: 'Cancel',
    errReceiverLocation: 'Select the receiver’s location on the map, or choose that the receiver will share it later.',
    package: 'Package',
    whatsInside: "What's inside the box?",
    description: 'Description',
    descriptionPlaceholder: 'Describe the parcel contents',
    weight: 'Weight',
    weightPlaceholder: 'Weight in kg',
    pickupLocation: 'Pickup location',
    whereCollect: 'Where should we collect it?',
    optional: 'Optional',
    shareLocation: '📍 Share location',
    locationNotShared: "Not shared — we'll use your saved address",
    or: 'or',
    typeAddress: 'Type pickup address',
    addressPlaceholder: 'Enter pickup address',
    photoOfItem: 'Photo of item',
    helpsCouriers: 'Helps couriers identify it',
    tapToAdd: 'Tap to add a photo',
    fileHint: 'JPG, PNG • Max 5 MB',
    payment: 'Payment',
    whoPays: 'Who pays the delivery fee?',
    iPay: 'I pay',
    payOnDelivery: 'Pay on delivery',
    receiverPays: 'Receiver pays',
    collectAtDropoff: 'Collect at drop-off',
    encryptedSecure: 'Your details are encrypted & secure',
    stepReceiver: 'Receiver',
    stepPackage: 'Package',
    stepLocation: 'Location',
    stepPhoto: 'Photo',
    stepPayment: 'Payment',
    stepOptions: 'Options',
    stepCounter: 'Step {current} of {total}',
    next: 'Next',
    back: 'Back',
    phoneHint: 'If the receiver has not started the bot, call or invite them by SMS to open it and tap Start.',
    joinBot: 'Open @truest_et_bot',
    callReceiver: 'Call receiver',
    inviteBySms: 'Invite by SMS',
    shareInTelegram: 'Share in Telegram',
    inviteCopied: 'Invitation copied. Open Messages, choose the receiver, and paste it.',
    smsUnavailable: 'Sharing is not available. Copy this invitation and send it from your messaging app.',
    smsInviteMessage: 'Trust Express: You are the receiver for a delivery. Join our Telegram bot @truest_et_bot to receive your delivery location and order updates: https://t.me/truest_et_bot. Tap Start to register.',
    addItem: 'Add another item',
    itemName: 'Item name',
    itemNamePlaceholder: 'e.g. Shoes',
    itemWeight: 'Weight (optional)',
    itemWeightPlaceholder: 'kg',
    removeItem: 'Remove item',
    orderCreated: 'Order created!',
    parcelOnWay: 'Trust Express will call you or assign a delivery driver.',
    tracking: 'Tracking',
    fee: 'Fee',
    copyTracking: 'Copy tracking number',
    createOrder: 'Create order',
    creating: 'Creating…',
    close: 'Close',
    notInTelegram: 'This form only works inside Telegram. Open the bot and tap "New order".',
    chooseLanguage: 'Choose language',
    confirmOrderTitle: 'Confirm your order',
    confirmOrderText: 'Trust Express will call you or automatically assign a delivery driver.',
    confirmOrderScan: 'For fraud prevention, only the assigned driver should scan this order. The tracking system should verify the driver and tell you who scanned it and when.',
    confirmOrderUpdates: 'For Telegram updates, the receiver must open @truest_et_bot and tap Start. If they have not, call them and ask them to register.',
    supportContact: 'Questions? Contact Trust Express',
    cancel: 'Cancel',
    confirmCreate: 'Confirm and create order',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    getting: '⏳ Getting…',
    reshareLocation: '📍 Re-share',
    retryLocation: '📍 Retry',
    gettingLocation: 'Getting your location…',
    uploading: '⏳ Uploading photo…',
    uploaded: '✅ Photo uploaded',
    uploadFailed: '⚠️ Photo upload failed — order can still be created',
    copiedToast: '✓ Copied to clipboard',
    errName: 'Receiver name must be at least 2 characters',
    errPhone: 'Enter a valid Ethiopian phone number',
    errDeliveryAddress: 'Enter the receiver delivery address',
    errPickupLocation: 'Share your pickup location or enter its address',
    errItem: 'Enter a name for each package item (at least 2 characters)',
    errWeight: 'Each entered weight must be between 0.01 and 5000 kg; total weight cannot exceed 5000 kg',
    errItemsLong: 'The combined item names are too long. Shorten the descriptions and try again.',
    errGeneric: 'Failed to create order',
  },
  am: {
    fastDelivery: 'ፈጣን ማድረስ',
    hiName: 'ሰላም {name} 👋',
    newOrder: 'አዲስ ትዕዛዝ',
    sendParcel: 'በኢትዮጵያ ውስጥ በማንኛውም ቦታ ፓርሴል ይላኩ',
    receiver: 'ተቀባይ',
    whoReceives: 'ፓርሴሉን ማን ይቀበላል?',
    fullName: 'ሙሉ ስም',
    namePlaceholder: 'ሙሉ ስም ያስገቡ',
    phoneNumber: 'የስልክ ቁጥር',
    phonePlaceholder: 'የስልክ ቁጥር ያስገቡ',
    deliveryAddress: 'የማድረሻ አድራሻ',
    deliveryAddressPlaceholder: 'የተቀባዩን የማድረሻ አድራሻ ያስገቡ',
    receiverAddressHint: 'የተቀባዩን ትክክለኛ መድረሻ ያስገቡ፤ ይህ ከመውሰጃ ቦታዎ የተለየ ነው። የርቀትና የማድረሻ ዋጋ ለማስላት ይረዳል።',
    receiverLocationMethod: 'የተቀባዩን ቦታ እንዴት ያስገባሉ?',
    receiverWillShare: 'ተቀባዩ በኋላ ያጋራል',
    receiverWillShareHint: 'ተቀባዩ ቦታውን በ @truest_et_bot እንዲልክ እንጠይቀዋለን።',
    senderChooseMap: 'በካርታ ላይ እመርጣለሁ',
    senderChooseMapHint: 'የተቀባዩን ቦታ አሁን ይምረጡ።',
    chooseReceiverMap: 'የተቀባዩን ቦታ በካርታ ላይ ይምረጡ',
    receiverMapSelected: 'የተቀባዩ ቦታ ተመርጧል',
    receiverMapNotSelected: 'ለመቀጠል የተቀባዩን ቦታ በካርታ ላይ ይምረጡ።',
    receiverMapAddressHint: 'አማራጭ፦ የመንገድ አድራሻ ወይም ምልክት ያክሉ።',
    receiverAddressLookup: 'የዚህን ቦታ አድራሻ በመፈለግ ላይ…',
    receiverAddressLookupFailed: 'ቦታው ተቀምጧል፣ ግን አድራሻውን ማግኘት አልተቻለም። እራስዎ ማስገባት ይችላሉ።',
    mapPickerTitle: 'የተቀባዩን ቦታ ይምረጡ',
    mapPickerHint: 'ካርታውን ይንኩ ወይም ምልክቱን ወደ ትክክለኛው ቦታ ይጎትቱ።',
    mapConfirm: 'ይህን ቦታ ተጠቀም',
    mapCancel: 'ይቅር',
    errReceiverLocation: 'በካርታ ላይ ቦታ ይምረጡ ወይም ተቀባዩ በኋላ እንዲያጋራ ይምረጡ።',
    joinBot: 'ክፈት @truest_et_bot',
    callReceiver: 'ተቀባዩን ደውል',
    inviteBySms: 'በSMS ጋብዝ',
    shareInTelegram: 'በቴሌግራም አጋራ',
    inviteCopied: 'ግብዣው ተቀድቷል። Messages ከፍተው ተቀባዩን ይምረጡና ይለጥፉ።',
    smsUnavailable: 'ማጋራት አይቻልም። ይህን ግብዣ ቀድተው በመልዕክት መተግበሪያ ይላኩ።',
    smsInviteMessage: 'ትረስት ኤክስፕረስ፦ የመላኪያ ትዕዛዝ ተቀባይ ነዎት። የትዕዛዝ ዝማኔና የማድረሻ ቦታ ለማግኘት @truest_et_bot ይቀላቀሉ፦ https://t.me/truest_et_bot። Start በመጫን ይመዝገቡ።',
    addItem: 'ሌላ እቃ ጨምር',
    itemName: 'የእቃ ስም',
    itemNamePlaceholder: 'ለምሳሌ ጫማ',
    itemWeight: 'ክብደት (አማራጭ)',
    itemWeightPlaceholder: 'ኪ.ግ',
    removeItem: 'እቃውን አስወግድ',
    package: 'ፓኬጅ',
    whatsInside: 'በሳጥኑ ውስጥ ምን አለ?',
    description: 'መግለጫ',
    descriptionPlaceholder: 'የፓርሴሉን ይዘት ይግለጹ',
    weight: 'ክብደት',
    weightPlaceholder: 'ክብደት በኪ.ግ',
    pickupLocation: 'የመውሰጃ ቦታ',
    whereCollect: 'የት እንወስደው?',
    optional: 'አማራጭ',
    shareLocation: '📍 ቦታ አጋራ',
    locationNotShared: 'አልተጋራም — ያስቀመጡትን አድራሻ እንጠቀማለን',
    or: 'ወይም',
    typeAddress: 'የመውሰጃ አድራሻ ይተይቡ',
    addressPlaceholder: 'የመውሰጃ አድራሻ ያስገቡ',
    photoOfItem: 'የእቃው ፎቶ',
    helpsCouriers: 'ሹፌሮች እንዲለዩት ይረዳል',
    tapToAdd: 'ፎቶ ለመጨመር ይንኩ',
    fileHint: 'JPG, PNG • ከ5 MB በታች',
    payment: 'ክፍያ',
    whoPays: 'የማድረሻ ክፍያውን ማን ይከፍላል?',
    iPay: 'እኔ እከፍላለሁ',
    payOnDelivery: 'በማድረሻ ጊዜ ይክፈሉ',
    receiverPays: 'ተቀባዩ ይከፍላል',
    collectAtDropoff: 'በማድረሻ ቦታ ይሰበሰባል',
    encryptedSecure: 'ዝርዝሮችዎ በምስጢር የተጠበቁ ናቸው',
    stepReceiver: 'ተቀባይ',
    stepPackage: 'ፓኬጅ',
    stepLocation: 'ቦታ',
    stepPhoto: 'ፎቶ',
    stepPayment: 'ክፍሊት',
    stepOptions: 'ተጨማሪ',
    stepCounter: 'ደረጃ {current} ከ {total}',
    next: 'ቀጣይ',
    back: 'ተመለስ',
    phoneHint: 'ተቀባዩ ቦቱን ካልጀመረ በስልክ ወይም በSMS ጋብዘው Start እንዲጫን ይጠይቁ።',
    orderCreated: 'ትዕዛዝ ተፈጥሯል!',
    parcelOnWay: 'ትረስት ኤክስፕረስ ይደውልልዎታል ወይም የማድረሻ ሹፌር ይመድባል።',
    tracking: 'ክትትል',
    fee: 'ክፍያ',
    copyTracking: 'የክትትል ቁጥር ቅዳ',
    createOrder: 'ትዕዛዝ ፍጠር',
    creating: 'በመፍጠር ላይ…',
    close: 'ዝጋ',
    notInTelegram: 'ይህ ቅጽ የሚሰራው በቴሌግራም ውስጥ ብቻ ነው። ቦቱን ከፍተው \"አዲስ ትዕዛዝ\" ይጫኑ።',
    chooseLanguage: 'ቋንቋ ይምረጡ',
    confirmOrderTitle: 'ትዕዛዝዎን ያረጋግጡ',
    confirmOrderText: 'ትረስት ኤክስፕረስ ይደውልልዎታል ወይም የማድረሻ ሹፌር በራስ-ሰር ይመድባል።',
    confirmOrderScan: 'ማጭበርበርን ለመከላከል የተመደበው ሹፌር ብቻ ትዕዛዙን መቃኘት አለበት። ስርዓቱ ሹፌሩን አረጋግጦ ማን እንደቃኘውና መቼ እንደተቃኘ ማሳወቅ አለበት።',
    confirmOrderUpdates: 'የቴሌግራም ዝማኔ ለማግኘት ተቀባዩ @truest_et_bot ከፍቶ Start መጫን አለበት። ካልተመዘገበ ደውለው ይጠይቁ።',
    supportContact: 'ጥያቄ አለዎት? ትረስት ኤክስፕረስን ያግኙ',
    cancel: 'ይቅር',
    confirmCreate: 'አረጋግጥ እና ትዕዛዝ ፍጠር',
    switchToLight: 'ወደ ብርሃን ሁነታ ቀይር',
    switchToDark: 'ወደ ጨለማ ሁነታ ቀይር',
    getting: '⏳ በማግኘት ላይ…',
    reshareLocation: '📍 እንደገና አጋራ',
    retryLocation: '📍 እንደገና ሞክር',
    gettingLocation: 'ቦታዎን በማግኘት ላይ…',
    uploading: '⏳ ፎቶ በመጫን ላይ…',
    uploaded: '✅ ፎቶ ተጭኗል',
    uploadFailed: '⚠️ ፎቶ መጫን አልተሳካም — ትዕዛዙ ያለ ፎቶ ሊፈጠር ይችላል',
    copiedToast: '✓ ወደ ቅንጥብ ሰሌዳ ተቀድቷል',
    errName: 'የተቀባዩ ስም ቢያንስ 2 ፊደሎች መሆን አለበት',
    errPhone: 'ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ',
    errDeliveryAddress: 'የተቀባዩን የማድረሻ አድራሻ ያስገቡ',
    errPickupLocation: 'የመውሰጃ ቦታዎን ያጋሩ ወይም አድራሻውን ያስገቡ',
    errItem: 'ለእያንዳንዱ እቃ ስም ያስገቡ (ቢያንስ 2 ፊደሎች)',
    errWeight: 'የእያንዳንዱ ክብደት ከ0.01 እስከ 5000 ኪ.ግ መሆን አለበት፤ ድምሩም ከ5000 ኪ.ግ መብለጥ የለበትም',
    errItemsLong: 'የእቃዎቹ ስሞች በጣም ረጅም ናቸው። አጭር አድርገው እንደገና ይሞክሩ።',
    errGeneric: 'ትዕዛዝ መፍጠር አልተቻለም',
  },
  om: {
    fastDelivery: 'Saffisa ariifachiisaa',
    hiName: 'Akkam {name} 👋',
    newOrder: 'Ajaja Haaraa',
    sendParcel: 'Itoophiyaa keessatti bakka kamiyyuu erga',
    receiver: 'Fudhatamaa',
    whoReceives: 'Paakeejii eenyu fudhata?',
    fullName: 'Maqaa guutuu',
    namePlaceholder: 'Maqaa guutuu galchi',
    phoneNumber: 'Lakkoofsa bilbilaa',
    phonePlaceholder: 'Lakkoofsa bilbilaa galchi',
    deliveryAddress: 'Teessoo geessuu',
    deliveryAddressPlaceholder: 'Teessoo fudhatamaa galchi',
    receiverAddressHint: 'Teessoo dhumaa fudhatamaa sirrii galchi; kun bakka fudhatama kee irraa adda. Fageenyaa fi gatii geessuu shallaguuf gargaara.',
    receiverLocationMethod: 'Bakka fudhatamaa akkamitti galchita?',
    receiverWillShare: 'Fudhatamaan booda qooda',
    receiverWillShareHint: 'Fudhatamaan bakka isaa @truest_et_bot irratti akka ergu gaafanna.',
    senderChooseMap: 'Ani kaartaa irratti filadha',
    senderChooseMapHint: 'Bakka fudhatamaa amma filadhu.',
    chooseReceiverMap: 'Bakka fudhatamaa kaartaa irratti filadhu',
    receiverMapSelected: 'Bakka fudhatamaa filatameera',
    receiverMapNotSelected: 'Itti fufuuf bakka fudhatamaa kaartaa irratti filadhu.',
    receiverMapAddressHint: 'Filannoo: teessoo daandii ykn mallattoo dabali.',
    receiverAddressLookup: 'Teessoo bakka kanaa barbaadaa jira…',
    receiverAddressLookupFailed: 'Bakki kuufameera, garuu teessoo argachuu hin dandeenye. Ati ofii keetiin galchuu dandeessa.',
    mapPickerTitle: 'Bakka fudhatamaa filadhu',
    mapPickerHint: 'Kaartaa tuqi ykn mallattoo bakka sirrii irratti harkisi.',
    mapConfirm: 'Bakka kana fayyadami',
    mapCancel: 'Dhiisi',
    errReceiverLocation: 'Bakka fudhatamaa kaartaa irratti filadhu ykn fudhatamaan booda akka qoodu filadhu.',
    joinBot: 'Bani @truest_et_bot',
    callReceiver: 'Fudhatamaa bilbili',
    inviteBySms: 'SMSn affeeri',
    shareInTelegram: 'Telegram irratti qoodi',
    inviteCopied: 'Affeerraan waraabameera. Ergaa bani, fudhataa filadhu, maxxansi.',
    smsUnavailable: 'Qooduun hin danda\u2019amne. Affeerraa kana waraabiitii appii ergaa keetiin ergi.',
    smsInviteMessage: 'Trust Express: Ati fudhatamaa geejjibaa ti. Odeeffannoo ajajaa fi bakka geessuu argachuuf @truest_et_bot https://t.me/truest_et_bot irratti makami. Galmaa\u2019uuf Start tuqi.',
    addItem: 'Meeshaa biraa dabali',
    itemName: 'Maqaa meeshaa',
    itemNamePlaceholder: 'Fakkeenyaaf, kophee',
    itemWeight: 'Ulfaatina (filannoo)',
    itemWeightPlaceholder: 'kg',
    removeItem: 'Meeshaa haqi',
    package: 'Paakeejii',
    whatsInside: 'Sanduuqa keessa maal jira?',
    description: 'Ibsa',
    descriptionPlaceholder: 'Qabiyyee paakeejii ibsi',
    weight: 'Ulfaatina',
    weightPlaceholder: 'Ulfaatina kg keessatti',
    pickupLocation: 'Bakka fudhatamaa',
    whereCollect: 'Eessatti fudhanna?',
    optional: 'Filannoo',
    shareLocation: '📍 Bakka qoodi',
    locationNotShared: 'Hin qoodamne — teessoo kuufame fayyadamna',
    or: 'ykn',
    typeAddress: 'Teessoo fudhatamaa barreessi',
    addressPlaceholder: 'Teessoo fudhatamaa galchi',
    photoOfItem: 'Suuraa meeshaa',
    helpsCouriers: 'Kooriyeroota adda baasan gargaara',
    tapToAdd: 'Suuraa dabaluuf tuqi',
    fileHint: 'JPG, PNG • Hanga 5 MB',
    payment: 'Kaffaltii',
    whoPays: 'Kaffaltii geejjibaa eenyu kaffala?',
    iPay: 'Ani nan kaffala',
    payOnDelivery: 'Yeroo geessutti kaffali',
    receiverPays: 'Fudhatamaan ni kaffala',
    collectAtDropoff: 'Bakka bu\'uutti sassaabama',
    encryptedSecure: 'Odeeffannoon kee iccitiidhaan eegama',
    stepReceiver: 'Fudhatamaa',
    stepPackage: 'Paakeejii',
    stepLocation: 'Bakka',
    stepPhoto: 'Suuraa',
    stepPayment: 'Kaffaltii',
    stepOptions: 'Filannoo',
    stepCounter: 'Tarkaanfii {current} keessaa {total}',
    next: 'Itti aanee',
    back: 'Duubatti',
    phoneHint: 'Fudhatamaan boticha yoo hin jalqabin, bilbilii ykn SMS ergi akka banee Start tuqu gaafadhu.',
    orderCreated: 'Ajajni uumame!',
    parcelOnWay: 'Trust Express siif bilbila ykn konkolaachisaa geejjibaa ramada.',
    tracking: 'Hordoffii',
    fee: 'Kaffaltii',
    copyTracking: 'Lakkoofsa hordoffii garagalchi',
    createOrder: 'Ajaja uumi',
    creating: 'Uumaa jira…',
    close: 'Cufi',
    notInTelegram: 'Foormiin kun Telegram keessatti qofa hojjeta. Botii baniitii \"Ajaja Haaraa\" tuqi.',
    chooseLanguage: 'Afaan filadhu',
    confirmOrderTitle: 'Ajaja kee mirkaneessi',
    confirmOrderText: 'Trust Express siif bilbila ykn konkolaachisaa geejjibaa ofumaan ramada.',
    confirmOrderScan: 'Sobaa ittisuuf konkolaachisaan ramadame qofa ajaja kana iskanii gochuu qaba. Sirni konkolaachisaa mirkaneessee eenyu akka iskanii godhe fi yoom akka ta\'e sitti himuu qaba.',
    confirmOrderUpdates: 'Odeeffannoo Telegram argachuuf fudhatamaan @truest_et_bot bane Start tuquu qaba. Yoo hin jalqabin bilbilii gaafadhu.',
    supportContact: 'Gaaffii qabdaa? Trust Express qunnami',
    cancel: 'Dhiisi',
    confirmCreate: 'Mirkaneessiitii ajaja uumi',
    switchToLight: 'Gara haalata ifaatti jijjiiri',
    switchToDark: 'Gara haalata dukkanaatti jijjiiri',
    getting: '⏳ Argachaa jira…',
    reshareLocation: '📍 Irra deebi\'ii qoodi',
    retryLocation: '📍 Irra deebi\'ii yaali',
    gettingLocation: 'Bakka kee argachaa jira…',
    uploading: '⏳ Suuraa olkaa\'aa jira…',
    uploaded: '✅ Suuraan olkaa\'ame',
    uploadFailed: '⚠️ Suuraa olkaa\'uun hin milkoofne — ajajni suuraa malee uumamuu danda\'a',
    copiedToast: '✓ Gara clipboardiin ergame',
    errName: 'Maqaan fudhatamaa yoo xiqqaate qubee 2 ta\'uu qaba',
    errPhone: 'Lakkoofsa bilbilaa Itoophiyaa sirrii galchi',
    errDeliveryAddress: 'Teessoo geessuu fudhataa galchi',
    errPickupLocation: 'Bakka fudhannaa qoodi ykn teessoo isaa galchi',
    errItem: 'Meeshaa hundaaf maqaa galchi (yoo xiqqaate qubee 2)',
    errWeight: 'Ulfaatinni 0.01 fi 5000 kg gidduu ta\'uu qaba',
    errItemsLong: 'Maqaan meeshaalee dheeraa dha. Gabaabsiitii irra deebi\'i yaali.',
    errGeneric: 'Ajaja uumuun hin milkoofne',
  },
  ti: {
    fastDelivery: 'ቅልጡፍ መብጽሒ',
    hiName: 'ሰላም {name} 👋',
    newOrder: 'ሓድሽ ትእዛዝ',
    sendParcel: 'ኣብ ኢትዮጵያ ኣብ ዝኾነ ቦታ ፓርሴል ስደድ',
    receiver: 'ተቐባሊ',
    whoReceives: 'ነቲ ፓርሴል መን ይቕበሎ?',
    fullName: 'ምሉእ ስም',
    namePlaceholder: 'ምሉእ ስም ኣእቱ',
    phoneNumber: 'ቁጽሪ ተሌፎን',
    phonePlaceholder: 'ቁጽሪ ተሌፎን ኣእቱ',
    deliveryAddress: 'ኣድራሻ መብጽሒ',
    deliveryAddressPlaceholder: 'ኣድራሻ መብጽሒ ተቐባሊ ኣእቱ',
    receiverAddressHint: 'ትኽክለኛ ናይ ተቐባሊ መድረሻ ኣእቱ፤ እዚ ካብ ቦታ ምውሳድ ፍሉይ እዩ። ርሕቀትን ዋጋን ንምሕሳብ ይሕግዝ።',
    receiverLocationMethod: 'ናይ ተቐባሊ ቦታ ብኸመይ ክትህብ ኢኻ?',
    receiverWillShare: 'ተቐባሊ ድሒሩ ከካፍል እዩ',
    receiverWillShareHint: 'ነቲ ተቐባሊ ቦታኡ ብ @truest_et_bot ክልእኽ ክንሓቶ ኢና።',
    senderChooseMap: 'ኣነ ኣብ ካርታ ክመርጽ እየ',
    senderChooseMapHint: 'ናይ ተቐባሊ ቦታ ሕጂ ምረጽ።',
    chooseReceiverMap: 'ናይ ተቐባሊ ቦታ ኣብ ካርታ ምረጽ',
    receiverMapSelected: 'ናይ ተቐባሊ ቦታ ተመሪጹ',
    receiverMapNotSelected: 'ንምቕጻል ናይ ተቐባሊ ቦታ ኣብ ካርታ ምረጽ።',
    receiverMapAddressHint: 'ኣማራጺ፦ ናይ ጎደና ኣድራሻ ወይ መለለዪ ቦታ ወስኽ።',
    receiverAddressLookup: 'ናይዚ ቦታ ኣድራሻ ይድለ ኣሎ…',
    receiverAddressLookupFailed: 'ቦታ ተቐሚጡ ኣሎ፣ ግን ኣድራሻ ክንረክብ ኣይከኣልናን። ባዕልኻ ከተእትዎ ትኽእል።',
    mapPickerTitle: 'ናይ ተቐባሊ ቦታ ምረጽ',
    mapPickerHint: 'ኣብ ካርታ ጠውቕ ወይ ምልክት ናብቲ ትኽክለኛ ቦታ ጎትት።',
    mapConfirm: 'ነዚ ቦታ ተጠቐም',
    mapCancel: 'ሰርዝ',
    errReceiverLocation: 'ኣብ ካርታ ቦታ ምረጽ ወይ ተቐባሊ ድሒሩ ክካፍል ምረጽ።',
    joinBot: 'ክፈት @truest_et_bot',
    callReceiver: 'ንተቐባሊ ደውል',
    inviteBySms: 'ብSMS ዓድም',
    shareInTelegram: 'ብTelegram ኣካፍል',
    inviteCopied: 'ዕድመ ተቐዲሑ። Messages ክፈት፣ ተቐባሊ ምረጽን ለጥፍን።',
    smsUnavailable: 'ምክፋል ኣይከኣልን። ነዚ ዕድመ ቅዳሕካ ብመልእኽቲ ስደዶ።',
    smsInviteMessage: 'Trust Express፦ ናይ ምብጻሕ ተቐባሊ ኢኻ። ናይ ትእዛዝ ሓበሬታን ናይ መብጽሒ ቦታን ንምርካብ @truest_et_bot ተጸንበር፦ https://t.me/truest_et_bot። Start ጠዊቕካ ተመዝገብ።',
    addItem: 'ካልእ ኣቕሓ ወስኽ',
    itemName: 'ስም ኣቕሓ',
    itemNamePlaceholder: 'ንኣብነት ጫማ',
    itemWeight: 'ክብደት (ኣማራጺ)',
    itemWeightPlaceholder: 'kg',
    removeItem: 'ኣቕሓ ኣወግድ',
    package: 'ፓኬጅ',
    whatsInside: 'ኣብቲ ሳጹን እንታይ ኣሎ?',
    description: 'መግለጺ',
    descriptionPlaceholder: 'ትሕዝቶ እቲ ፓርሰል ግለጽ',
    weight: 'ክብደት',
    weightPlaceholder: 'ክብደት ብኪ.ግ',
    pickupLocation: 'ቦታ መውሰዲ',
    whereCollect: 'ኣበይ ክንወስዶ?',
    optional: 'ኣማራጺ',
    shareLocation: '📍 ቦታ ኣካፍል',
    locationNotShared: 'ኣይተኻፈለን — እቲ ተቐሚጡ ዘሎ ኣድራሻ ንጥቀም',
    or: 'ወይ',
    typeAddress: 'ኣድራሻ መውሰዲ ጽሓፍ',
    addressPlaceholder: 'ኣድራሻ መውሰዲ ኣእቱ',
    photoOfItem: 'ስእሊ እታ ኣቕሓ',
    helpsCouriers: 'ንኣሽያጭታት ንኽለልዩ ይሕግዝ',
    tapToAdd: 'ስእሊ ንምውሳኽ ተጠውቕ',
    fileHint: 'JPG, PNG • ክሳብ 5 MB',
    payment: 'ክፍሊት',
    whoPays: 'ክፍሊት መብጽሒ መን ይኸፍሎ?',
    iPay: 'ኣነ እኸፍል',
    payOnDelivery: 'ኣብ ግዜ መብጽሒ ክፈል',
    receiverPays: 'ተቐባሊ ይኸፍል',
    collectAtDropoff: 'ኣብ ቦታ መብጽሒ ይእከብ',
    encryptedSecure: 'ዝርዝራትካ ብምስጢር ተሓሊዩ',
    stepReceiver: 'ተቐባሊ',
    stepPackage: 'ፓኬጅ',
    stepLocation: 'ቦታ',
    stepPhoto: 'ፎቶ',
    stepPayment: 'ክፍሊት',
    stepOptions: 'ኣማራጺ',
    stepCounter: 'ደረጃ {current} ካብ {total}',
    next: 'ቀጻሊ',
    back: 'ተመለስ',
    phoneHint: 'ተቐባሊ ነቲ ቦት እንተዘይጀሚሩ ደዊልካ ወይ SMS ልኢኽካ Start ክጥውቕ ሕተቶ።',
    orderCreated: 'ትእዛዝ ተፈጢሩ!',
    parcelOnWay: 'ትረስት ኤክስፕረስ ክድውለልካ ወይ ኣሽከርካሪ ክምድብ እዩ።',
    tracking: 'ክትትል',
    fee: 'ክፍሊት',
    copyTracking: 'ቁጽሪ ክትትል ቅዳሕ',
    createOrder: 'ትእዛዝ ፍጠር',
    creating: 'ይፍጠር ኣሎ…',
    close: 'ዕጸው',
    notInTelegram: 'እዚ ቅጥዒ ኣብ Telegram ጥራይ ይሰርሕ። ቦት ከፊትካ \"ሓድሽ ትእዛዝ\" ጠውቕ።',
    chooseLanguage: 'ቋንቋ ምረጽ',
    confirmOrderTitle: 'ትእዛዝካ ኣረጋግጽ',
    confirmOrderText: 'ትረስት ኤክስፕረስ ክድውለልካ ወይ ኣሽከርካሪ ብኣውቶማቲክ ክምድብ እዩ።',
    confirmOrderScan: 'ምትላል ንምክልኻል እቲ ዝተመደበ ኣሽከርካሪ ጥራይ ነዚ ትእዛዝ ክስካን ኣለዎ። ስርዓቱ ነቲ ኣሽከርካሪ ከረጋግጽን መን ከም ዝሰካነን መዓስ ከም ዝተሰካነን ክሕብርን ኣለዎ።',
    confirmOrderUpdates: 'ሓበሬታ Telegram ንምርካብ ተቐባሊ @truest_et_bot ከፊቱ Start ክጥውቕ ኣለዎ። እንተዘይተመዝጊቡ ደዊልካ ሕተቶ።',
    supportContact: 'ሕቶ ኣለካ? ትረስት ኤክስፕረስ ርኸብ',
    cancel: 'ሰርዝ',
    confirmCreate: 'ኣረጋግጽ እሞ ትእዛዝ ፍጠር',
    switchToLight: 'ናብ ብርሃን ስርዓት ቀይር',
    switchToDark: 'ናብ ጸልማት ስርዓት ቀይር',
    getting: '⏳ ይርከብ ኣሎ…',
    reshareLocation: '📍 እንደገና ኣካፍል',
    retryLocation: '📍 እንደገና ፈትን',
    gettingLocation: 'ቦታኻ ይርከብ ኣሎ…',
    uploading: '⏳ ስእሊ ይጽዓን ኣሎ…',
    uploaded: '✅ ስእሊ ተጻዒኑ',
    uploadFailed: '⚠️ ስእሊ ምጽዓን ኣይተዓወተን — ትእዛዝ ብዘይ ስእሊ ክፍጠር ይኽእል',
    copiedToast: '✓ ናብ ቅንጥብ ሰሌዳ ተቐዲሑ',
    errName: 'ስም ተቐባሊ ብውሕዱ 2 ፊደላት ክኸውን ኣለዎ',
    errPhone: 'ቅኑዕ ቁጽሪ ስልኪ ኢትዮጵያ ኣእቱ',
    errDeliveryAddress: 'ኣድራሻ መብጽሒ ተቐባሊ ኣእቱ',
    errPickupLocation: 'ቦታ መውሰዲ ኣካፍል ወይ ኣድራሻኡ ኣእቱ',
    errItem: 'እታ ኣቕሓ ግለጽ (ብውሕዱ 2 ፊደላት)',
    errWeight: 'ክብደት ካብ 0.01 ክሳብ 5000 kg ክኸውን ኣለዎ',
    errGeneric: 'ትዕዛዝ ምፍጣር ኣይተኻእለን',
  },
  so: {
    fastDelivery: 'Gaarsiin degdeg ah',
    hiName: 'Salaam {name} 👋',
    newOrder: 'Dalab Cusub',
    sendParcel: 'Xirmo u dir meel kasta oo Itoobiya ah',
    receiver: 'Qaataha',
    whoReceives: 'Yaa qaadanaya xirmada?',
    fullName: 'Magaca oo buuxa',
    namePlaceholder: 'Geli magaca oo buuxa',
    phoneNumber: 'Lambarka telefoonka',
    phonePlaceholder: 'Geli lambarka telefoonka',
    deliveryAddress: 'Cinwaanka gaarsiinta',
    deliveryAddressPlaceholder: 'Geli cinwaanka qaataha',
    receiverAddressHint: 'Geli goobta saxda ah ee qaataha, kana duwan goobta laga qaadayo. Waxay ka caawinaysaa xisaabinta masaafada iyo qiimaha.',
    receiverLocationMethod: 'Sidee loo bixinayaa goobta qaataha?',
    receiverWillShare: 'Qaataha ayaa dambe wadaagaya',
    receiverWillShareHint: 'Waxaan qaataha ka codsan doonnaa inuu goobtiisa ku soo diro @truest_et_bot.',
    senderChooseMap: 'Aniga ayaa khariidadda ka dooranaya',
    senderChooseMapHint: 'Hadda dooro goobta qaataha.',
    chooseReceiverMap: 'Khariidadda ka dooro goobta qaataha',
    receiverMapSelected: 'Goobta qaataha waa la doortay',
    receiverMapNotSelected: 'Si aad u sii waddo, khariidadda ka dooro goobta qaataha.',
    receiverMapAddressHint: 'Ikhtiyaari: ku dar cinwaan waddo ama calaamad goob.',
    receiverAddressLookup: 'Cinwaanka goobtan ayaa la raadinayaa…',
    receiverAddressLookupFailed: 'Goobta waa la kaydiyay, balse cinwaanka lama helin. Adigu gacanta ku geli.',
    mapPickerTitle: 'Dooro goobta qaataha',
    mapPickerHint: 'Taabo khariidadda ama jiid calaamadda goobta saxda ah.',
    mapConfirm: 'Isticmaal goobtan',
    mapCancel: 'Jooji',
    errReceiverLocation: 'Khariidadda ka dooro goobta ama dooro in qaatahu dambe wadaagi doono.',
    joinBot: 'Fur @truest_et_bot',
    callReceiver: 'Wac qaataha',
    inviteBySms: 'SMS ku casuum',
    shareInTelegram: 'Telegram ku wadaag',
    inviteCopied: 'Casuumadda waa la koobiyeeyay. Fur Messages, dooro qaataha, kadibna ku dheji.',
    smsUnavailable: 'Wadaagistu ma shaqaynayso. Koobi casuumaddan oo ku dir app-ka fariimaha.',
    smsInviteMessage: 'Trust Express: Waxaad tahay qaataha keenista. Ku biir bot-ka Telegram-ka @truest_et_bot si aad u hesho goobta keenista iyo xogta dalabka: https://t.me/truest_et_bot. Taabo Start si aad isu diiwaangeliso.',
    addItem: 'Ku dar shay kale',
    itemName: 'Magaca shayga',
    itemNamePlaceholder: 'Tusaale, kabo',
    itemWeight: 'Miisaanka (ikhtiyaari)',
    itemWeightPlaceholder: 'kg',
    removeItem: 'Ka saar shayga',
    package: 'Xirmo',
    whatsInside: 'Maxaa sanduuqa ku jira?',
    description: 'Sharaxaad',
    descriptionPlaceholder: 'Sharax waxa ku jira xirmada',
    weight: 'Miisaanka',
    weightPlaceholder: 'Miisaanka kg ahaan',
    pickupLocation: 'Goobta qaadista',
    whereCollect: 'Xaggee ka soo qaadnaa?',
    optional: 'Ikhtiyaari',
    shareLocation: '📍 Wadaag goobta',
    locationNotShared: 'Lama wadaagin — waxaan isticmaali doonaa cinwaankaaga kaydsan',
    or: 'ama',
    typeAddress: 'Qor cinwaanka qaadista',
    addressPlaceholder: 'Geli cinwaanka qaadista',
    photoOfItem: 'Sawirka shayga',
    helpsCouriers: 'Waxay ka caawinaysaa rarayaasha inay gartaan',
    tapToAdd: 'Taabo si aad sawir u darto',
    fileHint: 'JPG, PNG • Ugu badnaan 5 MB',
    payment: 'Lacag-bixin',
    whoPays: 'Yaa bixinaya lacagta gaarsiinta?',
    iPay: 'Aniga ayaa bixinaya',
    payOnDelivery: 'Bixi marka la gaarsiiyo',
    receiverPays: 'Qaataha ayaa bixinaya',
    collectAtDropoff: 'Lagu soo aruurin doonaa goobta dejinta',
    encryptedSecure: 'Faahfaahintaada waa sir lagu hayaa',
    stepReceiver: 'Qaataha',
    stepPackage: 'Xirmo',
    stepLocation: 'Goobta',
    stepPhoto: 'Sawirka',
    stepPayment: 'Lacag-bixin',
    stepOptions: 'Ikhtiyaarro',
    stepCounter: 'Tallaabada {current} ee {total}',
    next: 'Xiga',
    back: 'Dib u noqo',
    phoneHint: 'Haddii qaatahu uusan bot-ka bilaabin, wac ama SMS ugu dir si uu u furo oo u taabto Start.',
    orderCreated: 'Dalabka waa la abuuray!',
    parcelOnWay: 'Trust Express way ku soo wici doontaa ama darawal ayay kuu qoondayn doontaa.',
    tracking: 'Raadraac',
    fee: 'Lacag',
    copyTracking: 'Koopi lambarka raadraaca',
    createOrder: 'Abuur dalab',
    creating: 'Waa la abuurayaa…',
    close: 'Xidh',
    notInTelegram: 'Foomkani wuxuu ku shaqeeyaa Telegram oo keliya. Fur bot-ka oo taabo "Dalab Cusub".',
    chooseLanguage: 'Dooro luqad',
    confirmOrderTitle: 'Xaqiiji dalabkaaga',
    confirmOrderText: 'Trust Express way ku soo wici doontaa ama si otomaatig ah ayay darawal kuugu qoondeyn doontaa.',
    confirmOrderScan: 'Si khiyaano looga hortago, darawalka loo qoondeeyey oo keliya ayaa iskaan garaynaya dalabkan. Nidaamku waa inuu xaqiijiyaa darawalka oo kuu sheegaa qofka iskaan gareeyey iyo waqtiga.',
    confirmOrderUpdates: 'Si uu u helo ogeysiisyada Telegram, qaatahu waa inuu furo @truest_et_bot oo taabto Start. Haddii uusan bilaabin, wac oo weydii.',
    supportContact: 'Su\'aal ma qabtaa? La xiriir Trust Express',
    cancel: 'Jooji',
    confirmCreate: 'Xaqiiji oo samee dalabka',
    switchToLight: 'U beddel muuqaalka iftiinka',
    switchToDark: 'U beddel muuqaalka mugdiga',
    getting: '⏳ Waa la helayaa…',
    reshareLocation: '📍 Dib u wadaag',
    retryLocation: '📍 Dib u tijaabi',
    gettingLocation: 'Goobtaada waa la helayaa…',
    uploading: '⏳ Sawirka waa la soo gelinayaa…',
    uploaded: '✅ Sawirka waa la soo geliyay',
    uploadFailed: '⚠️ Soo gelinta sawirka waa guuldareysatay — dalabka wali waa la abuuri karaa',
    copiedToast: '✓ Loo koobiyeeyay sabuuradda',
    errName: 'Magaca qaataha waa inuu ahaadaa ugu yaraan 2 xaraf',
    errPhone: 'Geli lambar telefoon Itoobiya oo sax ah',
    errDeliveryAddress: 'Geli cinwaanka qaataha',
    errPickupLocation: 'Wadaag goobta qaadista ama geli cinwaankeeda',
    errItem: 'Geli magac shay kasta (ugu yaraan 2 xaraf)',
    errWeight: 'Miisaan kasta oo la geliyo waa inuu u dhexeeyaa 0.01 iyo 5000 kg',
    errGeneric: 'Abuurista dalabka waa guuldareysatay',
  },
};

const LANG_CODES = { en: 'EN', am: 'አማ', om: 'OM', ti: 'ትግ', so: 'SO' };
const SUPPORTED = Object.keys(I18N);
const STORAGE_KEY = 'te_form_lang';

let currentLang = 'en';

function t(key, vars) {
  const dict = I18N[currentLang] || I18N.en;
  let str = dict[key] ?? I18N.en[key] ?? key;
  if (vars && typeof str === 'string') {
    str = str.replace(/\{(\w+)\}/g, (m, k) =>
      vars[k] !== undefined ? String(vars[k]) : m,
    );
  }
  return str;
}

// ── Post a Telegram WebApp event (e.g. web_app_expand) ──
function postEvent(event, data) {
  if (!tg?.postEvent) return;
  try { tg.postEvent(event, data ?? {}); } catch {}
}

// Initialize theme + translations now that I18N, currentLang, t, LANG_CODES are ready
if (tg) {
  try { applyTheme(); } catch {}
  // Expand the WebApp to full height
  try { tg.expand(); } catch {}
  // Post web_app_expand event as requested
  try { postEvent('web_app_expand'); } catch {}
}

function detectLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {}
  const tgCode = (tg?.initDataUnsafe?.user?.language_code || '')
    .slice(0, 2)
    .toLowerCase();
  if (SUPPORTED.includes(tgCode)) return tgCode;
  return 'en';
}

// ═════════════════════════════════════════════════════════════════════════════════════
// CONFETTI
// ═════════════════════════════════════════════════════════════════════════════════════
const confettiCanvas = document.getElementById('confettiCanvas');
let confettiCtx = null;
let confettiAnim = null;
const CONFETTI_COLORS = ['var(--tg-button)', 'var(--tg-text)', 'var(--tg-hint)'];

function initConfetti() {
  if (!confettiCanvas) return;
  confettiCtx = confettiCanvas.getContext('2d');
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);
}
function resizeConfetti() {
  if (!confettiCanvas) return;
  const dpr = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * dpr;
  confettiCanvas.height = window.innerHeight * dpr;
  confettiCanvas.style.width = window.innerWidth + 'px';
  confettiCanvas.style.height = window.innerHeight + 'px';
  confettiCtx.scale(dpr, dpr);
}

class ConfettiPiece {
  constructor() {
    this.reset();
  }
  reset() {
    this.x = Math.random() * window.innerWidth;
    this.y = Math.random() * -window.innerHeight - 20;
    this.vx = (Math.random() - 0.5) * 4;
    this.vy = Math.random() * 6 + 4;
    this.rot = Math.random() * 360;
    this.vrot = (Math.random() - 0.5) * 20;
    this.size = Math.random() * 8 + 6;
    const raw = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    this.color = raw.startsWith('var(')
      ? getComputedStyle(document.documentElement).getPropertyValue(raw.slice(4, -1)).trim() || '#ffffff'
      : raw;
    this.opacity = Math.random() * 0.5 + 0.5;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.rot += this.vrot;
    this.vy += 0.15; // gravity
    if (this.y > window.innerHeight + 20) this.reset();
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rot * Math.PI) / 180);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.4);
    ctx.restore();
  }
}

const confettiPieces = Array.from({ length: 90 }, () => new ConfettiPiece());
function startConfetti(durationMs = 1600) {
  if (!confettiCtx) return;
  confettiCanvas.style.display = 'block';
  let start = null;
  function frame(now) {
    if (!start) start = now;
    const elapsed = now - start;
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces.forEach((p) => { p.update(); p.draw(confettiCtx); });
    if (elapsed < durationMs) {
      confettiAnim = requestAnimationFrame(frame);
    } else {
      confettiCanvas.style.display = 'none';
      cancelAnimationFrame(confettiAnim);
    }
  }
  confettiAnim = requestAnimationFrame(frame);
}
function stopConfetti() {
  if (confettiAnim) cancelAnimationFrame(confettiAnim);
  if (confettiCanvas) confettiCanvas.style.display = 'none';
  confettiCtx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

// ═════════════════════════════════════════════════════════════════════════════════════
// DOM REFS
// ═════════════════════════════════════════════════════════════════════════════════════
const boot = document.getElementById('boot');
const formScreen = document.getElementById('form-screen');
const successScreen = document.getElementById('success-screen');
const form = document.getElementById('order-form');
const errorEl = document.getElementById('error');
const greeting = document.getElementById('greeting');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

const langTrigger = document.getElementById('langTrigger');
const langTriggerLabel = document.getElementById('langTriggerLabel');
const langModal = document.getElementById('langModal');
const langBackdrop = document.getElementById('langBackdrop');
const orderConfirm = document.getElementById('orderConfirm');
const orderConfirmSubmit = document.getElementById('orderConfirmSubmit');
const orderConfirmCancel = document.getElementById('orderConfirmCancel');
const orderConfirmBackdrop = document.getElementById('orderConfirmBackdrop');

// ═════════════════════════════════════════════════════════════════════════════════════
// STATE
// ═════════════════════════════════════════════════════════════════════════════════════
let senderLat = null;
let senderLng = null;
let receiverLat = null;
let receiverLng = null;
let mapSelectionLat = null;
let mapSelectionLng = null;
let receiverMap = null;
let receiverMapMarker = null;
let receiverMapPlace = '';
let receiverAddressLookupState = null;
let uploadedPhotoUrl = null;
let submitting = false;
let orderConfirmed = false;
let selectedFileName = null;
let locState = { mode: 'idle', lat: null, lng: null, err: null };
let errorState = { key: null, vars: null };
let successData = null;
let mbState = 'submit';
let toastState = { key: null, vars: null };
/* ── Form progress tracking ── */
const WIZARD_STEPS = ['receiver', 'package', 'location', 'options'];
let currentWizardStep = 1;
let nextPackageItemId = 1;

let formState = {
  receiver:   false,
  package:    false,
  location:   false,
  options:    false,
};

function fieldHasValue(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  const v = el.value?.trim() || '';
  return v.length > 0;
}

function updateCardCompletion() {
  formState.receiver = fieldHasValue('receiverName') &&
    fieldHasValue('receiverPhone') &&
    (getReceiverLocationMode() === 'RECEIVER' ||
      (receiverLat != null && receiverLng != null));
  const items = getPackageItems();
  formState.package = items.length > 0 && items.every((item) => item.name.length >= 2);
  formState.location = (senderLat != null && senderLng != null) || fieldHasValue('senderAddress');
  formState.options = currentWizardStep > WIZARD_STEPS.length;
}

function getReceiverLocationMode() {
  return document.querySelector('input[name="receiverLocationMode"]:checked')?.value || 'RECEIVER';
}

function updateReceiverLocationUI() {
  const isSenderMap = getReceiverLocationMode() === 'SENDER_MAP';
  const laterNote = document.getElementById('receiverLocationLater');
  const senderLocation = document.getElementById('senderReceiverLocation');
  const mapStatus = document.getElementById('receiverMapStatus');
  if (laterNote) laterNote.hidden = isSenderMap;
  if (senderLocation) senderLocation.hidden = !isSenderMap;
  if (!mapStatus) return;
  mapStatus.classList.toggle('selected', receiverLat != null && receiverLng != null);
  mapStatus.classList.toggle('error', receiverAddressLookupState === 'failed');
  if (receiverLat == null || receiverLng == null) {
    mapStatus.textContent = t('receiverMapNotSelected');
  } else if (receiverAddressLookupState === 'loading') {
    mapStatus.textContent = t('receiverAddressLookup');
  } else if (receiverAddressLookupState === 'failed') {
    mapStatus.textContent = `${t('receiverMapSelected')}: ${receiverLat.toFixed(5)}, ${receiverLng.toFixed(5)}. ${t('receiverAddressLookupFailed')}`;
  } else {
    const place = receiverMapPlace ? ` · ${receiverMapPlace}` : '';
    mapStatus.textContent = `${t('receiverMapSelected')}: ${receiverLat.toFixed(5)}, ${receiverLng.toFixed(5)}${place}`;
  }
}

async function lookupReceiverAddress(lat, lng) {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lng));
  url.searchParams.set('zoom', '18');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('accept-language', currentLang);
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Address lookup failed: HTTP ${response.status}`);
  const result = await response.json();
  const address = result.address || {};
  const parts = [
    address.road,
    address.neighbourhood || address.suburb || address.quarter,
    address.city || address.town || address.village || address.municipality,
    address.state,
  ].filter((part, index, list) => part && list.indexOf(part) === index);
  const label = (parts.join(', ') || result.display_name)?.slice(0, 255);
  if (!label) throw new Error('Address lookup returned no place name');
  return label;
}

function setMapSelection(latlng) {
  mapSelectionLat = latlng.lat;
  mapSelectionLng = latlng.lng;
  if (receiverMapMarker) {
    receiverMapMarker.setLatLng(latlng);
  } else {
    receiverMapMarker = L.marker(latlng, { draggable: true }).addTo(receiverMap);
    receiverMapMarker.on('dragend', () => {
      const markerLatLng = receiverMapMarker.getLatLng();
      mapSelectionLat = markerLatLng.lat;
      mapSelectionLng = markerLatLng.lng;
    });
  }
}

function openReceiverMap() {
  const modal = document.getElementById('receiverMapModal');
  modal.hidden = false;
  mapSelectionLat = receiverLat;
  mapSelectionLng = receiverLng;
  window.requestAnimationFrame(() => {
    if (!receiverMap) {
      receiverMap = L.map('receiverMapCanvas').setView([9.03, 38.74], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(receiverMap);
      receiverMap.on('click', (event) => setMapSelection(event.latlng));
    }

    if (mapSelectionLat != null && mapSelectionLng != null) {
      const point = [mapSelectionLat, mapSelectionLng];
      receiverMap.setView(point, Math.max(receiverMap.getZoom(), 15));
      setMapSelection({ lat: mapSelectionLat, lng: mapSelectionLng });
    } else {
      receiverMap.setView([9.03, 38.74], 12);
      if (receiverMapMarker) {
        receiverMap.removeLayer(receiverMapMarker);
        receiverMapMarker = null;
      }
    }
    receiverMap.invalidateSize();
  });
  document.getElementById('receiverMapConfirm').focus();
}

function closeReceiverMap() {
  document.getElementById('receiverMapModal').hidden = true;
}

function addPackageItem() {
  const container = document.getElementById('packageItems');
  if (!container) return;

  const itemId = nextPackageItemId++;
  const row = document.createElement('div');
  row.className = 'package-item-row';
  row.dataset.packageItem = String(itemId);

  const fields = document.createElement('div');
  fields.className = 'package-item-fields';

  const nameField = document.createElement('div');
  nameField.className = 'field package-item-name-field';
  const nameLabel = document.createElement('label');
  nameLabel.htmlFor = `packageItemName-${itemId}`;
  nameLabel.dataset.i18n = 'itemName';
  nameLabel.textContent = t('itemName');
  const nameInput = document.createElement('input');
  nameInput.id = `packageItemName-${itemId}`;
  nameInput.className = 'package-item-name';
  nameInput.type = 'text';
  nameInput.required = true;
  nameInput.minLength = 2;
  nameInput.maxLength = 100;
  nameInput.dataset.i18nPlaceholder = 'itemNamePlaceholder';
  nameInput.placeholder = t('itemNamePlaceholder');
  nameInput.autocomplete = 'off';
  nameField.append(nameLabel, nameInput);

  const weightField = document.createElement('div');
  weightField.className = 'field package-item-weight-field';
  const weightLabel = document.createElement('label');
  weightLabel.htmlFor = `packageItemWeight-${itemId}`;
  weightLabel.dataset.i18n = 'itemWeight';
  weightLabel.textContent = t('itemWeight');
  const weightInput = document.createElement('input');
  weightInput.id = `packageItemWeight-${itemId}`;
  weightInput.className = 'package-item-weight';
  weightInput.type = 'number';
  weightInput.min = '0.01';
  weightInput.max = '5000';
  weightInput.step = '0.01';
  weightInput.inputMode = 'decimal';
  weightInput.dataset.i18nPlaceholder = 'itemWeightPlaceholder';
  weightInput.placeholder = t('itemWeightPlaceholder');
  weightField.append(weightLabel, weightInput);
  fields.append(nameField, weightField);

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'remove-package-item';
  removeButton.dataset.removePackageItem = '';
  removeButton.dataset.i18nAriaLabel = 'removeItem';
  removeButton.setAttribute('aria-label', t('removeItem'));
  removeButton.title = t('removeItem');
  removeButton.textContent = '×';
  row.append(fields, removeButton);
  container.append(row);
  updateProgress();
  nameInput.focus();
}

function getPackageItems() {
  return [...document.querySelectorAll('.package-item-row')].map((row) => {
    const name = row.querySelector('.package-item-name')?.value.trim() || '';
    const weightInput = row.querySelector('.package-item-weight');
    const weightValue = weightInput?.value.trim() || '';
    const weightKg = weightValue ? Number(weightValue.replace(',', '.')) : null;
    return { name, weightKg, weightInvalid: !!weightInput?.validity.badInput };
  });
}

function updateReceiverCallLink() {
  const link = document.getElementById('callReceiverLink');
  const inviteLink = document.getElementById('inviteReceiverLink');
  const telegramInviteLink = document.getElementById('inviteTelegramLink');
  const phone = document.getElementById('receiverPhone')?.value.replace(/\s/g, '') || '';
  if (!link || !inviteLink || !telegramInviteLink) return;
  if (!/^(\+?251|0)?9\d{8}$/.test(phone)) {
    link.hidden = true;
    link.removeAttribute('href');
    inviteLink.hidden = true;
    telegramInviteLink.hidden = true;
    return;
  }
  const digits = phone.replace(/\D/g, '');
  const international = digits.startsWith('251')
    ? `+${digits}`
    : `+251${digits.startsWith('0') ? digits.slice(1) : digits}`;
  link.href = `tel:${international}`;
  link.hidden = false;
  inviteLink.hidden = false;
  const telegramShareUrl = new URL('https://t.me/share/url');
  telegramShareUrl.searchParams.set('url', 'https://t.me/truest_et_bot');
  telegramShareUrl.searchParams.set('text', t('smsInviteMessage'));
  telegramInviteLink.href = telegramShareUrl.toString();
  telegramInviteLink.hidden = false;
}

function updateProgress() {
  updateCardCompletion();
  const total = WIZARD_STEPS.length;
  const pct = Math.round(((currentWizardStep - 1) / (total - 1)) * 100);
  const fill = document.getElementById('progressFill');
  const pctEl = document.getElementById('progressPct');
  if (fill) fill.style.width = pct + '%';
  if (pctEl) pctEl.textContent = t('stepCounter', { current: currentWizardStep, total });
  WIZARD_STEPS.forEach((step, i) => {
    const stepEl = document.querySelector('.step-' + (i + 1));
    const cardEl = document.querySelector(`.wizard-panel[data-wizard-panel="${i + 1}"] .card`);
    const isComplete = i < currentWizardStep - 1 && formState[step];
    if (isComplete) {
      stepEl?.classList.add('done');
      cardEl?.classList.add('done');
    } else {
      stepEl?.classList.remove('done');
      cardEl?.classList.remove('done');
    }
    stepEl?.classList.toggle('active', i === currentWizardStep - 1);
  });
  updateWizardNavigation();
}

function updateWizardNavigation() {
  const isFirstStep = currentWizardStep === 1;
  const isLastStep = currentWizardStep === WIZARD_STEPS.length;
  const backButton = document.getElementById('wizardBack');
  const nextButton = document.getElementById('wizardNext');
  const submitButton = document.getElementById('formSubmitFallback');

  if (backButton) backButton.hidden = isFirstStep;
  if (nextButton) nextButton.hidden = isLastStep;
  if (submitButton) submitButton.hidden = !isLastStep;
  const addressLookupPending = receiverAddressLookupState === 'loading';
  if (nextButton) nextButton.disabled = addressLookupPending;
  if (submitButton) submitButton.disabled = addressLookupPending;

  tg?.MainButton?.hide();
  mbState = isLastStep ? 'submit' : 'next';
  updateMainButton();
}

function setWizardStep(step) {
  currentWizardStep = Math.min(Math.max(step, 1), WIZARD_STEPS.length);
  document.querySelectorAll('.wizard-panel').forEach((panel) => {
    panel.hidden = Number(panel.dataset.wizardPanel) !== currentWizardStep;
  });
  errorState = { key: null, vars: null };
  updateErrorUI();
  updateProgress();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const heading = document.querySelector(
    `.wizard-panel[data-wizard-panel="${currentWizardStep}"] .card-title`,
  );
  heading?.setAttribute('tabindex', '-1');
  heading?.focus({ preventScroll: true });
}

function validateWizardStep() {
  if (currentWizardStep === 1) {
    const name = document.getElementById('receiverName').value.trim();
    const phone = document.getElementById('receiverPhone').value.replace(/\s/g, '');
    if (name.length < 2) {
      showErrorKey('errName');
      return false;
    }
    if (!/^(\+?251|0)?9\d{8}$/.test(phone)) {
      showErrorKey('errPhone');
      return false;
    }
    const address = document.getElementById('receiverAddress').value.trim();
    if (address && address.length < 3) {
      showErrorKey('errDeliveryAddress');
      return false;
    }
    if (getReceiverLocationMode() === 'SENDER_MAP' &&
        (receiverLat == null || receiverLng == null)) {
      showErrorKey('errReceiverLocation');
      return false;
    }
  }

  if (currentWizardStep === 2) {
    const items = getPackageItems();
    if (!items.length || items.some((item) => item.name.length < 2)) {
      showErrorKey('errItem');
      return false;
    }
    const itemDescription = items.map((item) => item.name).join(', ');
    if (itemDescription.length > 255) {
      showErrorKey('errItemsLong');
      return false;
    }
    const weighedItems = items.filter((item) => item.weightKg != null);
    const totalWeight = weighedItems.reduce((total, item) => total + item.weightKg, 0);
    if (items.some((item) => item.weightInvalid || (item.weightKg != null &&
        (!Number.isFinite(item.weightKg) || item.weightKg < 0.01 || item.weightKg > 5000))) ||
        (weighedItems.length > 0 && totalWeight > 5000)) {
      showErrorKey('errWeight');
      return false;
    }
  }

  if (currentWizardStep === 3 &&
      !fieldHasValue('senderAddress') && (senderLat == null || senderLng == null)) {
    showErrorKey('errPickupLocation');
    return false;
  }

  return true;
}

function handleWizardNext() {
  if (!validateWizardStep()) return;
  haptic('selection');
  setWizardStep(currentWizardStep + 1);
}

function handleWizardAction() {
  if (currentWizardStep < WIZARD_STEPS.length) {
    handleWizardNext();
    return;
  }
  handleSubmit(new Event('submit', { cancelable: true }));
}

function validateField(id) {
  const el = document.getElementById(id);
  if (!el) return true;
  const fieldEl = el.closest('.field');
  if (!fieldEl) return true;
  fieldEl.classList.remove('valid');
  if (el.classList.contains('package-item-weight')) {
    const val = el.value.trim();
    if (!val) return !el.validity.badInput;
    const weight = Number(val.replace(',', '.'));
    const ok = Number.isFinite(weight) && weight >= 0.01 && weight <= 5000;
    if (ok) fieldEl.classList.add('valid');
    return ok;
  }
  if (el.classList.contains('package-item-name')) {
    const ok = el.value.trim().length >= 2;
    if (ok) fieldEl.classList.add('valid');
    return ok;
  }
  if (!el.required) { fieldEl.classList.add('valid'); return true; }
  const val = el.value?.trim() || '';
  let ok = false;
  if (id === 'receiverName') ok = val.length >= 2;
  else if (id === 'receiverPhone') { const v = val.replace(/\s/g, ''); ok = /^(\+?251|0)?9\d{8}$/.test(v); }
  else if (id === 'senderAddress') ok = true;
  else ok = val.length > 0;
  if (ok) fieldEl.classList.add('valid');
  return ok;
}

function formatPhoneInput(el) {
  let v = el.value.replace(/\D/g, '');
  if (v.startsWith('251')) v = '0' + v.slice(3);
  if (v.startsWith('0')) {
    if (v.length > 10) v = v.slice(0, 10);
    if (v.length > 4) v = v.slice(0, 4) + ' ' + v.slice(4);
    if (v.length > 8) v = v.slice(0, 8) + ' ' + v.slice(8);
  }
  el.value = v;
}


// ═════════════════════════════════════════════════════════════════════════════════════
// TRANSLATION APPLIER
// ═════════════════════════════════════════════════════════════════════════════════════
function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
  langTriggerLabel.textContent = LANG_CODES[currentLang] || 'EN';
  updateThemeToggle();

  const tgUser = tg?.initDataUnsafe?.user;
  if (tgUser?.first_name) {
    greeting.textContent = t('hiName', { name: tgUser.first_name });
  }

  updateLocUI();
  updatePhotoName();
  updatePackageItemTranslations();
  updateReceiverCallLink();
  updateReceiverLocationUI();
  updateErrorUI();
  updateSuccessUI();
  updateMainButton();
  updateActiveLangOption();
}

function updatePackageItemTranslations() {
  document.querySelectorAll('.package-item-row').forEach((row) => {
    const nameLabel = row.querySelector('.package-item-name-field label');
    const weightLabel = row.querySelector('.package-item-weight-field label');
    const nameInput = row.querySelector('.package-item-name');
    const weightInput = row.querySelector('.package-item-weight');
    const removeButton = row.querySelector('.remove-package-item');
    if (nameLabel) nameLabel.textContent = t('itemName');
    if (weightLabel) weightLabel.textContent = t('itemWeight');
    if (nameInput) nameInput.placeholder = t('itemNamePlaceholder');
    if (weightInput) weightInput.placeholder = t('itemWeightPlaceholder');
    if (removeButton) {
      removeButton.setAttribute('aria-label', t('removeItem'));
      removeButton.title = t('removeItem');
    }
  });
}

function updateThemeToggle() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const label = t(isDark ? 'switchToLight' : 'switchToDark');
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.title = label;
  themeIcon.textContent = isDark ? '☀' : '☾';
}

function setLang(lang, { persist = true } = {}) {
  if (!SUPPORTED.includes(lang)) return;
  currentLang = lang;
  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
  }
  document.documentElement.setAttribute('lang', lang);
  applyTranslations();
}

// ═════════════════════════════════════════════════════════════════════════════════════
// BOOT
// ═════════════════════════════════════════════════════════════════════════════════════
currentLang = detectLang();

const initData = tg?.initData || '';
const tgUser = tg?.initDataUnsafe?.user;

if (!tg || !initData) {
  boot.hidden = true;
  const msg = t('notInTelegram');
  const div = document.createElement('div');
  div.className = 'not-in-tg';
  div.innerHTML = `
    <div class="not-in-tg-icon">📱</div>
    <h2>${escapeHtml(msg)}</h2>`;
  document.body.innerHTML = '';
  document.body.appendChild(div);
} else {
  requestAnimationFrame(() => {
    boot.hidden = true;
    formScreen.hidden = false;
    if (tgUser?.first_name) {
      greeting.textContent = t('hiName', { name: tgUser.first_name });
    }
    applyTranslations();
  });
  initForm();
  initConfetti();
}

// ═════════════════════════════════════════════════════════════════════════════════════
// LANGUAGE UI
// ═════════════════════════════════════════════════════════════════════════════════════
langTrigger.addEventListener('click', () => {
  haptic('light');
  langModal.hidden = false;
  updateActiveLangOption();
});

langBackdrop.addEventListener('click', () => {
  langModal.hidden = true;
});

document.querySelectorAll('.lang-option').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.lang;
    haptic('selection');
    setLang(lang);
    langModal.hidden = true;
  });
});

function showOrderConfirmation() {
  orderConfirm.hidden = false;
  tg?.MainButton?.hide();
  orderConfirmSubmit.focus();
}

function hideOrderConfirmation() {
  orderConfirm.hidden = true;
  document.getElementById('formSubmitFallback')?.focus();
}

orderConfirmCancel.addEventListener('click', () => {
  orderConfirmed = false;
  hideOrderConfirmation();
});

orderConfirmBackdrop.addEventListener('click', () => {
  orderConfirmed = false;
  hideOrderConfirmation();
});

orderConfirmSubmit.addEventListener('click', () => {
  orderConfirmed = true;
  hideOrderConfirmation();
  handleSubmit(new Event('submit', { cancelable: true }));
});

document.addEventListener('keydown', (event) => {
  if (orderConfirm.hidden || event.key !== 'Escape') return;
  event.preventDefault();
  orderConfirmed = false;
  hideOrderConfirmation();
});

themeToggle.addEventListener('click', () => {
  themeMode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(THEME_STORAGE_KEY, themeMode); } catch {}
  applyTheme();
  updateThemeToggle();
  haptic('selection');
});

const systemThemeQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
systemThemeQuery?.addEventListener('change', () => {
  if (themeMode !== 'system') return;
  applyTheme();
  updateThemeToggle();
});

function updateActiveLangOption() {
  document.querySelectorAll('.lang-option').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });
}

// ═════════════════════════════════════════════════════════════════════════════════════
// FORM
// ═════════════════════════════════════════════════════════════════════════════════════
function initForm() {
  const locBtn = document.getElementById('locBtn');
  const locStatus = document.getElementById('locStatus');
  const photoInput = document.getElementById('photoInput');
  const photoName = document.getElementById('photoName');
  const photoPreview = document.getElementById('photoPreview');
  const copyBtn = document.getElementById('copyBtn');
  const mb = tg?.MainButton;
  mb?.hide();
  const packageItems = document.getElementById('packageItems');
  document.querySelectorAll('input[name="receiverLocationMode"]').forEach((input) => {
    input.addEventListener('change', () => {
      updateReceiverLocationUI();
      updateProgress();
    });
  });
  document.getElementById('receiverMapOpen')?.addEventListener('click', openReceiverMap);
  document.getElementById('receiverMapCancel')?.addEventListener('click', closeReceiverMap);
  document.getElementById('receiverMapClose')?.addEventListener('click', closeReceiverMap);
  document.getElementById('receiverMapBackdrop')?.addEventListener('click', closeReceiverMap);
  document.getElementById('receiverMapConfirm')?.addEventListener('click', async (event) => {
    if (mapSelectionLat == null || mapSelectionLng == null) {
      const mapStatus = document.getElementById('receiverMapStatus');
      mapStatus.textContent = t('receiverMapNotSelected');
      mapStatus.classList.add('error');
      return;
    }

    receiverLat = mapSelectionLat;
    receiverLng = mapSelectionLng;
    receiverAddressLookupState = 'loading';
    receiverMapPlace = '';
    updateReceiverLocationUI();
    updateProgress();
    const confirmButton = event.currentTarget;
    confirmButton.disabled = true;
    confirmButton.textContent = t('receiverAddressLookup');

    try {
      receiverMapPlace = await lookupReceiverAddress(receiverLat, receiverLng);
      const addressInput = document.getElementById('receiverAddress');
      addressInput.value = receiverMapPlace;
      addressInput.dispatchEvent(new Event('input', { bubbles: true }));
      receiverAddressLookupState = 'success';
    } catch (error) {
      console.warn('Could not resolve the receiver map pin to an address.', error);
      receiverAddressLookupState = 'failed';
    } finally {
      confirmButton.disabled = false;
      confirmButton.textContent = t('mapConfirm');
      updateReceiverLocationUI();
      updateProgress();
      closeReceiverMap();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (!document.getElementById('receiverMapModal').hidden && event.key === 'Escape') {
      closeReceiverMap();
    }
  });
  document.getElementById('wizardBack')?.addEventListener('click', () => {
    haptic('selection');
    setWizardStep(currentWizardStep - 1);
  });
  document.getElementById('wizardNext')?.addEventListener('click', handleWizardNext);
  addPackageItem();

  document.getElementById('addPackageItem')?.addEventListener('click', addPackageItem);
  packageItems?.addEventListener('click', (event) => {
    const removeButton = event.target.closest('[data-remove-package-item]');
    if (!removeButton) return;
    const rows = packageItems.querySelectorAll('.package-item-row');
    const row = removeButton.closest('.package-item-row');
    if (rows.length === 1) {
      row.querySelectorAll('input').forEach((input) => { input.value = ''; });
    } else {
      row.remove();
    }
    updateProgress();
  });

  const syncSubmitButton = () => {
    const canSubmit = !submitting;
    if (mb) {
      if (canSubmit) mb.enable();
      else mb.disable();
    }
    if (fallbackBtn) fallbackBtn.disabled = !canSubmit;
    document.getElementById('wizardNext').disabled = !canSubmit;
    document.getElementById('wizardBack').disabled = !canSubmit;
  };

  /* ── Location ── */
  locBtn.addEventListener('click', () => {
    haptic('light');
    if (!navigator.geolocation) {
      locState = { mode: 'error', err: 'Geolocation not supported' };
      updateLocUI();
      return;
    }
    locState = { mode: 'getting', lat: null, lng: null, err: null };
    updateLocUI();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        senderLat = pos.coords.latitude;
        senderLng = pos.coords.longitude;
        locState = { mode: 'set', lat: senderLat, lng: senderLng, err: null };
        updateLocUI();
        updateProgress();
        haptic('success');
      },
      (err) => {
        locState = {
          mode: 'error',
          lat: null,
          lng: null,
          err: err.message || 'Failed',
        };
        updateLocUI();
        haptic('error');
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });

  /* ── Photo ── */
  photoInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    selectedFileName = file.name;
    updatePhotoName();

    const reader = new FileReader();
    reader.onload = (ev) => {
      photoPreview.src = ev.target.result;
      photoPreview.style.display = 'block';
    };
    reader.readAsDataURL(file);

    try {
      showToast('uploading');
      uploadedPhotoUrl = await uploadPhoto(file);
      showToast('uploaded');
    } catch {
      showToast('uploadFailed');
      uploadedPhotoUrl = null;
    }
    const removeBtn = document.getElementById('photoRemove');
    if (removeBtn) removeBtn.hidden = false;
    const zone = document.querySelector('.photo-zone');
    if (zone) zone.classList.add('has-photo');
    updateProgress();
  });

  /* ── Phone format ── */
  const phoneInput = document.getElementById('receiverPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      formatPhoneInput(phoneInput);
      updateReceiverCallLink();
    });
  }

  document.getElementById('inviteReceiverLink')?.addEventListener('click', async (event) => {
    event.preventDefault();
    const message = t('smsInviteMessage');
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Trust Express',
          text: message,
          url: 'https://t.me/truest_et_bot',
        });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(message);
      showToast('inviteCopied');
    } catch {
      window.prompt(t('smsUnavailable'), message);
    }
  });

  /* ── Photo remove ── */
  const photoRemoveBtn = document.getElementById('photoRemove');
  if (photoRemoveBtn) {
    photoRemoveBtn.addEventListener('click', () => {
      uploadedPhotoUrl = null;
      selectedFileName = null;
      document.getElementById('photoInput').value = '';
      document.getElementById('photoPreview').style.display = 'none';
      document.getElementById('photoPreview').src = '';
      document.getElementById('photoName').textContent = t('tapToAdd');
      photoRemoveBtn.hidden = true;
      document.querySelector('.photo-zone').classList.remove('has-photo');
      updateProgress();
      haptic('light');
    });
  }

  /* ── Copy ── */
  copyBtn.addEventListener('click', async () => {
    if (!successData?.tracking) return;
    try {
      await navigator.clipboard.writeText(successData.tracking);
      showToast('copiedToast');
      haptic('success');
    } catch {
      showToast('copiedToast');
    }
  });

  /* ── MainButton ── */
  const fallbackBtn = document.getElementById('formSubmitFallback');
  if (mb) {
    mbState = 'submit';
    mb.setText(t('createOrder'));
    mb.offClick();
  }

  // Fallback HTML submit button (works even if Telegram MainButton has issues)
  if (fallbackBtn) {
    fallbackBtn.addEventListener('click', (e) => {
      e.preventDefault();
      handleWizardAction();
    });
  }

  // Clear field error on user input, validate + track progress
  form.addEventListener('input', (e) => {
    document.querySelectorAll('.field').forEach((f) => f.classList.remove('field-error'));
    if (e.target && e.target.id) validateField(e.target.id);
    updateProgress();
    updateReceiverLocationUI();
    syncSubmitButton();
  });
  form.addEventListener('change', syncSubmitButton);

  // Auto-focus first field
  // Initial progress
  updateProgress();
  syncSubmitButton();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    handleWizardAction();
  });
}

// ═════════════════════════════════════════════════════════════════════════════════════
// STATE RENDERERS
// ═════════════════════════════════════════════════════════════════════════════════════
function updateLocUI() {
  const locBtn = document.getElementById('locBtn');
  const locStatus = document.getElementById('locStatus');
  if (!locBtn || !locStatus) return;

  if (locState.mode === 'idle') {
    locBtn.textContent = t('shareLocation');
    locBtn.disabled = false;
    locStatus.textContent = t('locationNotShared');
    locStatus.className = 'loc-status';
  } else if (locState.mode === 'getting') {
    locBtn.textContent = t('getting');
    locBtn.disabled = true;
    locStatus.textContent = t('gettingLocation');
    locStatus.className = 'loc-status';
  } else if (locState.mode === 'set') {
    locBtn.textContent = t('reshareLocation');
    locBtn.disabled = false;
    locStatus.textContent = `✓ ${locState.lat.toFixed(5)}, ${locState.lng.toFixed(5)}`;
    locStatus.className = 'loc-status ok';
  } else if (locState.mode === 'error') {
    locBtn.textContent = t('retryLocation');
    locBtn.disabled = false;
    locStatus.textContent = `✗ ${locState.err}`;
    locStatus.className = 'loc-status err';
  }
}

function updatePhotoName() {
  const el = document.getElementById('photoName');
  if (!el) return;
  el.textContent = selectedFileName || t('tapToAdd');
}

function updateErrorUI() {
  if (!errorEl) return;
  if (errorState.key) {
    errorEl.textContent = t(errorState.key, errorState.vars);
    errorEl.hidden = false;
  } else {
    errorEl.hidden = true;
  }
}

function updateSuccessUI() {
  if (!successData) return;
  const detail = document.getElementById('success-detail');
  if (!detail) return;

  detail.innerHTML = '';

  const row1 = document.createElement('div');
  const lbl1 = document.createElement('strong');
  lbl1.textContent = t('tracking');
  const val1 = document.createElement('span');
  val1.textContent = successData.tracking;
  row1.appendChild(lbl1);
  row1.appendChild(val1);
  detail.appendChild(row1);

  if (successData.fee != null) {
    const row2 = document.createElement('div');
    const lbl2 = document.createElement('strong');
    lbl2.textContent = t('fee');
    const val2 = document.createElement('span');
    val2.textContent = `${successData.fee} ETB`;
    row2.appendChild(lbl2);
    row2.appendChild(val2);
    detail.appendChild(row2);
  }
}

function updateMainButton() {
  const mb = tg?.MainButton;
  if (!mb) return;
  if (mbState === 'submit') mb.setText(t('createOrder'));
  else if (mbState === 'next') mb.setText(t('next'));
  else if (mbState === 'loading') mb.setText(t('creating'));
  else if (mbState === 'close') mb.setText(t('close'));
}

// ═════════════════════════════════════════════════════════════════════════════════════
// SUBMIT
// ═════════════════════════════════════════════════════════════════════════════════════
async function handleSubmit(e) {
  e.preventDefault();
  if (submitting) return;

  errorState = { key: null, vars: null };
  updateErrorUI();

  const data = Object.fromEntries(new FormData(form).entries());
  const receiverName = String(data.receiverName ?? '').trim();
  const receiverPhone = String(data.receiverPhone ?? '').replace(/\s/g, '');
  const receiverAddress = String(data.receiverAddress ?? '').trim();
  const receiverLocationMode = String(data.receiverLocationMode ?? 'RECEIVER');
  const items = getPackageItems();
  const itemDescription = items.map((item) => item.name).join(', ');
  const weighedItems = items.filter((item) => item.weightKg != null);
  const weightKg = Number(weighedItems.reduce((total, item) => total + item.weightKg, 0).toFixed(2));
  const senderAddress = String(data.senderAddress ?? '').trim() || undefined;

  if (!receiverName || receiverName.length < 2) {
    return showErrorKey('errName');
  }
  if (!/^(\+?251|0)?9\d{8}$/.test(receiverPhone)) {
    return showErrorKey('errPhone');
  }
  if (receiverAddress && receiverAddress.length < 3) {
    return showErrorKey('errDeliveryAddress');
  }
  if (receiverLocationMode === 'SENDER_MAP' &&
      (receiverLat == null || receiverLng == null)) {
    return showErrorKey('errReceiverLocation');
  }
  if (!senderAddress && (senderLat == null || senderLng == null)) {
    return showErrorKey('errPickupLocation');
  }
  if (!items.length || items.some((item) => item.name.length < 2)) {
    return showErrorKey('errItem');
  }
  if (itemDescription.length > 255) {
    return showErrorKey('errItemsLong');
  }
  if (items.some((item) => item.weightInvalid || (item.weightKg != null &&
      (!Number.isFinite(item.weightKg) || item.weightKg < 0.01 || item.weightKg > 5000))) ||
      (weighedItems.length > 0 && weightKg > 5000)) {
    return showErrorKey('errWeight');
  }

  const payload = {
    receiverName,
    receiverPhone,
    receiverLocationSource: receiverLocationMode,
    ...(receiverAddress ? { receiverAddress } : {}),
    ...(receiverLocationMode === 'SENDER_MAP'
      ? { receiverLat, receiverLng }
      : {}),
    itemDescription,
    items: items.map((item) => ({
      name: item.name,
      ...(item.weightKg != null ? { weightKg: item.weightKg } : {}),
    })),
    ...(weighedItems.length > 0 ? { weightKg } : {}),
    paymentParty: data.paymentParty === 'RECEIVER' ? 'RECEIVER' : 'SENDER',
    ...(senderAddress ? { senderAddress } : {}),
    ...(senderLat != null && senderLng != null ? { senderLat, senderLng } : {}),
    ...(uploadedPhotoUrl ? { photoUrl: uploadedPhotoUrl } : {}),
  };

  if (!orderConfirmed) {
    showOrderConfirmation();
    return;
  }
  orderConfirmed = false;

  submitting = true;
  haptic('medium');

  // Show visible loading feedback so the user knows something is happening
  const formLoadingOverlay = document.getElementById('formLoadingOverlay');
  if (formLoadingOverlay) {
    formLoadingOverlay.hidden = false;
    // reflow then show
    void formLoadingOverlay.offsetWidth;
    formLoadingOverlay.classList.add('visible');
  }
  showToast('creating');

  const mb = tg?.MainButton;
  mbState = 'loading';
  if (mb) {
    mb.setText(t('creating'));
    mb.showProgress(true);
    mb.disable();
  }
  // Disable form fields while submitting
  form.querySelectorAll('input, textarea, button, select').forEach((el) => {
    el.disabled = true;
  });

  try {
    const res = await fetch(
      `${API_BASE}/api/v1/telegram/webapp/create-order`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `tma ${tg?.initData ?? ''}`,
        },
        body: JSON.stringify(payload),
      },
    );

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message || body.error || `HTTP ${res.status}`;
      throw new Error(msg);
    }

    const order = body.order ?? body.data?.order ?? body.data ?? body;
    showSuccess(order);
    haptic('success');

    // Clean up loading state on success
    const formLoadingOverlay = document.getElementById('formLoadingOverlay');
    if (formLoadingOverlay) {
      formLoadingOverlay.classList.remove('visible');
      setTimeout(() => { formLoadingOverlay.hidden = true; }, 200);
    }
    form.querySelectorAll('input, textarea, button, select').forEach((el) => {
      el.disabled = false;
    });
  } catch (err) {
    submitting = false;
    mbState = 'submit';
    if (mb) {
      mb.hideProgress();
      mb.setText(t('createOrder'));
      mb.enable();
    }
    const formLoadingOverlay = document.getElementById('formLoadingOverlay');
    if (formLoadingOverlay) {
      formLoadingOverlay.classList.remove('visible');
      setTimeout(() => { formLoadingOverlay.hidden = true; }, 200);
    }
    // Re-enable form fields
    form.querySelectorAll('input, textarea, button, select').forEach((el) => {
      el.disabled = false;
    });
    errorState = { key: null, vars: null };
    errorEl.textContent = err.message || t('errGeneric');
    errorEl.hidden = false;
    errorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    haptic('error');
  }
}

// ═════════════════════════════════════════════════════════════════════════════════════
// SUCCESS
// ═════════════════════════════════════════════════════════════════════════════════════
function showSuccess(order) {
  const tracking = String(
    order.trackingNumber ?? order.tracking ?? order.id ?? '—',
  );
  const fee = order.deliveryFee ?? order.fee ?? null;

  successData = { tracking, fee };
  updateSuccessUI();

  formScreen.hidden = true;
  successScreen.hidden = false;

  // Apply translations to newly-visible success screen
  document.querySelectorAll('#success-screen [data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });

  startConfetti(1800);

  const mb = tg?.MainButton;
  mbState = 'close';
  if (mb) {
    mb.hideProgress();
    mb.setText(t('close'));
    mb.enable();
    mb.offClick();
    mb.onClick(() => {
      haptic('light');
      stopConfetti();
      tg?.close();
    });
    mb.show();
  }
}

// ═════════════════════════════════════════════════════════════════════════════════════
// HELPERS
// ═════════════════════════════════════════════════════════════════════════════════════
const FIELD_FOR_ERROR = {
  errName: 'receiverName',
  errPhone: 'receiverPhone',
  errDeliveryAddress: 'receiverAddress',
  errReceiverLocation: 'receiverMapOpen',
  errPickupLocation: 'senderAddress',
  errItem: 'packageItems',
  errWeight: 'packageItems',
  errItemsLong: 'packageItems',
};

function showErrorKey(key, vars) {
  errorState = { key, vars };
  updateErrorUI();

  // Highlight the offending field
  document.querySelectorAll('.field').forEach((f) => f.classList.remove('field-error'));
  const fieldId = FIELD_FOR_ERROR[key];
  if (fieldId) {
    const el = fieldId === 'packageItems'
      ? key === 'errWeight'
        ? [...document.querySelectorAll('.package-item-weight')].find((input) =>
          input.validity.badInput || input.value.trim() !== '')
        : document.querySelector('.package-item-name')
      : document.getElementById(fieldId);
    if (el) {
      el.closest('.field')?.classList.add('field-error');
      el.focus();
    }
  }

  errorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  haptic('error');
}

async function uploadPhoto(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(`${API_BASE}/api/v1/telegram/webapp/uploads`, {
    method: 'POST',
    headers: { Authorization: `tma ${tg?.initData ?? ''}` },
    body: fd,
  });
  if (!res.ok) throw new Error('Upload failed');
  const data = await res.json();
  return data.url || data.path || null;
}

const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(key, vars) {
  if (!toastEl) return;
  toastState = { key, vars };
  clearTimeout(toastTimer);
  toastEl.textContent = t(key, vars);
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

function haptic(type = 'light') {
  if (!tg?.HapticFeedback) return;
  try {
    if (type === 'success' || type === 'error' || type === 'warning') {
      tg.HapticFeedback.notificationOccurred(type);
    } else if (type === 'selection') {
      tg.HapticFeedback.selectionChanged();
    } else {
      tg.HapticFeedback.impactOccurred(type);
    }
  } catch {}
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}
