// Fictional professionals and the dismissal questions (demo data).
export const PROS = {
  fr: {
    lawyer: [
      { id: 'ar', name: 'Me Amina Rahmani', initials: 'AR', verified: 'Vérifiée · Barreau de Blida', tags: ['Droit du travail', 'Licenciement', 'Sécurité sociale'], years: '11 ans d’exercice', place: 'Blida centre', reply: 'Répond sous 24 h', why: 'Spécialiste des licenciements, même wilaya que vous.' },
      { id: 'sk', name: 'Me Sofiane Kaci', initials: 'SK', verified: 'Vérifié · Barreau de Blida', tags: ['Droit du travail', 'Contrats'], years: '7 ans d’exercice', place: 'Boufarik', reply: 'Répond sous 48 h', why: 'Droit du travail, cabinet à 15 min de chez vous.' },
      { id: 'lo', name: 'Me Lina Ouali', initials: 'LO', verified: 'Vérifiée · Barreau de Blida', tags: ['Droit du travail', 'Contentieux social', 'Commercial'], years: '15 ans d’exercice', place: 'Blida, Ouled Yaïch', reply: 'Répond sous 24 h', why: 'Longue pratique des litiges employeur-salarié.' }
    ],
    notary: [
      { id: 'nb', name: 'Me Nadia Belkacem', initials: 'NB', verified: 'Vérifiée · Chambre des notaires', tags: ['Vente immobilière', 'Succession'], years: '12 ans d’exercice', place: 'Blida centre', reply: 'Répond sous 24 h', why: 'Actes de vente et successions dans votre wilaya.' },
      { id: 'ym', name: 'Me Yacine Merabet', initials: 'YM', verified: 'Vérifié · Chambre des notaires', tags: ['Statuts de société', 'Vente immobilière'], years: '9 ans d’exercice', place: 'Boufarik', reply: 'Répond sous 48 h', why: 'Création de sociétés et transactions immobilières.' }
    ]
  },
  ar: {
    lawyer: [
      { id: 'ar', name: 'الأستاذة أمينة رحماني', initials: 'أر', verified: 'تم التحقق · منظمة المحامين بالبليدة', tags: ['قانون العمل', 'التسريح', 'الضمان الاجتماعي'], years: '11 سنة من الممارسة', place: 'وسط البليدة', reply: 'ترد خلال 24 ساعة', why: 'متخصصة في قضايا التسريح، في نفس ولايتك.' },
      { id: 'sk', name: 'الأستاذ سفيان قاسي', initials: 'سق', verified: 'تم التحقق · منظمة المحامين بالبليدة', tags: ['قانون العمل', 'العقود'], years: '7 سنوات من الممارسة', place: 'بوفاريك', reply: 'يرد خلال 48 ساعة', why: 'قانون العمل، مكتبه على بعد 15 دقيقة منك.' },
      { id: 'lo', name: 'الأستاذة لينا والي', initials: 'لو', verified: 'تم التحقق · منظمة المحامين بالبليدة', tags: ['قانون العمل', 'المنازعات الاجتماعية', 'تجاري'], years: '15 سنة من الممارسة', place: 'البليدة، أولاد يعيش', reply: 'ترد خلال 24 ساعة', why: 'خبرة طويلة في النزاعات بين العامل وصاحب العمل.' }
    ],
    notary: [
      { id: 'nb', name: 'الأستاذة نادية بلقاسم', initials: 'نب', verified: 'تم التحقق · غرفة الموثقين', tags: ['بيع عقار', 'الميراث'], years: '12 سنة من الممارسة', place: 'وسط البليدة', reply: 'ترد خلال 24 ساعة', why: 'عقود البيع والتركات في ولايتك.' },
      { id: 'ym', name: 'الأستاذ ياسين مرابط', initials: 'يم', verified: 'تم التحقق · غرفة الموثقين', tags: ['القانون الأساسي للشركة', 'بيع عقار'], years: '9 سنوات من الممارسة', place: 'بوفاريك', reply: 'يرد خلال 48 ساعة', why: 'تأسيس الشركات والمعاملات العقارية.' }
    ]
  }
};

export const findPro = (lang, id) => [...PROS[lang].lawyer, ...PROS[lang].notary].find((p) => p.id === id);

// Answers are stored by index (0, 1, 2…) so they stay valid when the language changes.
export const QUESTIONS = {
  fr: [
    { text: 'Avez-vous reçu une lettre de licenciement écrite ?', options: ['Oui', 'Non'] },
    { text: 'Quel est votre type de contrat ?', options: ['CDI', 'CDD', 'Je ne sais pas'] },
    { text: 'Quel motif votre employeur a-t-il donné ?', options: ['Faute grave', 'Économique', 'Aucun motif donné'] },
    { text: 'Quand le licenciement a-t-il eu lieu ?', options: ['Moins d’un mois', '1 à 6 mois', 'Plus de 6 mois'] }
  ],
  ar: [
    { text: 'هل استلمت رسالة تسريح مكتوبة؟', options: ['نعم', 'لا'] },
    { text: 'ما نوع عقد عملك؟', options: ['غير محدد المدة', 'محدد المدة', 'لا أعرف'] },
    { text: 'ما السبب الذي قدّمه صاحب العمل؟', options: ['خطأ جسيم', 'سبب اقتصادي', 'لم يُذكر أي سبب'] },
    { text: 'متى تم التسريح؟', options: ['أقل من شهر', 'من شهر إلى 6 أشهر', 'أكثر من 6 أشهر'] }
  ]
};

export const answerText = (lang, answers) => QUESTIONS[lang].map((q, i) => ({ q: q.text, a: q.options[answers[i]] ?? '' }));
