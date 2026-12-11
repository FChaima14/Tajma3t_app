// Scripted answers: used when no AI is connected, or when the AI fails or is slow.
// They follow the same shape as the /api/ask answer, so the screens render both the same way.
import { QUESTIONS } from './data.js';

const SRC_S12 = { url: 'http://demande12s.interieur.gov.dz', date: '11/12/2026' };
const SRC_9011 = { url: 'https://www.joradp.dz', date: '11/12/2026' };

const A = {
  fr: {
    s12: {
      type: 'procedure', tag: 'Démarche administrative', confidence: 'high', next: 'fill_form',
      summary: "Le S12 est l'extrait d'acte de naissance spécial, demandé notamment pour un passeport ou une carte d'identité biométrique.",
      steps: ["Faites la demande au service d'état civil de votre APC, ou en ligne sur le portail 12S du ministère de l'Intérieur.", 'Renseignez vos informations exactement comme sur votre acte de naissance.', 'Suivez votre demande avec son numéro, puis retirez votre S12.'],
      documents: ["Pièce d'identité en cours de validité", "Numéro d'identification national (NIN)"],
      sources: [{ title: "Portail de demande du 12S, ministère de l'Intérieur", ref: 'Service en ligne 12S', ...SRC_S12 }]
    },
    labor: {
      type: 'law', tag: 'Droit du travail', confidence: 'medium', next: 'questions',
      summary: "Le licenciement est encadré par la loi relative aux relations de travail. Il doit reposer sur une faute grave et suivre une procédure précise. Sinon, il est présumé abusif. La réponse dépend de votre situation exacte : quatre questions pour mieux comprendre.",
      sources: [{ title: 'Loi n° 90-11 du 21 avril 1990 relative aux relations de travail', ref: 'Art. 73 et 73-4', ...SRC_9011 }]
    },
    refusal: "Je réponds uniquement à partir des textes officiels algériens. Votre question sort de ce cadre : je n'ai aucune source fiable pour y répondre, donc je ne réponds pas."
  },
  ar: {
    s12: {
      type: 'procedure', tag: 'إجراء إداري', confidence: 'high', next: 'fill_form',
      summary: 'شهادة الميلاد S12 هي المستخرج الخاص من عقد الميلاد، وتُطلب خاصةً لاستخراج جواز السفر أو بطاقة التعريف البيومترية.',
      steps: ['قدّم الطلب لدى مصلحة الحالة المدنية في بلديتك، أو عبر بوابة 12S الإلكترونية لوزارة الداخلية.', 'املأ معلوماتك كما هي مكتوبة في عقد ميلادك تماماً.', 'تابع طلبك برقمه، ثم استلم شهادتك.'],
      documents: ['وثيقة هوية سارية المفعول', 'رقم التعريف الوطني (NIN)'],
      sources: [{ title: 'بوابة طلب شهادة 12S، وزارة الداخلية', ref: 'الخدمة الإلكترونية 12S', ...SRC_S12 }]
    },
    labor: {
      type: 'law', tag: 'قانون العمل', confidence: 'medium', next: 'questions',
      summary: 'التسريح يخضع للقانون المتعلق بعلاقات العمل، ويجب أن يستند إلى خطأ جسيم وأن يتبع إجراءات محددة، وإلا اعتُبر تعسفياً. الجواب يتوقف على وضعيتك بالتحديد: أربعة أسئلة لفهمها أكثر.',
      sources: [{ title: 'القانون رقم 90-11 المؤرخ في 21 أبريل 1990 المتعلق بعلاقات العمل', ref: 'المادتان 73 و73-4', ...SRC_9011 }]
    },
    refusal: 'أجيب فقط انطلاقاً من النصوص الرسمية الجزائرية. سؤالك خارج هذا الإطار: ليس لدي أي مصدر موثوق للإجابة عنه، لذلك لن أجيب.'
  }
};

// Scripted answers are stored by key so they follow the language switch.
export function byKey(k, lang) {
  if (k === 'refusal') return { type: 'refusal', text: A[lang].refusal };
  if (k === 'no_source') return { type: 'no_source' };
  return A[lang][k];
}

export function scriptedAnswer(text) {
  const t = text.toLowerCase();
  if (/maroc|المغرب|tunisie|france|match|foot|météo|الطقس|كرة/.test(t)) return { _k: 'refusal' };
  if (/s\s?12|12\s?s|naissance|الميلاد/.test(t)) return { _k: 's12' };
  if (/licenci|préavis|renvoy|viré|تسريح|طرد|فصل/.test(t)) return { _k: 'labor' };
  return { _k: 'no_source' };
}

export function scriptedBrief(lang, answers) {
  const q = QUESTIONS[lang];
  const o = (i) => q[i].options[answers[i]] ?? '';
  if (lang === 'ar') {
    return {
      facts: ['مارس 2020: توظيف بعقد ' + o(1) + '.', 'تسريح دون إشعار مسبق. رسالة مكتوبة: ' + o(0) + '. التاريخ: ' + o(3) + '.', 'السبب المقدَّم من صاحب العمل: ' + o(2) + '.'],
      parties: 'ياسمين بن سالم، عاملة · [صاحب العمل]، البليدة',
      wants: 'الطعن في التسريح ومعرفة حقوقها في التعويض.',
      articles: 'القانون رقم 90-11 المؤرخ في 21 أبريل 1990، المادتان 73 و73-4',
      open_questions: ['هل يوجد نظام داخلي في المؤسسة؟', 'هل هناك شهود على المقابلة؟']
    };
  }
  return {
    facts: ['Mars 2020 : embauche (contrat : ' + o(1) + ').', 'Licenciement sans préavis. Lettre écrite : ' + o(0).toLowerCase() + '. Date : ' + o(3).toLowerCase() + '.', 'Motif donné par l’employeur : ' + o(2).toLowerCase() + '.'],
    parties: 'Yasmine BENSALEM, salariée · [Employeur], Blida',
    wants: 'Contester le licenciement et connaître ses droits à réparation.',
    articles: 'Loi n° 90-11 du 21 avril 1990, art. 73 et 73-4',
    open_questions: ['Existe-t-il un règlement intérieur ?', 'Des témoins de l’entretien ?']
  };
}

export function scriptedLetter(lang, c) {
  const date = new Date().toLocaleDateString(lang === 'ar' ? 'ar-DZ' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  if (lang === 'ar') {
    return `البليدة، في ${date}

الموضوع: إعذار بخصوص تسريح السيدة ياسمين بن سالم

السيد(ة) [صاحب العمل]،

بصفتي محامية السيدة ياسمين بن سالم، العاملة لديكم منذ مارس 2020، أحيطكم علماً بأن موكّلتي تعرّضت لتسريح دون إشعار مسبق، ${c.brief.facts[2] || ''}

إن هذا التسريح يخالف أحكام المادة 73 من القانون رقم 90-11 المؤرخ في 21 أبريل 1990 المتعلق بعلاقات العمل، المعدّل والمتمّم. وطبقاً للمادة 73-4 من القانون نفسه، فإنه يخوّل موكّلتي الحق في إعادة إدماجها أو، عند التعذّر، في تعويض لا يقل عن أجر ستة أشهر.

لذا، أعذركم بإعادة إدماج موكّلتي مع الاحتفاظ بامتيازاتها المكتسبة، أو بموافاتي باقتراحاتكم للتسوية الودية، في أجل خمسة عشر (15) يوماً من تاريخ استلام هذا الإعذار.

وفي حال عدم الرد، تحتفظ موكّلتي بحقها في إخطار مفتشية العمل ثم القسم الاجتماعي بالمحكمة المختصة.

${c.lawyerName}
محامية`;
  }
  return `Blida, le ${date}

Objet : Mise en demeure, licenciement de Mme Yasmine BENSALEM

Madame, Monsieur,

Agissant en qualité de conseil de Mme Yasmine BENSALEM, employée au sein de votre entreprise depuis mars 2020, je vous informe que ma cliente a fait l'objet d'un licenciement sans préavis. ${c.brief.facts[2] || ''}

Ce licenciement méconnaît les dispositions de l'article 73 de la loi n° 90-11 du 21 avril 1990 relative aux relations de travail, modifiée et complétée. En application de l'article 73-4 de la même loi, il ouvre droit à la réintégration de ma cliente ou, à défaut, à une indemnité qui ne peut être inférieure à six mois de salaire.

En conséquence, je vous mets en demeure, dans un délai de quinze (15) jours à compter de la réception de la présente, de procéder à la réintégration de ma cliente avec maintien de ses avantages acquis, ou de me faire part de vos propositions de règlement amiable.

À défaut, ma cliente se réserve le droit de saisir l'inspection du travail puis la section sociale du tribunal compétent.

Veuillez agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

${c.lawyerName}
Avocate`;
}
