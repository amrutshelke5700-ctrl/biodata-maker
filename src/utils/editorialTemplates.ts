import type { AppLanguage } from '../types/biodata';

export type EditorialTemplateId =
  | 'editorial-two-column-split'
  | 'editorial-minimalist'
  | 'editorial-soft-pastel-arch'
  | 'editorial-clean-card-grid'
  | 'editorial-subtle-ivory-gold'
  | 'editorial-monochrome-sharp'
  | 'editorial-terracotta-cream'
  | 'editorial-midnight-luxury';

export interface EditorialTemplateTranslation {
  name: string;
  description: string;
}

export interface EditorialTemplateSpec {
  id: EditorialTemplateId;
  primaryColor: string;
  secondaryColor: string;
  paperColor: string;
  printFriendlyPaperColor: string;
  translations: {
    en: EditorialTemplateTranslation;
    mr: EditorialTemplateTranslation;
    hi: EditorialTemplateTranslation;
  };
}

export const EDITORIAL_TEMPLATES: readonly EditorialTemplateSpec[] = [
  {
    id: 'editorial-two-column-split',
    primaryColor: '#0F172A',
    secondaryColor: '#38BDF8',
    paperColor: '#FFFFFF',
    printFriendlyPaperColor: '#FFFFFF',
    translations: {
      en: {
        name: 'Modern Two-Column Split',
        description: 'Dark navy sidebar with circular portrait & lifestyle tags',
      },
      mr: {
        name: 'आधुनिक टू-कॉलम स्प्लिट',
        description: 'गडद नेव्ही साइडबार, वर्तुळाकार फोटो व स्वच्छ दोन-स्तंभ मांडणी',
      },
      hi: {
        name: 'आधुनिक टू-कॉलम स्प्लिट',
        description: 'डार्क नेवी साइडबार, गोल फोटो और साफ दो-कॉलम लेआउट',
      },
    },
  },
  {
    id: 'editorial-minimalist',
    primaryColor: '#111827',
    secondaryColor: '#6B7280',
    paperColor: '#FFFFFF',
    printFriendlyPaperColor: '#FFFFFF',
    translations: {
      en: {
        name: 'Editorial Minimalist',
        description: 'Pure white canvas, ultra-thin rules & serif headings',
      },
      mr: {
        name: 'एडिटोरियल मिनिमलिस्ट',
        description: 'शुद्ध पांढरा कॅनव्हास, अतिशय नाजूक रेषा व क्लासिक शीर्षके',
      },
      hi: {
        name: 'एडिटोरियल मिनिमलिस्ट',
        description: 'शुद्ध सफेद कैनवास, पतली रेखाएं और एलिगेंट सेरिफ़ शीर्षक',
      },
    },
  },
  {
    id: 'editorial-soft-pastel-arch',
    primaryColor: '#4B6B58',
    secondaryColor: '#B98377',
    paperColor: '#FAF5EE',
    printFriendlyPaperColor: '#FAF5EE',
    translations: {
      en: {
        name: 'Soft Pastel Arch',
        description: 'Sage green & blush beige with arch portrait frame',
      },
      mr: {
        name: 'सॉफ्ट पेस्टल आर्च',
        description: 'सौम्य हिरवा व ब्लश बेज रंगसंगतीसह कमानदार फोटो फ्रेम',
      },
      hi: {
        name: 'सॉफ्ट पेस्टल आर्च',
        description: 'सॉफ्ट सेज ग्रीन और ब्लश बेज के साथ आर्च पोर्ट्रेट फ्रेम',
      },
    },
  },
  {
    id: 'editorial-clean-card-grid',
    primaryColor: '#1E293B',
    secondaryColor: '#4F46E5',
    paperColor: '#F3F4F6',
    printFriendlyPaperColor: '#F3F4F6',
    translations: {
      en: {
        name: 'Clean Card Grid',
        description: 'Modular white cards on soft neutral grid layout',
      },
      mr: {
        name: 'क्लीन कार्ड ग्रिड',
        description: 'सौम्य पार्श्वभूमीवर सुटसुटीत पांढऱ्या कार्ड्सची रचना',
      },
      hi: {
        name: 'क्लीन कार्ड ग्रिड',
        description: 'हल्के न्यूट्रल बैकग्राउंड पर मॉड्यूलर सफेद कार्ड्स',
      },
    },
  },
  {
    id: 'editorial-subtle-ivory-gold',
    primaryColor: '#292524',
    secondaryColor: '#B68D40',
    paperColor: '#FCF9F2',
    printFriendlyPaperColor: '#FCF9F2',
    translations: {
      en: {
        name: 'Subtle Ivory & Gold',
        description: 'Warm ivory paper with minimal geometric corner accents',
      },
      mr: {
        name: 'सटल आयव्हरी व सुवर्ण',
        description: 'हस्तिदंती कागदावर किमान भौमितिक सुवर्ण कोपरे',
      },
      hi: {
        name: 'सटल आइवरी एंड गोल्ड',
        description: 'वार्म आइवरी पेपर पर मिनिमल ज्योमेट्रिक गोल्ड कॉर्नर',
      },
    },
  },
  {
    id: 'editorial-monochrome-sharp',
    primaryColor: '#09090B',
    secondaryColor: '#52525B',
    paperColor: '#FFFFFF',
    printFriendlyPaperColor: '#FFFFFF',
    translations: {
      en: {
        name: 'Monochrome Sharp',
        description: 'High-fashion black, white & cool grey editorial typography',
      },
      mr: {
        name: 'मोनोक्रोम शार्प',
        description: 'हाय-फॅशन काळा, पांढरा व ग्रे टायपोग्राफी-प्रधान नमुना',
      },
      hi: {
        name: 'मोनोक्रोम शार्प',
        description: 'हाई-फैशन ब्लैक, व्हाइट और कूल ग्रे टाइपोग्राफी लेआउट',
      },
    },
  },
  {
    id: 'editorial-terracotta-cream',
    primaryColor: '#A84B31',
    secondaryColor: '#C2654A',
    paperColor: '#FBF6EF',
    printFriendlyPaperColor: '#FBF6EF',
    translations: {
      en: {
        name: 'Terracotta & Cream',
        description: 'Warm cream canvas with terracotta headings & thin line art',
      },
      mr: {
        name: 'टेराकोटा व क्रीम',
        description: 'ऊबदार क्रीम कॅनव्हासवर टेराकोटा शीर्षके व नाजूक रेखाचित्र',
      },
      hi: {
        name: 'टेराकोटा एंड क्रीम',
        description: 'वार्म क्रीम कैनवास पर टेराकोटा शीर्षक और बारीक लाइन-आर्ट',
      },
    },
  },
  {
    id: 'editorial-midnight-luxury',
    primaryColor: '#0F172A',
    secondaryColor: '#D4AF37',
    paperColor: '#0F172A',
    printFriendlyPaperColor: '#FFFDF7',
    translations: {
      en: {
        name: 'Midnight Luxury',
        description: 'Deep navy background with crisp ivory text & gold dividers',
      },
      mr: {
        name: 'मिडनाइट लक्झरी',
        description: 'गडद नेव्ही पार्श्वभूमी, आयव्हरी मजकूर व सुवर्ण रेषा',
      },
      hi: {
        name: 'मिडनाइट लग्ज़री',
        description: 'डीप नेवी बैकग्राउंड, आइवरी टेक्स्ट और गोल्ड डिवाइडर',
      },
    },
  },
] as const;

export const EDITORIAL_TEMPLATE_MAP: Record<string, EditorialTemplateSpec> = Object.fromEntries(
  EDITORIAL_TEMPLATES.map((tpl) => [tpl.id, tpl])
);

export function isEditorialTemplateId(id: string): id is EditorialTemplateId {
  return id in EDITORIAL_TEMPLATE_MAP;
}

export function getEditorialTemplateSpec(id: string): EditorialTemplateSpec | undefined {
  return EDITORIAL_TEMPLATE_MAP[id];
}

export function getEditorialTemplateTranslation(
  id: EditorialTemplateId,
  language: AppLanguage
): EditorialTemplateTranslation {
  const spec = EDITORIAL_TEMPLATE_MAP[id];
  if (!spec) {
    return EDITORIAL_TEMPLATES[0].translations.en;
  }
  if (language === 'mr') return spec.translations.mr;
  if (language === 'hi') return spec.translations.hi;
  return spec.translations.en;
}
