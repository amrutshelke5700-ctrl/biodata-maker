import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import type { Area, Point } from 'react-easy-crop';
import QRCode from 'qrcode';
import {
  Check,
  Circle,
  Contact,
  Download,
  ExternalLink,
  FileDown,
  Globe,
  Image as ImageIcon,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  QrCode,
  RotateCcw,
  RotateCw,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getCroppedImageDataUrl } from '../../utils/cropImage';
import { pushDataLayerEvent, trackToolDownload } from '../../utils/gtm';
import { useToolSampleLoader } from '../../utils/sampleInputGenerator';
import { PartialUiMap, UiLang, pickLocalized } from '../../utils/siteI18n';
import { PostDownloadSuccessBar } from './PostDownloadSuccessBar';
import { ToolShell } from './ToolShell';

interface VisitingCardMakerToolProps {
  uiLang: UiLang;
  isPro?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onToolDownload: () => void;
}

type CardTemplateId =
  | 'minimal-white'
  | 'corporate-navy'
  | 'dark-gold'
  | 'emerald-clinic'
  | 'modern-gradient'
  | 'classic-maroon'
  | 'tech-slate'
  | 'traditional-saffron';

type PhotoCropShape = 'circle' | 'square';

interface VisitingCardData {
  fullName: string;
  designation: string;
  companyName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
  mapsUrl: string;
  upiId: string;
  showUpiQr: boolean;
  photoDataUrl: string;
  photoShape: PhotoCropShape;
}

interface CardTemplateConfig {
  id: CardTemplateId;
  name: string;
  defaultAccent: string;
  cardBg: string;
  cardBgGradient?: string;
  headerBg?: string;
  surfaceTint: string;
  borderColor: string;
  nameColor: string;
  subTextColor: string;
  bodyTextColor: string;
  mutedTextColor: string;
  pillTextColor: string;
  qrBoxBg: string;
  qrBoxBorder: string;
  qrLabelColor: string;
  isDarkCard: boolean;
}

const STORAGE_KEY_VISITING_CARD = 'sadhanbox_visiting_card_v1';
const CARD_WIDTH_PX = 1004;
const CARD_HEIGHT_PX = 650;
const INDIAN_FONT_STACK =
  "'Noto Sans Devanagari', 'Noto Sans Gujarati', 'Noto Sans Bengali', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Kannada', 'Noto Sans Malayalam', 'Noto Sans Gurmukhi', 'Noto Sans Oriya', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

const SAMPLE_CARD_DATA: VisitingCardData = {
  fullName: 'Aarav Deshmukh',
  designation: 'Founder & Digital Consultant',
  companyName: 'Deshmukh Digital Studio',
  tagline: 'Websites • Branding • Social Media & Print Design',
  phone: '+91 98235 67890',
  whatsapp: '+91 98235 67890',
  email: 'hello@deshmukhstudio.in',
  website: 'https://sadhanbox.in',
  address: 'FC Road, Shivajinagar, Pune, Maharashtra 411004',
  mapsUrl: 'https://maps.google.com/?q=Shivajinagar+Pune',
  upiId: 'aarav.deshmukh@upi',
  showUpiQr: false,
  photoDataUrl: '',
  photoShape: 'circle',
};

const EMPTY_CARD_DATA: VisitingCardData = {
  fullName: '',
  designation: '',
  companyName: '',
  tagline: '',
  phone: '',
  whatsapp: '',
  email: '',
  website: '',
  address: '',
  mapsUrl: '',
  upiId: '',
  showUpiQr: false,
  photoDataUrl: '',
  photoShape: 'circle',
};

const CARD_TEMPLATES: CardTemplateConfig[] = [
  {
    id: 'minimal-white',
    name: 'Minimal White',
    defaultAccent: '#1E40AF',
    cardBg: '#FFFFFF',
    surfaceTint: '#F8FAFC',
    borderColor: '#E2E8F0',
    nameColor: '#0F172A',
    subTextColor: '#1E40AF',
    bodyTextColor: '#334155',
    mutedTextColor: '#64748B',
    pillTextColor: '#FFFFFF',
    qrBoxBg: '#F8FAFC',
    qrBoxBorder: '#E2E8F0',
    qrLabelColor: '#334155',
    isDarkCard: false,
  },
  {
    id: 'corporate-navy',
    name: 'Corporate Navy',
    defaultAccent: '#F59E0B',
    cardBg: '#0F2347',
    cardBgGradient: 'linear-gradient(135deg, #0F2347 0%, #173568 100%)',
    surfaceTint: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(255, 255, 255, 0.16)',
    nameColor: '#FFFFFF',
    subTextColor: '#FCD34D',
    bodyTextColor: '#E2E8F0',
    mutedTextColor: '#94A3B8',
    pillTextColor: '#0F172A',
    qrBoxBg: '#FFFFFF',
    qrBoxBorder: '#CBD5E1',
    qrLabelColor: '#E2E8F0',
    isDarkCard: true,
  },
  {
    id: 'dark-gold',
    name: 'Dark Gold',
    defaultAccent: '#D97706',
    cardBg: '#0B0F19',
    cardBgGradient: 'linear-gradient(145deg, #0B0F19 0%, #171D2B 100%)',
    surfaceTint: 'rgba(245, 158, 11, 0.10)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
    nameColor: '#FEF3C7',
    subTextColor: '#FBBF24',
    bodyTextColor: '#E5E7EB',
    mutedTextColor: '#9CA3AF',
    pillTextColor: '#111827',
    qrBoxBg: '#FFFFFF',
    qrBoxBorder: '#F59E0B',
    qrLabelColor: '#FDE68A',
    isDarkCard: true,
  },
  {
    id: 'emerald-clinic',
    name: 'Emerald Clinic',
    defaultAccent: '#059669',
    cardBg: '#FFFFFF',
    headerBg: '#ECFDF5',
    surfaceTint: '#F0FDF4',
    borderColor: '#A7F3D0',
    nameColor: '#064E3B',
    subTextColor: '#059669',
    bodyTextColor: '#1E293B',
    mutedTextColor: '#475569',
    pillTextColor: '#FFFFFF',
    qrBoxBg: '#F0FDF4',
    qrBoxBorder: '#6EE7B7',
    qrLabelColor: '#065F46',
    isDarkCard: false,
  },
  {
    id: 'modern-gradient',
    name: 'Modern Gradient',
    defaultAccent: '#38BDF8',
    cardBg: '#1E3A8A',
    cardBgGradient: 'linear-gradient(135deg, #1E3A8A 0%, #4338CA 52%, #6D28D9 100%)',
    surfaceTint: 'rgba(255, 255, 255, 0.12)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    nameColor: '#FFFFFF',
    subTextColor: '#BAE6FD',
    bodyTextColor: '#F1F5F9',
    mutedTextColor: '#CBD5E1',
    pillTextColor: '#0F172A',
    qrBoxBg: '#FFFFFF',
    qrBoxBorder: 'rgba(255, 255, 255, 0.45)',
    qrLabelColor: '#E0F2FE',
    isDarkCard: true,
  },
  {
    id: 'classic-maroon',
    name: 'Classic Maroon',
    defaultAccent: '#881337',
    cardBg: '#FFFDF8',
    headerBg: '#FFF1F2',
    surfaceTint: '#FFF5F5',
    borderColor: '#FECDD3',
    nameColor: '#4C0519',
    subTextColor: '#9F1239',
    bodyTextColor: '#27272A',
    mutedTextColor: '#71717A',
    pillTextColor: '#FFFFFF',
    qrBoxBg: '#FFFFFF',
    qrBoxBorder: '#FDA4AF',
    qrLabelColor: '#881337',
    isDarkCard: false,
  },
  {
    id: 'tech-slate',
    name: 'Tech Slate',
    defaultAccent: '#0EA5E9',
    cardBg: '#0F172A',
    cardBgGradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
    surfaceTint: 'rgba(56, 189, 248, 0.10)',
    borderColor: '#334155',
    nameColor: '#F8FAFC',
    subTextColor: '#38BDF8',
    bodyTextColor: '#CBD5E1',
    mutedTextColor: '#94A3B8',
    pillTextColor: '#FFFFFF',
    qrBoxBg: '#FFFFFF',
    qrBoxBorder: '#38BDF8',
    qrLabelColor: '#CBD5E1',
    isDarkCard: true,
  },
  {
    id: 'traditional-saffron',
    name: 'Traditional Saffron',
    defaultAccent: '#EA580C',
    cardBg: '#FFFBF2',
    headerBg: '#FFF7ED',
    surfaceTint: '#FFEDD5',
    borderColor: '#FDBA74',
    nameColor: '#431407',
    subTextColor: '#C2410C',
    bodyTextColor: '#292524',
    mutedTextColor: '#78716C',
    pillTextColor: '#FFFFFF',
    qrBoxBg: '#FFFFFF',
    qrBoxBorder: '#FB923C',
    qrLabelColor: '#9A3412',
    isDarkCard: false,
  },
];

const PRESET_ACCENT_COLORS = [
  '#1E40AF',
  '#059669',
  '#D97706',
  '#881337',
  '#EA580C',
  '#0EA5E9',
  '#7C3AED',
];

interface ToolCopy {
  shellTitle: string;
  shellSubtitle: string;
  templatesHeading: string;
  accentLabel: string;
  resetAccentBtn: string;
  photoSectionTitle: string;
  uploadPhotoBtn: string;
  changePhotoBtn: string;
  removePhotoBtn: string;
  shapeCircle: string;
  shapeSquare: string;
  personalSectionTitle: string;
  fullNameLabel: string;
  fullNamePh: string;
  designationLabel: string;
  designationPh: string;
  companyLabel: string;
  companyPh: string;
  taglineLabel: string;
  taglinePh: string;
  contactSectionTitle: string;
  phoneLabel: string;
  phonePh: string;
  whatsappLabel: string;
  whatsappPh: string;
  emailLabel: string;
  emailPh: string;
  websiteLabel: string;
  websitePh: string;
  addressLabel: string;
  addressPh: string;
  mapsLabel: string;
  mapsPh: string;
  upiLabel: string;
  upiPh: string;
  upiToggleLabel: string;
  upiToggleHint: string;
  loadSampleBtn: string;
  clearAllBtn: string;
  previewTitle: string;
  previewSubtitle: string;
  downloadPdfBtn: string;
  downloadPngBtn: string;
  downloadVcfBtn: string;
  exportingText: string;
  exportErrorText: string;
  vcardQrLabel: string;
  upiQrLabel: string;
  tapCallLabel: string;
  tapWhatsappLabel: string;
  tapEmailLabel: string;
  tapWebsiteLabel: string;
  tapMapsLabel: string;
  interactiveHint: string;
  cropTitle: string;
  cropSubtitle: string;
  cropSaveBtn: string;
  cropCancelBtn: string;
  cropRotateBtn: string;
  scriptHint: string;
}

const TOOL_COPY: PartialUiMap<ToolCopy> = {
  en: {
    shellTitle: 'Free Digital Visiting Card Maker Online',
    shellSubtitle:
      'Design a professional digital visiting card in Marathi, Hindi, English & all Indian scripts. Download an Interactive Clickable PDF, 1004×650 PNG & .vcf Contact with vCard QR.',
    templatesHeading: '1. Choose Template & Accent Color',
    accentLabel: 'Custom Accent',
    resetAccentBtn: 'Reset',
    photoSectionTitle: 'Profile Photo / Business Logo',
    uploadPhotoBtn: 'Upload Photo / Logo',
    changePhotoBtn: 'Change',
    removePhotoBtn: 'Remove',
    shapeCircle: 'Circle',
    shapeSquare: 'Square',
    personalSectionTitle: '2. Personal & Business Details',
    fullNameLabel: 'Full Name',
    fullNamePh: 'e.g. Aarav Deshmukh / आरव देशमुख',
    designationLabel: 'Designation / Role',
    designationPh: 'e.g. Founder & Consultant',
    companyLabel: 'Company / Shop Name',
    companyPh: 'e.g. Deshmukh Digital Studio',
    taglineLabel: 'Tagline / Services',
    taglinePh: 'e.g. Websites • Branding • Print Design',
    contactSectionTitle: '3. Contact, Action Links & Optional UPI QR',
    phoneLabel: 'Phone Number',
    phonePh: '+91 98235 67890',
    whatsappLabel: 'WhatsApp Number',
    whatsappPh: '+91 98235 67890',
    emailLabel: 'Email Address',
    emailPh: 'hello@company.in',
    websiteLabel: 'Website URL',
    websitePh: 'https://sadhanbox.in',
    addressLabel: 'Short Address',
    addressPh: 'FC Road, Pune, Maharashtra 411004',
    mapsLabel: 'Google Maps Location Link',
    mapsPh: 'https://maps.google.com/?q=...',
    upiLabel: 'Optional UPI ID',
    upiPh: 'yourname@upi',
    upiToggleLabel: 'Display Scannable UPI Payment QR Badge',
    upiToggleHint: 'Adds a Pay-via-UPI QR badge on your card alongside the Contact QR.',
    loadSampleBtn: 'Load Sample',
    clearAllBtn: 'Clear',
    previewTitle: 'Live Visiting Card Preview',
    previewSubtitle: '1004 × 650 px · Auto vCard QR · Zero Watermarks',
    downloadPdfBtn: 'Download Interactive PDF',
    downloadPngBtn: 'Download PNG (1004×650)',
    downloadVcfBtn: 'Download Contact (.vcf)',
    exportingText: 'Generating...',
    exportErrorText: 'Could not generate file. Please try again.',
    vcardQrLabel: 'Scan to Save Contact',
    upiQrLabel: 'Scan to Pay (UPI)',
    tapCallLabel: 'Call',
    tapWhatsappLabel: 'WhatsApp',
    tapEmailLabel: 'Email',
    tapWebsiteLabel: 'Website',
    tapMapsLabel: 'Location',
    interactiveHint:
      'Interactive PDF includes real clickable hyperlinks on Phone, WhatsApp, Email, Website & Google Maps buttons.',
    cropTitle: 'Crop Photo / Logo',
    cropSubtitle: 'Choose Circular or Square crop, zoom, or rotate for your visiting card.',
    cropSaveBtn: 'Apply Crop',
    cropCancelBtn: 'Cancel',
    cropRotateBtn: 'Rotate 90°',
    scriptHint:
      'Supports Marathi (मराठी), Hindi (हिंदी), Gujarati, Tamil, Telugu, Kannada, Bengali, Punjabi & English.',
  },
  mr: {
    shellTitle: 'मोफत डिजिटल व्हिजिटिंग कार्ड मेकर ऑनलाइन',
    shellSubtitle:
      'मराठी, हिंदी, इंग्रजी आणि सर्व भारतीय भाषांमध्ये आकर्षक डिजिटल व्हिजिटिंग कार्ड बनवा. क्लिकेबल PDF, 1004×650 PNG आणि .vcf कॉन्टॅक्ट त्वरित डाउनलोड करा.',
    templatesHeading: '१. टेम्प्लेट व मुख्य रंग निवडा',
    accentLabel: 'मुख्य रंग',
    resetAccentBtn: 'रीसेट',
    photoSectionTitle: 'प्रोफाइल फोटो / बिझनेस लोगो',
    uploadPhotoBtn: 'फोटो / लोगो निवडा',
    changePhotoBtn: 'बदला',
    removePhotoBtn: 'काढा',
    shapeCircle: 'गोलाकार',
    shapeSquare: 'चौकोनी',
    personalSectionTitle: '२. वैयक्तिक व व्यवसायाची माहिती',
    fullNameLabel: 'पूर्ण नाव',
    fullNamePh: 'उदा. आरव देशमुख / Aarav Deshmukh',
    designationLabel: 'पद / भूमिका',
    designationPh: 'उदा. संस्थापक व डिजिटल सल्लागार',
    companyLabel: 'कंपनी / दुकानाचे नाव',
    companyPh: 'उदा. देशमुख डिजिटल स्टुडिओ',
    taglineLabel: 'टॅगलाइन / सेवा',
    taglinePh: 'उदा. वेबसाइट्स • ब्रँडिंग • प्रिंट डिझाईन',
    contactSectionTitle: '३. संपर्क, अ‍ॅक्शन लिंक्स व ऐच्छिक UPI QR',
    phoneLabel: 'फोन नंबर',
    phonePh: '+91 98235 67890',
    whatsappLabel: 'WhatsApp नंबर',
    whatsappPh: '+91 98235 67890',
    emailLabel: 'ईमेल पत्ता',
    emailPh: 'hello@company.in',
    websiteLabel: 'वेबसाइट लिंक',
    websitePh: 'https://sadhanbox.in',
    addressLabel: 'थोडक्यात पत्ता',
    addressPh: 'एफ.सी. रोड, शिवाजीनगर, पुणे',
    mapsLabel: 'Google Maps लोकेशन लिंक',
    mapsPh: 'https://maps.google.com/?q=...',
    upiLabel: 'ऐच्छिक UPI आयडी',
    upiPh: 'yourname@upi',
    upiToggleLabel: 'कार्डवर UPI पेमेंट QR दाखवा',
    upiToggleHint: 'कॉन्टॅक्ट QR सोबतच कार्डवर स्कॅन करून पेमेंट करण्याचा UPI QR जोडतो.',
    loadSampleBtn: 'नमुना भरा',
    clearAllBtn: 'रिकामे करा',
    previewTitle: 'लाइव्ह व्हिजिटिंग कार्ड प्रिव्ह्यू',
    previewSubtitle: '1004 × 650 px · ऑटो vCard QR · वॉटरमार्कशिवाय',
    downloadPdfBtn: 'क्लिकेबल PDF डाउनलोड करा',
    downloadPngBtn: 'PNG डाउनलोड (1004×650)',
    downloadVcfBtn: 'कॉन्टॅक्ट (.vcf) डाउनलोड',
    exportingText: 'तयार होत आहे...',
    exportErrorText: 'फाईल तयार करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.',
    vcardQrLabel: 'संपर्क सेव्ह करण्यासाठी स्कॅन करा',
    upiQrLabel: 'UPI पेमेंटसाठी स्कॅन करा',
    tapCallLabel: 'कॉल',
    tapWhatsappLabel: 'WhatsApp',
    tapEmailLabel: 'ईमेल',
    tapWebsiteLabel: 'वेबसाइट',
    tapMapsLabel: 'लोकेशन',
    interactiveHint:
      'Interactive PDF मध्ये फोन, WhatsApp, ईमेल, वेबसाइट आणि Google Maps बटणांवर थेट क्लिक करता येते.',
    cropTitle: 'फोटो / लोगो क्रॉप करा',
    cropSubtitle: 'गोलाकार किंवा चौकोनी आकार निवडा, झूम करा किंवा ९०° फिरवा.',
    cropSaveBtn: 'क्रॉप लागू करा',
    cropCancelBtn: 'रद्द करा',
    cropRotateBtn: '९०° फिरवा',
    scriptHint:
      'मराठी, हिंदी, गुजराती, तमिळ, तेलुगू, कन्नड, बंगाली, पंजाबी आणि इंग्रजी सर्व लिपी समर्थित.',
  },
  hi: {
    shellTitle: 'फ्री डिजिटल विजिटिंग कार्ड मेकर ऑनलाइन',
    shellSubtitle:
      'मराठी, हिंदी, अंग्रेजी व सभी भारतीय भाषाओं में प्रोफेशनल डिजिटल विजिटिंग कार्ड बनाएं। क्लिकेबल PDF, 1004×650 PNG और .vcf कॉन्टैक्ट तुरंत डाउनलोड करें।',
    templatesHeading: '१. टेम्प्लेट और मुख्य रंग चुनें',
    accentLabel: 'मुख्य रंग',
    resetAccentBtn: 'रीसेट',
    photoSectionTitle: 'प्रोफाइल फोटो / बिजनेस लोगो',
    uploadPhotoBtn: 'फोटो / लोगो अपलोड करें',
    changePhotoBtn: 'बदलें',
    removePhotoBtn: 'हटाएं',
    shapeCircle: 'गोल',
    shapeSquare: 'चौकोर',
    personalSectionTitle: '२. व्यक्तिगत और बिजनेस विवरण',
    fullNameLabel: 'पूरा नाम',
    fullNamePh: 'जैसे: आरव देशमुख / Aarav Deshmukh',
    designationLabel: 'पद / भूमिका',
    designationPh: 'जैसे: फाउंडर एवं डिजिटल कंसल्टेंट',
    companyLabel: 'कंपनी / दुकान का नाम',
    companyPh: 'जैसे: देशमुख डिजिटल स्टूडियो',
    taglineLabel: 'टैगलाइन / सेवाएँ',
    taglinePh: 'जैसे: वेबसाइट्स • ब्रांडिंग • प्रिंट डिज़ाइन',
    contactSectionTitle: '३. संपर्क, एक्शन लिंक और वैकल्पिक UPI QR',
    phoneLabel: 'फोन नंबर',
    phonePh: '+91 98235 67890',
    whatsappLabel: 'WhatsApp नंबर',
    whatsappPh: '+91 98235 67890',
    emailLabel: 'ईमेल पता',
    emailPh: 'hello@company.in',
    websiteLabel: 'वेबसाइट URL',
    websitePh: 'https://sadhanbox.in',
    addressLabel: 'संक्षिप्त पता',
    addressPh: 'एफसी रोड, पुणे, महाराष्ट्र',
    mapsLabel: 'Google Maps लोकेशन लिंक',
    mapsPh: 'https://maps.google.com/?q=...',
    upiLabel: 'वैकल्पिक UPI आईडी',
    upiPh: 'yourname@upi',
    upiToggleLabel: 'कार्ड पर UPI पेमेंट QR दिखाएं',
    upiToggleHint: 'कॉन्टैक्ट QR के साथ कार्ड पर स्कैन करके पेमेंट करने के लिए UPI QR बैज जोड़ता है।',
    loadSampleBtn: 'सैंपल भरें',
    clearAllBtn: 'साफ करें',
    previewTitle: 'लाइव विजिटिंग कार्ड प्रिव्यू',
    previewSubtitle: '1004 × 650 px · ऑटो vCard QR · बिना वॉटरमार्क',
    downloadPdfBtn: 'क्लिकेबल PDF डाउनलोड करें',
    downloadPngBtn: 'PNG डाउनलोड (1004×650)',
    downloadVcfBtn: 'कॉन्टैक्ट (.vcf) डाउनलोड',
    exportingText: 'तैयार हो रहा है...',
    exportErrorText: 'फाइल तैयार नहीं हो सकी। कृपया पुनः प्रयास करें।',
    vcardQrLabel: 'कॉन्टैक्ट सेव करने हेतु स्कैन करें',
    upiQrLabel: 'UPI पेमेंट हेतु स्कैन करें',
    tapCallLabel: 'कॉल',
    tapWhatsappLabel: 'WhatsApp',
    tapEmailLabel: 'ईमेल',
    tapWebsiteLabel: 'वेबसाइट',
    tapMapsLabel: 'लोकेशन',
    interactiveHint:
      'Interactive PDF में फोन, WhatsApp, ईमेल, वेबसाइट और Google Maps बटन सीधे क्लिक करने योग्य होते हैं।',
    cropTitle: 'फोटो / लोगो क्रॉप करें',
    cropSubtitle: 'गोल या चौकोर आकार चुनें, ज़ूम करें या 90° घुमाएँ।',
    cropSaveBtn: 'क्रॉप लागू करें',
    cropCancelBtn: 'रद्द करें',
    cropRotateBtn: '90° घुमाएँ',
    scriptHint:
      'मराठी, हिंदी, गुजराती, तमिल, तेलुगु, कन्नड़, बंगाली, पंजाबी व अंग्रेजी सभी लिपियां समर्थित।',
  },
};

function loadInitialCardData(): VisitingCardData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VISITING_CARD);
    if (!raw) return SAMPLE_CARD_DATA;
    const parsed = JSON.parse(raw) as Partial<VisitingCardData>;
    return { ...SAMPLE_CARD_DATA, ...parsed };
  } catch {
    return SAMPLE_CARD_DATA;
  }
}

function normalizeTelHref(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) return null;
  const cleanedPhone = trimmed.replace(/\D/g, '').replace(/^0+/, '');
  if (!cleanedPhone) return null;
  if (cleanedPhone.length === 10) {
    return `tel:+91${cleanedPhone}`;
  }
  if (trimmed.startsWith('+') || (cleanedPhone.length === 12 && cleanedPhone.startsWith('91'))) {
    return `tel:+${cleanedPhone}`;
  }
  return `tel:${cleanedPhone}`;
}

function normalizeWhatsappHref(whatsapp: string): string | null {
  const cleanedNumber = whatsapp.replace(/\D/g, '').replace(/^0+/, '');
  if (!cleanedNumber) return null;
  const formattedNumber =
    cleanedNumber.length === 10 ? `91${cleanedNumber}` : cleanedNumber;
  return `https://api.whatsapp.com/send?phone=${formattedNumber}`;
}

function normalizeMailtoHref(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return null;
  return `mailto:${trimmed}`;
}

function normalizeWebUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildVcardPayload(data: VisitingCardData): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
  const fullName = data.fullName.trim() || 'Digital Visiting Card';
  lines.push(`FN:${fullName}`);
  lines.push(`N:${fullName};;;;`);
  if (data.companyName.trim()) lines.push(`ORG:${data.companyName.trim()}`);
  if (data.designation.trim()) lines.push(`TITLE:${data.designation.trim()}`);
  if (data.phone.trim()) lines.push(`TEL;TYPE=CELL,VOICE:${data.phone.trim()}`);
  if (data.whatsapp.trim() && data.whatsapp.trim() !== data.phone.trim()) {
    lines.push(`TEL;TYPE=WORK,MSG:${data.whatsapp.trim()}`);
  }
  if (data.email.trim()) lines.push(`EMAIL;TYPE=INTERNET:${data.email.trim()}`);
  const webUrl = normalizeWebUrl(data.website);
  if (webUrl) lines.push(`URL:${webUrl}`);
  if (data.address.trim()) lines.push(`ADR;TYPE=WORK:;;${data.address.trim()};;;;`);
  if (data.tagline.trim()) lines.push(`NOTE:${data.tagline.trim()}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

function buildUpiPayload(upiId: string, payeeName: string): string | null {
  const trimmed = upiId.trim();
  if (!trimmed || !trimmed.includes('@')) return null;
  const params = new URLSearchParams({
    pa: trimmed,
    pn: payeeName.trim() || 'Merchant',
    cu: 'INR',
  });
  return `upi://pay?${params.toString()}`;
}

function slugifyFilename(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'visiting-card';
}

function withHexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(30, 64, 175, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const VisitingCardMakerTool: React.FC<VisitingCardMakerToolProps> = ({
  uiLang,
  isPro = false,
  onBackHome,
  onOpenProModal,
  onToolDownload,
}) => {
  const c = pickLocalized(TOOL_COPY, uiLang);

  const [cardData, setCardData] = useState<VisitingCardData>(loadInitialCardData);
  const [templateId, setTemplateId] = useState<CardTemplateId>('corporate-navy');
  const [customAccent, setCustomAccent] = useState<string>('#F59E0B');
  const [vcardQrDataUrl, setVcardQrDataUrl] = useState<string>('');
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');
  const [isExporting, setIsExporting] = useState<'pdf' | 'png' | 'vcf' | null>(null);
  const [exportError, setExportError] = useState('');
  const [downloadedBytes, setDownloadedBytes] = useState<number | null>(null);

  useToolSampleLoader('/visiting-card-maker', () => {
    setCardData(SAMPLE_CARD_DATA);
    setTemplateId('corporate-navy');
    setCustomAccent('#F59E0B');
    setExportError('');
    setDownloadedBytes(null);
  });

  // Cropper Modal State
  const [rawUploadUrl, setRawUploadUrl] = useState<string>('');
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [cropPoint, setCropPoint] = useState<Point>({ x: 0, y: 0 });
  const [cropZoom, setCropZoom] = useState<number>(1);
  const [cropRotation, setCropRotation] = useState<number>(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [cropShapeDraft, setCropShapeDraft] = useState<PhotoCropShape>('circle');
  const [isCropping, setIsCropping] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const captureRef = useRef<HTMLDivElement | null>(null);
  const [previewScale, setPreviewScale] = useState<number>(0.52);

  const activeTemplate = useMemo(
    () => CARD_TEMPLATES.find((t) => t.id === templateId) || CARD_TEMPLATES[0],
    [templateId]
  );

  // Save draft locally in browser
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VISITING_CARD, JSON.stringify(cardData));
    } catch {
      // Ignore quota errors
    }
  }, [cardData]);

  // Responsive scaling for 1004x650 live card preview
  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const updateScale = () => {
      const avail = el.clientWidth;
      if (avail > 0) {
        setPreviewScale(Math.min(1, avail / CARD_WIDTH_PX));
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Generate Auto vCard QR Code client-side
  useEffect(() => {
    let active = true;
    const payload = buildVcardPayload(cardData);
    void QRCode.toDataURL(payload, {
      width: 300,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setVcardQrDataUrl(url);
      })
      .catch(() => {
        if (active) setVcardQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [cardData]);

  // Generate Optional UPI Payment QR Code client-side
  useEffect(() => {
    let active = true;
    if (!cardData.showUpiQr) {
      setUpiQrDataUrl('');
      return;
    }
    const upiPayload = buildUpiPayload(
      cardData.upiId,
      cardData.companyName || cardData.fullName
    );
    if (!upiPayload) {
      setUpiQrDataUrl('');
      return;
    }
    void QRCode.toDataURL(upiPayload, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setUpiQrDataUrl(url);
      })
      .catch(() => {
        if (active) setUpiQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [cardData.showUpiQr, cardData.upiId, cardData.companyName, cardData.fullName]);

  const handleSelectTemplate = (tpl: CardTemplateConfig) => {
    setTemplateId(tpl.id);
    setCustomAccent(tpl.defaultAccent);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawUploadUrl(reader.result);
        setCropShapeDraft(cardData.photoShape);
        setCropPoint({ x: 0, y: 0 });
        setCropZoom(1);
        setCropRotation(0);
        setIsCropOpen(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleApplyCrop = async () => {
    if (!rawUploadUrl || !croppedAreaPixels) return;
    setIsCropping(true);
    try {
      const croppedUrl = await getCroppedImageDataUrl(
        rawUploadUrl,
        croppedAreaPixels,
        cropRotation,
        600,
        600
      );
      setCardData((prev) => ({
        ...prev,
        photoDataUrl: croppedUrl,
        photoShape: cropShapeDraft,
      }));
      setIsCropOpen(false);
    } finally {
      setIsCropping(false);
    }
  };

  const updateField = <K extends keyof VisitingCardData>(
    key: K,
    value: VisitingCardData[K]
  ) => {
    setCardData((prev) => ({ ...prev, [key]: value }));
  };

  const telHref = normalizeTelHref(cardData.phone);
  const waHref = normalizeWhatsappHref(cardData.whatsapp || cardData.phone);
  const mailHref = normalizeMailtoHref(cardData.email);
  const webHref = normalizeWebUrl(cardData.website);
  const mapsHref = normalizeWebUrl(cardData.mapsUrl);

  const handleDownloadPng = async () => {
    if (!captureRef.current || isExporting) return;
    setExportError('');
    setIsExporting('png');
    try {
      await document.fonts?.ready;
      const { default: html2canvas } = await import('html2canvas');
      const hiResCanvas = await html2canvas(captureRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: activeTemplate.cardBg,
        logging: false,
      });

      const outCanvas = document.createElement('canvas');
      outCanvas.width = CARD_WIDTH_PX;
      outCanvas.height = CARD_HEIGHT_PX;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) throw new Error('Canvas unavailable');
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(hiResCanvas, 0, 0, CARD_WIDTH_PX, CARD_HEIGHT_PX);

      const pngBlob = await new Promise<Blob | null>((resolve) =>
        outCanvas.toBlob((blob) => resolve(blob), 'image/png', 1)
      );
      if (!pngBlob) throw new Error('PNG generation failed');

      const blobUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${slugifyFilename(cardData.companyName || cardData.fullName)}-visiting-card.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

      setDownloadedBytes(pngBlob.size);
      pushDataLayerEvent('file_download', {
        document_type: `visiting_card_${templateId}`,
        file_extension: 'png',
      });
      trackToolDownload('visiting_card_maker', 'png', isPro);
      onToolDownload();
    } catch {
      setExportError(c.exportErrorText);
    } finally {
      setIsExporting(null);
    }
  };

  const handleDownloadInteractivePdf = async () => {
    if (!captureRef.current || isExporting) return;
    setExportError('');
    setIsExporting('pdf');
    try {
      await document.fonts?.ready;
      const rootEl = captureRef.current;
      const rootRect = rootEl.getBoundingClientRect();

      const pdfWidthMm = 210;
      const pdfHeightMm = Number(((CARD_HEIGHT_PX / CARD_WIDTH_PX) * pdfWidthMm).toFixed(2));

      const linkElements = Array.from(
        rootEl.querySelectorAll<HTMLElement>('[data-pdf-link-url]')
      );
      const rawLinksMm = linkElements
        .map((el) => {
          const url = el.getAttribute('data-pdf-link-url') || '';
          const rect = el.getBoundingClientRect();
          if (!url || rootRect.width <= 0 || rootRect.height <= 0 || rect.width <= 0 || rect.height <= 0) {
            return null;
          }
          return {
            url,
            x: ((rect.left - rootRect.left) / rootRect.width) * pdfWidthMm,
            y: ((rect.top - rootRect.top) / rootRect.height) * pdfHeightMm,
            w: (rect.width / rootRect.width) * pdfWidthMm,
            h: (rect.height / rootRect.height) * pdfHeightMm,
          };
        })
        .filter(
          (item): item is {
            url: string;
            x: number;
            y: number;
            w: number;
            h: number;
          } => item !== null
        );

      // Expand each clickable PDF link area by up to 4mm padding while preventing sibling overlap
      const TARGET_PAD_MM = 4;
      const paddedLinks = rawLinksMm.map((item, idx) => {
        let padLeft = Math.min(TARGET_PAD_MM, item.x);
        let padRight = Math.min(TARGET_PAD_MM, pdfWidthMm - (item.x + item.w));
        let padTop = Math.min(TARGET_PAD_MM, item.y);
        let padBottom = Math.min(TARGET_PAD_MM, pdfHeightMm - (item.y + item.h));

        rawLinksMm.forEach((other, otherIdx) => {
          if (idx === otherIdx) return;

          const overlapsVertBand =
            other.y < item.y + item.h + TARGET_PAD_MM &&
            other.y + other.h > item.y - TARGET_PAD_MM;
          if (overlapsVertBand) {
            if (other.x + other.w <= item.x) {
              padLeft = Math.min(padLeft, Math.max(0, (item.x - (other.x + other.w)) / 2));
            }
            if (other.x >= item.x + item.w) {
              padRight = Math.min(padRight, Math.max(0, (other.x - (item.x + item.w)) / 2));
            }
          }

          const overlapsHorizBand =
            other.x < item.x + item.w + TARGET_PAD_MM &&
            other.x + other.w > item.x - TARGET_PAD_MM;
          if (overlapsHorizBand) {
            if (other.y + other.h <= item.y) {
              padTop = Math.min(padTop, Math.max(0, (item.y - (other.y + other.h)) / 2));
            }
            if (other.y >= item.y + item.h) {
              padBottom = Math.min(padBottom, Math.max(0, (other.y - (item.y + item.h)) / 2));
            }
          }
        });

        return {
          url: item.url,
          x: item.x - padLeft,
          y: item.y - padTop,
          w: item.w + padLeft + padRight,
          h: item.h + padTop + padBottom,
        };
      });

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      const canvas = await html2canvas(rootEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: activeTemplate.cardBg,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png', 1);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [pdfWidthMm, pdfHeightMm],
        compress: true,
      });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, pageW, pageH, undefined, 'FAST');

      for (const link of paddedLinks) {
        pdf.link(link.x, link.y, link.w, link.h, { url: link.url });
      }

      const pdfBlob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${slugifyFilename(cardData.companyName || cardData.fullName)}-digital-card.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

      setDownloadedBytes(pdfBlob.size);
      pushDataLayerEvent('file_download', {
        document_type: `visiting_card_${templateId}`,
        file_extension: 'pdf',
      });
      trackToolDownload('visiting_card_maker', 'pdf', isPro);
      onToolDownload();
    } catch {
      setExportError(c.exportErrorText);
    } finally {
      setIsExporting(null);
    }
  };

  const handleDownloadVcf = () => {
    if (isExporting) return;
    setExportError('');
    setIsExporting('vcf');
    try {
      const payload = buildVcardPayload(cardData);
      const vcfBlob = new Blob([payload], { type: 'text/vcard;charset=utf-8' });
      const blobUrl = URL.createObjectURL(vcfBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${slugifyFilename(cardData.fullName || cardData.companyName)}.vcf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);

      setDownloadedBytes(vcfBlob.size);
      pushDataLayerEvent('file_download', {
        document_type: 'visiting_card_vcard',
        file_extension: 'vcf',
      });
      trackToolDownload('visiting_card_maker', 'vcf', isPro);
      onToolDownload();
    } finally {
      setIsExporting(null);
    }
  };

  /**
   * Renders the exact 1004 x 650 px Visiting Card using explicit hex/rgba inline styles
   * so Light/Dark theme overrides never distort card colors and html2canvas captures cleanly.
   */
  const renderCardSurface = (isCaptureNode: boolean) => {
    const t = activeTemplate;
    const accent = customAccent || t.defaultAccent;
    const isClassicFrame = t.id === 'classic-maroon' || t.id === 'traditional-saffron';
    const isSplitHeader = t.id === 'emerald-clinic' || t.id === 'classic-maroon' || t.id === 'traditional-saffron';
    const showUpiBadge = Boolean(cardData.showUpiQr && upiQrDataUrl);

    const displayName = cardData.fullName.trim() || 'Your Full Name';
    const displayRole = cardData.designation.trim();
    const displayCompany = cardData.companyName.trim();
    const displayTagline = cardData.tagline.trim();

    const initials = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    const actionButtons: Array<{
      id: string;
      label: string;
      href: string;
      bg: string;
      color: string;
      border: string;
      icon: React.ReactNode;
    }> = [];

    if (telHref) {
      actionButtons.push({
        id: 'call',
        label: c.tapCallLabel,
        href: telHref,
        bg: accent,
        color: t.pillTextColor,
        border: accent,
        icon: <Phone style={{ width: '15px', height: '15px', flexShrink: 0 }} />,
      });
    }
    if (waHref) {
      actionButtons.push({
        id: 'whatsapp',
        label: c.tapWhatsappLabel,
        href: waHref,
        bg: '#16A34A',
        color: '#FFFFFF',
        border: '#16A34A',
        icon: <MessageCircle style={{ width: '15px', height: '15px', flexShrink: 0 }} />,
      });
    }
    if (mailHref) {
      actionButtons.push({
        id: 'email',
        label: c.tapEmailLabel,
        href: mailHref,
        bg: t.isDarkCard ? 'rgba(255,255,255,0.14)' : '#F1F5F9',
        color: t.isDarkCard ? '#FFFFFF' : '#0F172A',
        border: t.isDarkCard ? 'rgba(255,255,255,0.28)' : '#CBD5E1',
        icon: <Mail style={{ width: '15px', height: '15px', flexShrink: 0 }} />,
      });
    }
    if (webHref) {
      actionButtons.push({
        id: 'website',
        label: c.tapWebsiteLabel,
        href: webHref,
        bg: t.isDarkCard ? 'rgba(255,255,255,0.14)' : '#F1F5F9',
        color: t.isDarkCard ? '#FFFFFF' : '#0F172A',
        border: t.isDarkCard ? 'rgba(255,255,255,0.28)' : '#CBD5E1',
        icon: <Globe style={{ width: '15px', height: '15px', flexShrink: 0 }} />,
      });
    }
    if (mapsHref) {
      actionButtons.push({
        id: 'maps',
        label: c.tapMapsLabel,
        href: mapsHref,
        bg: t.isDarkCard ? 'rgba(255,255,255,0.14)' : '#F1F5F9',
        color: t.isDarkCard ? '#FFFFFF' : '#0F172A',
        border: t.isDarkCard ? 'rgba(255,255,255,0.28)' : '#CBD5E1',
        icon: <MapPin style={{ width: '15px', height: '15px', flexShrink: 0 }} />,
      });
    }

    return (
      <div
        ref={isCaptureNode ? captureRef : undefined}
        data-preserve-light="true"
        style={{
          width: `${CARD_WIDTH_PX}px`,
          height: `${CARD_HEIGHT_PX}px`,
          backgroundColor: t.cardBg,
          backgroundImage: t.cardBgGradient || 'none',
          color: t.bodyTextColor,
          fontFamily: INDIAN_FONT_STACK,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
          borderRadius: '24px',
          border: isClassicFrame ? `4px solid ${accent}` : `2px solid ${t.borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isClassicFrame ? '34px 42px 30px 42px' : '36px 44px 30px 44px',
        }}
      >
        {/* Top Accent Strip (non-split cards) */}
        {!isSplitHeader && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '12px',
              backgroundColor: accent,
            }}
          />
        )}

        {/* Decorative subtle glow / corner geometry */}
        <div
          style={{
            position: 'absolute',
            top: '-90px',
            right: '-70px',
            width: '280px',
            height: '280px',
            borderRadius: '9999px',
            backgroundColor: withHexAlpha(accent, t.isDarkCard ? 0.14 : 0.08),
            pointerEvents: 'none',
          }}
        />
        {isClassicFrame && (
          <div
            style={{
              position: 'absolute',
              inset: '10px',
              border: `1.5px solid ${withHexAlpha(accent, 0.35)}`,
              borderRadius: '16px',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Top Band: Photo/Logo + Name/Title/Company + Company Badge */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '28px',
            backgroundColor: isSplitHeader ? withHexAlpha(accent, 0.08) : 'transparent',
            borderRadius: isSplitHeader ? '16px' : '0px',
            padding: isSplitHeader ? '18px 22px' : '6px 0 14px 0',
            borderBottom: isSplitHeader
              ? `2px solid ${withHexAlpha(accent, 0.25)}`
              : `1.5px solid ${t.borderColor}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', minWidth: 0, flex: 1 }}>
            {/* Avatar / Business Logo */}
            <div
              style={{
                width: '124px',
                height: '124px',
                borderRadius: cardData.photoShape === 'circle' ? '9999px' : '20px',
                overflow: 'hidden',
                flexShrink: 0,
                backgroundColor: t.isDarkCard ? 'rgba(255,255,255,0.1)' : '#F1F5F9',
                border: `4px solid ${accent}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
              }}
            >
              {cardData.photoDataUrl ? (
                <img
                  src={cardData.photoDataUrl}
                  alt={displayName}
                  width={124}
                  height={124}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              ) : (
                <span
                  style={{
                    fontSize: '40px',
                    fontWeight: 800,
                    color: accent,
                    letterSpacing: '0.02em',
                  }}
                >
                  {initials || 'SB'}
                </span>
              )}
            </div>

            {/* Name, Role, Company & Tagline */}
            <div style={{ minWidth: 0, flex: 1 }}>
              {displayCompany && (
                <div
                  style={{
                    display: 'inline-block',
                    fontSize: '15px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: accent,
                    textTransform: 'uppercase',
                    marginBottom: '6px',
                  }}
                >
                  {displayCompany}
                </div>
              )}
              <div
                style={{
                  fontSize: '36px',
                  fontWeight: 800,
                  lineHeight: 1.18,
                  color: t.nameColor,
                  wordBreak: 'break-word',
                }}
              >
                {displayName}
              </div>
              {displayRole && (
                <div
                  style={{
                    fontSize: '20px',
                    fontWeight: 600,
                    color: t.subTextColor,
                    marginTop: '4px',
                    lineHeight: 1.3,
                  }}
                >
                  {displayRole}
                </div>
              )}
              {displayTagline && (
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: t.mutedTextColor,
                    marginTop: '7px',
                    lineHeight: 1.35,
                  }}
                >
                  {displayTagline}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Middle Content: Contact Info Rows (Left) + Auto vCard QR & Optional UPI QR (Right) */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '28px',
            flex: 1,
            paddingTop: '18px',
            paddingBottom: '16px',
          }}
        >
          {/* Contact Details List */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '11px',
            }}
          >
            {cardData.phone.trim() &&
              (isCaptureNode || !telHref ? (
                <div
                  data-pdf-link-url={telHref || undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: t.bodyTextColor,
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Phone style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-word' }}>{cardData.phone.trim()}</span>
                </div>
              ) : (
                <a
                  href={telHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '18px',
                    fontWeight: 600,
                    color: t.bodyTextColor,
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Phone style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-word' }}>{cardData.phone.trim()}</span>
                </a>
              ))}

            {cardData.email.trim() &&
              (isCaptureNode || !mailHref ? (
                <div
                  data-pdf-link-url={mailHref || undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '18px',
                    fontWeight: 500,
                    color: t.bodyTextColor,
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Mail style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-all' }}>{cardData.email.trim()}</span>
                </div>
              ) : (
                <a
                  href={mailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '18px',
                    fontWeight: 500,
                    color: t.bodyTextColor,
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Mail style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-all' }}>{cardData.email.trim()}</span>
                </a>
              ))}

            {cardData.website.trim() &&
              (isCaptureNode || !webHref ? (
                <div
                  data-pdf-link-url={webHref || undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '18px',
                    fontWeight: 500,
                    color: t.bodyTextColor,
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Globe style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-all' }}>{cardData.website.trim()}</span>
                </div>
              ) : (
                <a
                  href={webHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '18px',
                    fontWeight: 500,
                    color: t.bodyTextColor,
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Globe style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-all' }}>{cardData.website.trim()}</span>
                </a>
              ))}

            {cardData.address.trim() &&
              (isCaptureNode || !mapsHref ? (
                <div
                  data-pdf-link-url={mapsHref || undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    fontSize: '17px',
                    fontWeight: 500,
                    lineHeight: 1.38,
                    color: t.bodyTextColor,
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <MapPin style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-word', paddingTop: '4px' }}>
                    {cardData.address.trim()}
                  </span>
                </div>
              ) : (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    fontSize: '17px',
                    fontWeight: 500,
                    lineHeight: 1.38,
                    color: t.bodyTextColor,
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      backgroundColor: withHexAlpha(accent, 0.16),
                      color: accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <MapPin style={{ width: '17px', height: '17px' }} />
                  </span>
                  <span style={{ wordBreak: 'break-word', paddingTop: '4px' }}>
                    {cardData.address.trim()}
                  </span>
                </a>
              ))}
          </div>

          {/* Right Side: Scannable vCard QR + Optional UPI Payment QR Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              flexShrink: 0,
            }}
          >
            {showUpiBadge && (
              <div
                style={{
                  backgroundColor: t.surfaceTint,
                  border: `1.5px solid ${t.qrBoxBorder}`,
                  borderRadius: '16px',
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '7px',
                  width: '142px',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: '6px',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <img
                    src={upiQrDataUrl}
                    alt="UPI Payment QR"
                    width={104}
                    height={104}
                    style={{ width: '104px', height: '104px', display: 'block' }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: t.qrLabelColor,
                    textAlign: 'center',
                    lineHeight: 1.2,
                  }}
                >
                  {c.upiQrLabel}
                </span>
              </div>
            )}

            <div
              style={{
                backgroundColor: t.surfaceTint,
                border: `1.5px solid ${t.qrBoxBorder}`,
                borderRadius: '16px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                width: showUpiBadge ? '156px' : '184px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '7px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                }}
              >
                {vcardQrDataUrl ? (
                  <img
                    src={vcardQrDataUrl}
                    alt="vCard QR Code"
                    width={showUpiBadge ? 114 : 142}
                    height={showUpiBadge ? 114 : 142}
                    style={{
                      width: showUpiBadge ? '114px' : '142px',
                      height: showUpiBadge ? '114px' : '142px',
                      display: 'block',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: showUpiBadge ? '114px' : '142px',
                      height: showUpiBadge ? '114px' : '142px',
                      backgroundColor: '#F1F5F9',
                    }}
                  />
                )}
              </div>
              <span
                style={{
                  fontSize: '12.5px',
                  fontWeight: 700,
                  color: t.qrLabelColor,
                  textAlign: 'center',
                  lineHeight: 1.25,
                }}
              >
                {c.vcardQrLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Action Bar (Real Clickable Hyperlinks in Exported PDF) */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            borderTop: `1.5px solid ${t.borderColor}`,
            paddingTop: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {actionButtons.map((btn) =>
              isCaptureNode ? (
                <div
                  key={btn.id}
                  data-pdf-link-url={btn.href}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 15px',
                    borderRadius: '10px',
                    backgroundColor: btn.bg,
                    color: btn.color,
                    border: `1.5px solid ${btn.border}`,
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: 1,
                  }}
                >
                  {btn.icon}
                  <span>{btn.label}</span>
                </div>
              ) : (
                <a
                  key={btn.id}
                  href={btn.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 15px',
                    borderRadius: '10px',
                    backgroundColor: btn.bg,
                    color: btn.color,
                    border: `1.5px solid ${btn.border}`,
                    fontSize: '14px',
                    fontWeight: 700,
                    lineHeight: 1,
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {btn.icon}
                  <span>{btn.label}</span>
                </a>
              )
            )}
          </div>

          {cardData.upiId.trim() && (
            <div
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: t.mutedTextColor,
                padding: '6px 10px',
                borderRadius: '8px',
                backgroundColor: t.surfaceTint,
                border: `1px solid ${t.borderColor}`,
              }}
            >
              UPI: {cardData.upiId.trim()}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <ToolShell
      route="/visiting-card-maker"
      title={c.shellTitle}
      subtitle={c.shellSubtitle}
      uiLang={uiLang}
      isPro={isPro}
      onBackHome={onBackHome}
      onOpenProModal={onOpenProModal}
    >
      <div className="space-y-6">
        {/* 8 Templates Strip + Custom Accent Color Picker */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Palette className="w-4 h-4 text-[#1E40AF] shrink-0" />
              <h2 className="text-xs sm:text-sm font-bold text-slate-900">{c.templatesHeading}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-600">{c.accentLabel}:</span>
              <div className="flex items-center gap-1.5">
                {PRESET_ACCENT_COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setCustomAccent(swatch)}
                    aria-label={`Select accent color ${swatch}`}
                    data-preserve-light="true"
                    style={{ backgroundColor: swatch }}
                    className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                      customAccent.toLowerCase() === swatch.toLowerCase()
                        ? 'border-slate-900 scale-110'
                        : 'border-white'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  aria-label={c.accentLabel}
                  value={customAccent}
                  onChange={(e) => setCustomAccent(e.target.value)}
                  className="w-7 h-7 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() => setCustomAccent(activeTemplate.defaultAccent)}
                className="px-2 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
              >
                {c.resetAccentBtn}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {CARD_TEMPLATES.map((tpl) => {
              const active = tpl.id === templateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`flex flex-col items-start gap-1.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#1E40AF] bg-blue-50 ring-2 ring-[#1E40AF]/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div
                    data-preserve-light="true"
                    style={{
                      backgroundColor: tpl.cardBg,
                      backgroundImage: tpl.cardBgGradient || 'none',
                      borderColor: tpl.borderColor,
                    }}
                    className="w-full h-9 rounded-lg border relative overflow-hidden flex items-center justify-between px-2"
                  >
                    <span
                      data-preserve-light="true"
                      style={{ backgroundColor: tpl.defaultAccent }}
                      className="w-3 h-3 rounded-full shrink-0"
                    />
                    <span
                      data-preserve-light="true"
                      style={{ backgroundColor: tpl.nameColor, opacity: 0.75 }}
                      className="w-8 h-1.5 rounded-full"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-800 leading-tight truncate w-full">
                    {tpl.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Editor & Live Preview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Multilingual Input Form */}
          <div className="lg:col-span-5 space-y-5 min-w-0">
            {/* Quick Action Bar + Multilingual Hint */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-blue-900 leading-snug">
                {c.scriptHint}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setCardData(SAMPLE_CARD_DATA)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-[#1E40AF] bg-white hover:bg-blue-50 border border-blue-200 rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{c.loadSampleBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardData(EMPTY_CARD_DATA)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{c.clearAllBtn}</span>
                </button>
              </div>
            </div>

            {/* Profile Photo / Logo Upload with Circular & Square Crop */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">{c.photoSectionTitle}</span>
                <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => updateField('photoShape', 'circle')}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                      cardData.photoShape === 'circle'
                        ? 'bg-[#1E40AF] text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    <Circle className="w-3 h-3" />
                    <span>{c.shapeCircle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('photoShape', 'square')}
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                      cardData.photoShape === 'square'
                        ? 'bg-[#1E40AF] text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    <Square className="w-3 h-3" />
                    <span>{c.shapeSquare}</span>
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label={c.uploadPhotoBtn}
                onChange={handlePhotoFileChange}
                className="hidden"
              />

              <div className="flex items-center gap-3">
                <div
                  className={`w-16 h-16 shrink-0 border-2 border-slate-300 bg-white overflow-hidden flex items-center justify-center ${
                    cardData.photoShape === 'circle' ? 'rounded-full' : 'rounded-xl'
                  }`}
                >
                  {cardData.photoDataUrl ? (
                    <img
                      src={cardData.photoDataUrl}
                      alt="Uploaded Logo"
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-500" aria-hidden="true" />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{cardData.photoDataUrl ? c.changePhotoBtn : c.uploadPhotoBtn}</span>
                  </button>
                  {cardData.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('photoDataUrl', '')}
                      className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{c.removePhotoBtn}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Personal & Business Details */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-800">{c.personalSectionTitle}</h3>

              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    aria-label={c.fullNameLabel}
                    value={cardData.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder={c.fullNamePh}
                    style={{ fontFamily: INDIAN_FONT_STACK }}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.designationLabel}
                  </label>
                  <input
                    type="text"
                    aria-label={c.designationLabel}
                    value={cardData.designation}
                    onChange={(e) => updateField('designation', e.target.value)}
                    placeholder={c.designationPh}
                    style={{ fontFamily: INDIAN_FONT_STACK }}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.companyLabel}
                  </label>
                  <input
                    type="text"
                    aria-label={c.companyLabel}
                    value={cardData.companyName}
                    onChange={(e) => updateField('companyName', e.target.value)}
                    placeholder={c.companyPh}
                    style={{ fontFamily: INDIAN_FONT_STACK }}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.taglineLabel}
                  </label>
                  <input
                    type="text"
                    aria-label={c.taglineLabel}
                    value={cardData.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                    placeholder={c.taglinePh}
                    style={{ fontFamily: INDIAN_FONT_STACK }}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>
              </div>
            </div>

            {/* Contact, Action Links & Optional UPI Payment QR */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-800">{c.contactSectionTitle}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    aria-label={c.phoneLabel}
                    value={cardData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder={c.phonePh}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.whatsappLabel}
                  </label>
                  <input
                    type="tel"
                    aria-label={c.whatsappLabel}
                    value={cardData.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    placeholder={c.whatsappPh}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.emailLabel}
                  </label>
                  <input
                    type="email"
                    aria-label={c.emailLabel}
                    value={cardData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder={c.emailPh}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.websiteLabel}
                  </label>
                  <input
                    type="url"
                    aria-label={c.websiteLabel}
                    value={cardData.website}
                    onChange={(e) => updateField('website', e.target.value)}
                    placeholder={c.websitePh}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {c.addressLabel}
                </label>
                <textarea
                  rows={2}
                  aria-label={c.addressLabel}
                  value={cardData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder={c.addressPh}
                  style={{ fontFamily: INDIAN_FONT_STACK }}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 resize-y"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {c.mapsLabel}
                </label>
                <input
                  type="url"
                  aria-label={c.mapsLabel}
                  value={cardData.mapsUrl}
                  onChange={(e) => updateField('mapsUrl', e.target.value)}
                  placeholder={c.mapsPh}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    {c.upiLabel}
                  </label>
                  <input
                    type="text"
                    aria-label={c.upiLabel}
                    value={cardData.upiId}
                    onChange={(e) => updateField('upiId', e.target.value)}
                    placeholder={c.upiPh}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20"
                  />
                </div>

                <label className="flex items-start justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3 cursor-pointer">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <QrCode className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" aria-hidden="true" />
                      <span>{c.upiToggleLabel}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{c.upiToggleHint}</p>
                  </div>
                  <input
                    type="checkbox"
                    aria-label={c.upiToggleLabel}
                    checked={cardData.showUpiQr}
                    onChange={(e) => updateField('showUpiQr', e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#1E40AF] cursor-pointer shrink-0"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Live Preview & Download Actions */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-4 min-w-0">
            {/* Download Actions Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{c.previewTitle}</h2>
                  <p className="text-xs text-slate-500">{c.previewSubtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 border border-[#16A34A]/35 text-[11px] font-bold text-[#15803D]">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>vCard QR Ready</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  data-tool-download="true"
                  onClick={() => void handleDownloadInteractivePdf()}
                  disabled={isExporting !== null}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-3 text-xs font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  {isExporting === 'pdf' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <FileDown className="w-4 h-4 shrink-0" />
                  )}
                  <span>{isExporting === 'pdf' ? c.exportingText : c.downloadPdfBtn}</span>
                </button>

                <button
                  type="button"
                  data-tool-download="true"
                  onClick={() => void handleDownloadPng()}
                  disabled={isExporting !== null}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-3 text-xs font-bold text-white bg-red-700 hover:bg-red-800 active:bg-red-900 rounded-xl transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  {isExporting === 'png' ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Download className="w-4 h-4 shrink-0" />
                  )}
                  <span>{isExporting === 'png' ? c.exportingText : c.downloadPngBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadVcf}
                  disabled={isExporting !== null}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-3 text-xs font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Contact className="w-4 h-4 text-[#1E40AF] shrink-0" />
                  <span>{c.downloadVcfBtn}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500 flex items-start gap-1.5 leading-snug">
                <ExternalLink className="w-3.5 h-3.5 text-[#1E40AF] shrink-0 mt-0.5" />
                <span>{c.interactiveHint}</span>
              </p>

              {exportError && (
                <p className="text-xs font-semibold text-rose-600">{exportError}</p>
              )}

              {downloadedBytes !== null && (
                <PostDownloadSuccessBar
                  uiLang={uiLang}
                  route="/visiting-card-maker"
                  toolTitle={c.shellTitle}
                  fileSizeBytes={downloadedBytes}
                />
              )}
            </div>

            {/* Scaled Live Preview Frame */}
            <div className="bg-slate-200/80 border border-slate-300 rounded-2xl p-3 sm:p-5">
              <div ref={previewContainerRef} className="w-full overflow-hidden flex justify-center">
                <div
                  style={{
                    width: `${CARD_WIDTH_PX * previewScale}px`,
                    height: `${CARD_HEIGHT_PX * previewScale}px`,
                    position: 'relative',
                  }}
                >
                  <div
                    className="shadow-2xl rounded-[24px] origin-top-left"
                    style={{
                      width: `${CARD_WIDTH_PX}px`,
                      height: `${CARD_HEIGHT_PX}px`,
                      transform: `scale(${previewScale})`,
                    }}
                  >
                    {renderCardSurface(false)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Offscreen 1:1 Unscaled 1004 x 650 px Capture Node */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-12000px',
          top: 0,
          width: `${CARD_WIDTH_PX}px`,
          height: `${CARD_HEIGHT_PX}px`,
          pointerEvents: 'none',
          opacity: 1,
        }}
      >
        {renderCardSurface(true)}
      </div>

      {/* Photo / Logo Crop Modal (Circular & Square 1:1) */}
      {isCropOpen && rawUploadUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
          role="dialog"
          aria-modal="true"
          onClick={() => !isCropping && setIsCropOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">{c.cropTitle}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{c.cropSubtitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close crop dialog"
                onClick={() => !isCropping && setIsCropOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full h-72 bg-slate-900">
              <Cropper
                image={rawUploadUrl}
                crop={cropPoint}
                zoom={cropZoom}
                rotation={cropRotation}
                aspect={1}
                cropShape={cropShapeDraft === 'circle' ? 'round' : 'rect'}
                onCropChange={setCropPoint}
                onZoomChange={setCropZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setCropShapeDraft('circle')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                      cropShapeDraft === 'circle'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <Circle className="w-3.5 h-3.5" />
                    <span>{c.shapeCircle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCropShapeDraft('square')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer ${
                      cropShapeDraft === 'square'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>{c.shapeSquare}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCropRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{c.cropRotateBtn}</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <ZoomOut className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                <input
                  type="range"
                  aria-label="Zoom level"
                  min={1}
                  max={3}
                  step={0.05}
                  value={cropZoom}
                  onChange={(e) => setCropZoom(Number(e.target.value))}
                  className="flex-1 accent-[#1E40AF]"
                />
                <ZoomIn className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCropOpen(false)}
                  disabled={isCropping}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1">
                    <RotateCcw className="w-3.5 h-3.5" />
                    {c.cropCancelBtn}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleApplyCrop()}
                  disabled={isCropping}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl cursor-pointer inline-flex items-center gap-1.5"
                >
                  {isCropping ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{c.cropSaveBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
};
