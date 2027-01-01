import type { Language } from "../types";

export const COPY: Record<
  Language,
  {
    welcome: (shop: string) => string;
    btnCatalog: string;
    btnCart: string;
    btnFaq: string;
    btnTrack: string;
    btnLang: string;
    btnCheckout: string;
    btnClearCart: string;
    btnBackMenu: string;
    btnDelivery: string;
    btnPickup: string;
    btnCod: string;
    btnBank: string;
    btnConfirm: string;
    btnCancel: string;
    catalogIntro: string;
    emptyCart: string;
    askFulfillment: string;
    askZone: string;
    askName: string;
    askPhone: string;
    askAddress: string;
    askPayment: string;
    askSlip: string;
    invalidPhone: string;
    faqPrompt: string;
    faqFallback: string;
    trackPrompt: string;
    trackNotFound: (code: string) => string;
    orderPlaced: (code: string, total: string, isBank: boolean) => string;
    langSwitched: string;
  }
> = {
  en: {
    welcome: (shop) =>
      `Ayubowan! Welcome to *${shop}*.\nOrder fresh items right here on WhatsApp. How can I help?`,
    btnCatalog: "Browse Catalog",
    btnCart: "My Cart",
    btnFaq: "FAQ / Help",
    btnTrack: "Track Order",
    btnLang: "Language",
    btnCheckout: "Checkout",
    btnClearCart: "Clear Cart",
    btnBackMenu: "Main Menu",
    btnDelivery: "Delivery",
    btnPickup: "Store Pickup (Free)",
    btnCod: "Cash on Delivery",
    btnBank: "Bank Transfer",
    btnConfirm: "Confirm Order",
    btnCancel: "Cancel",
    catalogIntro: "Pick a category or tap an item to add it to your cart:",
    emptyCart: "Your cart is empty. Browse our catalog to add items.",
    askFulfillment: "How would you like to receive your order?",
    askZone: "Select your delivery area:",
    askName: "Please reply with your full name:",
    askPhone: "Reply with your contact number (e.g. 0771234567):",
    askAddress: "Reply with your full delivery address (house no, street, city):",
    askPayment: "Choose your payment method:",
    askSlip:
      "Please upload a photo of your bank transfer slip (or tap the button below to simulate a slip in demo mode).",
    invalidPhone: "Enter a valid Sri Lankan phone number (10 digits starting with 07 or +94).",
    faqPrompt: "Tap a common question or type your question:",
    faqFallback:
      "Sorry, I didn't catch that. Tap a question below or pick Main Menu to browse.",
    trackPrompt: "Send your order code (e.g. KB-1001):",
    trackNotFound: (code) => `No order found for *${code}*. Check the code and try again.`,
    orderPlaced: (code, total, isBank) =>
      isBank
        ? `Order *${code}* received!\nTotal: *${total}*\nPayment: Bank Transfer (slip sent for owner approval).\nWe'll update you once confirmed.`
        : `Order *${code}* confirmed!\nTotal: *${total}*\nPayment: Cash on Delivery.\nThank you for ordering with us!`,
    langSwitched: "Language updated to English.",
  },
  si: {
    welcome: (shop) =>
      `ආයුබෝවන්! *${shop}* වෙත සාදරයෙන් පිළිගනිමු.\nWhatsApp හරහා පහසුවෙන් ඇණවුම් කරන්න. අද අපි ඔබට කෙසේද උදව් කරන්නේ?`,
    btnCatalog: "නිෂ්පාදන බලන්න",
    btnCart: "මගේ කරත්තය",
    btnFaq: "ප්‍රශ්න / උදව්",
    btnTrack: "ඇණවුම බලන්න",
    btnLang: "භාෂාව",
    btnCheckout: "ඇණවුම් කරන්න",
    btnClearCart: "කරත්තය හිස් කරන්න",
    btnBackMenu: "ප්‍රධාන මෙනුව",
    btnDelivery: "බෙදාහැරීම (Delivery)",
    btnPickup: "වෙළඳසැලෙන් ලබාගන්න",
    btnCod: "භාණ්ඩ ලැබුණු පසු ගෙවන්න (COD)",
    btnBank: "බැංකු මාරුව (Bank Transfer)",
    btnConfirm: "ඇණවුම තහවුරු කරන්න",
    btnCancel: "අවලංගු කරන්න",
    catalogIntro: "ඔබට අවශ්‍ය අයිතම තෝරා කරත්තයට එක් කරන්න:",
    emptyCart: "ඔබේ කරත්තය හිස්. අයිතම එක් කිරීමට නිෂ්පාදන බලන්න.",
    askFulfillment: "ඔබේ ඇණවුම ලබාගැනීමට කැමති කෙසේද?",
    askZone: "බෙදාහැරීමේ ප්‍රදේශය තෝරන්න:",
    askName: "ඔබේ සම්පූර්ණ නම ලියා එවන්න:",
    askPhone: "ඔබේ දුරකථන අංකය එවන්න (උදා: 0771234567):",
    askAddress: "සම්පූර්ණ බෙදාහැරීමේ ලිපිනය එවන්න:",
    askPayment: "ගෙවීමේ ක්‍රමය තෝරන්න:",
    askSlip: "කරුණාකර බැංකු මාරු රිසිට්පතේ (slip) ඡායාරූපය එවන්න:",
    invalidPhone: "වලංගු ශ්‍රී ලංකා දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).",
    faqPrompt: "ප්‍රශ්නයක් තෝරන්න නැතිනම් ටයිප් කරන්න:",
    faqFallback: "සමාවෙන්න, එය පැහැදිලි නැහැ. පහත ප්‍රශ්නයක් තෝරන්න නැතිනම් ප්‍රධාන මෙනුවට යන්න.",
    trackPrompt: "ඔබේ ඇණවුම් අංකය එවන්න (උදා: KB-1001):",
    trackNotFound: (code) => `*${code}* සඳහා ඇණවුමක් හමු නොවීය.`,
    orderPlaced: (code, total, isBank) =>
      isBank
        ? `ඇණවුම *${code}* ලැබුණි!\nමුළු මුදල: *${total}*\nගෙවීම: බැංකු මාරුව (හිමිකරුගේ අනුමැතියෙන් පසු තහවුරු වේ).`
        : `ඇණවුම *${code}* තහවුරු විය!\nමුළු මුදල: *${total}*\nගෙවීම: Cash on Delivery.\nස්තූතියි!`,
    langSwitched: "භාෂාව සිංහලට මාරු කළා.",
  },
  ta: {
    welcome: (shop) =>
      `வணக்கம்! *${shop}* உங்களை வரவேற்கிறது.\nWhatsApp மூலம் எளிதாக ஆர்டர் செய்யுங்கள். எப்படி உதவலாம்?`,
    btnCatalog: "பொருட்கள் பட்டியல்",
    btnCart: "என் கூடை",
    btnFaq: "கேள்விகள் / உதவி",
    btnTrack: "ஆர்டர் நிலை",
    btnLang: "மொழி",
    btnCheckout: "ஆர்டர் செய்க",
    btnClearCart: "கூடையை அழி",
    btnBackMenu: "முதன்மை மெனு",
    btnDelivery: "டெலிவரி",
    btnPickup: "கடையில் பெறுதல்",
    btnCod: "பொருள் கிடைத்த பின் பணம் (COD)",
    btnBank: "வங்கி பரிமாற்றம்",
    btnConfirm: "ஆர்டரை உறுதி செய்",
    btnCancel: "ரத்து செய்",
    catalogIntro: "கூடையில் சேர்க்க பொருளைத் தேர்ந்தெடுக்கவும்:",
    emptyCart: "உங்கள் கூடை காலியாக உள்ளது. பொருட்கள் பட்டியலைப் பார்க்கவும்.",
    askFulfillment: "ஆர்டரை எவ்வாறு பெற விரும்புகிறீர்கள்?",
    askZone: "டெலிவரி பகுதியைத் தேர்ந்தெடுக்கவும்:",
    askName: "உங்கள் முழுப் பெயரை அனுப்பவும்:",
    askPhone: "தொடர்பு எண்ணை அனுப்பவும் (எ.கா: 0771234567):",
    askAddress: "டெலிவரி முகவரியை அனுப்பவும்:",
    askPayment: "கட்டண முறையைத் தேர்ந்தெடுக்கவும்:",
    askSlip: "வங்கி பரிமாற்ற ரசீது (slip) புகைப்படத்தை அனுப்பவும்:",
    invalidPhone: "சரியான இலங்கை தொலைபேசி எண்ணை உள்ளிடவும் (0771234567).",
    faqPrompt: "ஒரு கேள்வியைத் தேர்ந்தெடுக்கவும் அல்லது தட்டச்சு செய்யவும்:",
    faqFallback: "மன்னிக்கவும், புரியவில்லை. கீழே உள்ள கேள்விகளைப் பார்க்கவும்.",
    trackPrompt: "உங்கள் ஆர்டர் எண்ணை அனுப்பவும் (எ.கா: KB-1001):",
    trackNotFound: (code) => `*${code}* என்ற ஆர்டர் கிடைக்கவில்லை.`,
    orderPlaced: (code, total, isBank) =>
      isBank
        ? `ஆர்டர் *${code}* பெறப்பட்டது!\nமொத்தம்: *${total}*\nவங்கி ரசீது சரிபார்ப்புக்குப் பின் உறுதிப்படுத்தப்படும்.`
        : `ஆர்டர் *${code}* உறுதிப்படுத்தப்பட்டது!\nமொத்தம்: *${total}*\nகட்டணம்: Cash on Delivery.\nநன்றி!`,
    langSwitched: "மொழி தமிழுக்கு மாற்றப்பட்டது.",
  },
};
