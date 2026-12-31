export const AGE_GROUPS = [
  { id: '3-5', label: '3–5 yrs', title: 'Little Sprout', emoji: '🌱', desc: 'Hours & simple fun' },
  { id: '6-8', label: '6–8 yrs', title: 'Clock Explorer', emoji: '🧭', desc: 'Half & quarter hours' },
  { id: '9-12', label: '9–12 yrs', title: 'Time Master', emoji: '🚀', desc: 'Full minutes & jumps' },
];

export const LANGUAGES = [
  {
    id: 'en',
    label: 'English',
    native: 'English',
    flag: '🇬🇧',
    welcome: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Good night',
    },
    tagline: 'Ready to have fun telling time today?',
  },
  {
    id: 'ta',
    label: 'Tamil',
    native: 'தமிழ்',
    flag: '🇮🇳',
    welcome: {
      morning: 'காலை வணக்கம்',
      afternoon: 'மதிய வணக்கம்',
      evening: 'மாலை வணக்கம்',
      night: 'இனிய இரவு',
    },
    tagline: 'இன்று நேரம் கற்றுக்கொள்ளலாமா?',
  },
  {
    id: 'hi',
    label: 'Hindi',
    native: 'हिन्दी',
    flag: '🇮🇳',
    welcome: {
      morning: 'सुप्रभात',
      afternoon: 'शुभ दोपहर',
      evening: 'शुभ संध्या',
      night: 'शुभ रात्रि',
    },
    tagline: 'आज समय सीखने के लिए तैयार हैं?',
  },
  {
    id: 'es',
    label: 'Spanish',
    native: 'Español',
    flag: '🇪🇸',
    welcome: {
      morning: 'Buenos días',
      afternoon: 'Buenas tardes',
      evening: 'Buenas noches',
      night: 'Dulces sueños',
    },
    tagline: '¿Listo para aprender la hora hoy?',
  },
  {
    id: 'fr',
    label: 'French',
    native: 'Français',
    flag: '🇫🇷',
    welcome: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
      night: 'Bonne nuit',
    },
    tagline: 'Prêt à apprendre l’heure aujourd’hui ?',
  },
];

export function getAgeGroupInfo(ageGroupId = '6-8') {
  return AGE_GROUPS.find((a) => a.id === ageGroupId) || AGE_GROUPS[1];
}

export function getLanguageInfo(langId = 'en') {
  return LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
}

/**
 * Returns a localized, time-of-day welcome message for the child.
 */
export function getLocalizedWelcome(langId = 'en') {
  const info = getLanguageInfo(langId);
  const h = new Date().getHours();
  if (h < 12) return { greeting: info.welcome.morning, tagline: info.tagline, info };
  if (h < 17) return { greeting: info.welcome.afternoon, tagline: info.tagline, info };
  if (h < 20) return { greeting: info.welcome.evening, tagline: info.tagline, info };
  return { greeting: info.welcome.night, tagline: info.tagline, info };
}
