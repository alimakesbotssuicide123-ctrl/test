import type { IssueType, Language, Severity } from '../types/report.ts';

export interface Translations {
  appName: string;
  regionTag: string;
  toggleLanguageLabel: string;
  nav: {
    home: string;
    report: string;
    reports: string;
    tips: string;
  };
  home: {
    purpose: string;
    officialNotice: string;
    ctaReport: string;
    ctaViewReports: string;
    ctaTips: string;
    reportsCountLabel: (count: number) => string;
    photoAlt: string;
  };
  reportForm: {
    title: string;
    subtitle: string;
    issueLabel: string;
    photoLabel: string;
    photoHint: string;
    photoChange: string;
    photoSelected: string;
    noteLabel: string;
    notePlaceholder: string;
    locationLabel: string;
    useGpsButton: string;
    gpsLoading: string;
    gpsCaptured: string;
    gpsError: string;
    manualLocationLabel: string;
    manualLocationPlaceholder: string;
    submitButton: string;
    submittingButton: string;
    errorMissingPhoto: string;
    errorMissingLocation: string;
    errorImageRead: string;
  };
  issues: Record<IssueType, string>;
  severity: Record<Severity, string>;
  result: {
    loadingTitle: string;
    loadingSubtitle: string;
    title: string;
    savedNotice: string;
    fallbackNotice: string;
    issueHeading: string;
    severityHeading: string;
    summaryHeading: string;
    actionHeading: string;
    locationHeading: string;
    openMaps: string;
    viewReportsBtn: string;
    reportAnotherBtn: string;
  };
  reportList: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptySubtitle: string;
    emptyCta: string;
    openMaps: string;
    fallbackTag: string;
    notePrefix: string;
  };
  tips: {
    title: string;
    subtitle: string;
    items: Array<{
      title: string;
      body: string;
    }>;
  };
  footerNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Mangrove Watch',
    regionTag: 'Al Dhafra, UAE',
    toggleLanguageLabel: 'العربية',
    nav: {
      home: 'Home',
      report: 'Report',
      reports: 'Reports',
      tips: 'Tips',
    },
    home: {
      purpose:
        'Report threats to Al Dhafra mangroves quickly so local teams can act.',
      officialNotice:
        'Supports official environmental monitoring and does not replace it.',
      ctaReport: 'Report a problem',
      ctaViewReports: 'Saved reports',
      ctaTips: 'Visitor tips',
      reportsCountLabel: (count: number) =>
        count === 1 ? '1 saved report' : `${count} saved reports`,
      photoAlt: 'Grey mangrove trees along calm turquoise tidal waters in Al Dhafra, UAE',
    },
    reportForm: {
      title: 'Report a mangrove issue',
      subtitle: 'Add a photo, issue type, and location. Saved right on your device.',
      issueLabel: 'What did you see?',
      photoLabel: 'Photo evidence',
      photoHint: 'Tap to take or upload a photo',
      photoChange: 'Change photo',
      photoSelected: 'Photo attached',
      noteLabel: 'Optional note',
      notePlaceholder: 'Share extra details like tide level, landmarks, or size...',
      locationLabel: 'Location',
      useGpsButton: 'Use my GPS location',
      gpsLoading: 'Finding location...',
      gpsCaptured: 'GPS coordinates attached',
      gpsError: 'Could not read GPS. Please enter the area name below.',
      manualLocationLabel: 'Or type location / landmark',
      manualLocationPlaceholder: 'e.g. Marawah Reserve, Mirfa Lagoon, Sir Bani Yas',
      submitButton: 'Analyze & save report',
      submittingButton: 'Analyzing photo...',
      errorMissingPhoto: 'Please upload or take a photo before submitting.',
      errorMissingLocation: 'Please share GPS coordinates or enter a location name.',
      errorImageRead: 'Could not process this image. Please try another photo.',
    },
    issues: {
      litter: 'Litter',
      oil_sheen: 'Oil sheen',
      damaged_trees: 'Damaged or dead trees',
      vehicle_tracks: 'Vehicle tracks',
      healthy_regrowth: 'Healthy regrowth',
    },
    severity: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    },
    result: {
      loadingTitle: 'Reviewing your report',
      loadingSubtitle: 'Assessing photo and notes for Al Dhafra responders...',
      title: 'Assessment result',
      savedNotice: 'Report saved to this device.',
      fallbackNotice:
        'AI analysis was unavailable, so a standard guide was used. Your report is still saved.',
      issueHeading: 'Detected issue',
      severityHeading: 'Severity',
      summaryHeading: 'Summary',
      actionHeading: 'Suggested action',
      locationHeading: 'Location',
      openMaps: 'Open in Google Maps',
      viewReportsBtn: 'View saved reports',
      reportAnotherBtn: 'Report another issue',
    },
    reportList: {
      title: 'Saved reports',
      subtitle: 'Stored locally on this device with quick map links.',
      emptyTitle: 'No reports saved yet',
      emptySubtitle:
        'When you submit a mangrove observation, it appears here with its photo, severity, time, and map link.',
      emptyCta: 'Report a problem',
      openMaps: 'Google Maps',
      fallbackTag: 'Offline guide',
      notePrefix: 'Note:',
    },
    tips: {
      title: 'Visitor tips',
      subtitle: 'Five simple rules to help protect Al Dhafra mangroves.',
      items: [
        {
          title: 'Stay on boardwalks and channels',
          body: 'Mangrove breathing roots and young seedlings grow in shallow mud and break easily underfoot.',
        },
        {
          title: 'Keep vehicles off tidal flats',
          body: 'Never drive 4x4s or launch motorized watercraft onto muddy banks or mangrove nurseries.',
        },
        {
          title: 'Pack out every piece of litter',
          body: 'Plastic bags, bottles, and fishing line entangle roots and harm coastal marine life.',
        },
        {
          title: 'Give wildlife quiet space',
          body: 'Observe shorebirds, crabs, and turtles from a respectful distance without feeding or chasing them.',
        },
        {
          title: 'Report hazards early',
          body: 'Share photos and locations of oil sheen, tree damage, or dumping so local teams can respond.',
        },
      ],
    },
    footerNote:
      'Mangrove Watch · Al Dhafra · Supports official monitoring, does not replace it.',
  },
  ar: {
    appName: 'مراقبة القرم',
    regionTag: 'الظفرة، الإمارات',
    toggleLanguageLabel: 'English',
    nav: {
      home: 'الرئيسية',
      report: 'بلاغ',
      reports: 'البلاغات',
      tips: 'إرشادات',
    },
    home: {
      purpose:
        'أبلغ عن المخاطر التي تهدد أشجار القرم في الظفرة بسرعة لمساعدة الفرق المختصة على التحرك.',
      officialNotice:
        'تطبيق مجتمعي يدعم الرصد البيئي الرسمي ولا يحل محله.',
      ctaReport: 'الإبلاغ عن مشكلة',
      ctaViewReports: 'البلاغات المحفوظة',
      ctaTips: 'إرشادات الزوار',
      reportsCountLabel: (count: number) =>
        count === 1 ? 'بلاغ واحد محفوظ' : `${count} بلاغات محفوظة`,
      photoAlt: 'أشجار القرم الساحلية على المياه الهادئة في منطقة الظفرة بالإمارات',
    },
    reportForm: {
      title: 'الإبلاغ عن مشكلة في القرم',
      subtitle: 'أضف صورة ونوع الملاحظة والموقع، وسيُحفظ البلاغ على جهازك.',
      issueLabel: 'ماذا شاهدت؟',
      photoLabel: 'صورة التوثيق',
      photoHint: 'اضغط لالتقاط صورة أو رفعها',
      photoChange: 'تغيير الصورة',
      photoSelected: 'تم إرفاق الصورة',
      noteLabel: 'ملاحظة اختيارية',
      notePlaceholder: 'أضف تفاصيل مثل مستوى المد أو معلم قريب أو حجم الضرر...',
      locationLabel: 'الموقع',
      useGpsButton: 'استخدام موقعي الحالي (GPS)',
      gpsLoading: 'جارٍ تحديد الموقع...',
      gpsCaptured: 'تم حفظ إحداثيات الموقع',
      gpsError: 'تعذر تحديد الموقع تلقائياً. يرجى كتابة اسم المنطقة أدناه.',
      manualLocationLabel: 'أو اكتب اسم الموقع / المعلم',
      manualLocationPlaceholder: 'مثال: محمية مروح، خور المرفأ، صير بني ياس',
      submitButton: 'تحليل وحفظ البلاغ',
      submittingButton: 'جارٍ تحليل الصورة...',
      errorMissingPhoto: 'يرجى إرفاق صورة قبل إرسال البلاغ.',
      errorMissingLocation: 'يرجى تحديد الموقع عبر GPS أو كتابة اسم المنطقة.',
      errorImageRead: 'تعذر قراءة الصورة، يرجى اختيار صورة أخرى.',
    },
    issues: {
      litter: 'نفايات',
      oil_sheen: 'بقعة زيتية',
      damaged_trees: 'أشجار متضررة أو ميتة',
      vehicle_tracks: 'آثار مركبات',
      healthy_regrowth: 'نمو جديد سليم',
    },
    severity: {
      low: 'منخفضة',
      medium: 'متوسطة',
      high: 'عالية',
    },
    result: {
      loadingTitle: 'جارٍ مراجعة البلاغ',
      loadingSubtitle: 'يتم تقييم الصورة والملاحظات لفرق الاستجابة في الظفرة...',
      title: 'نتيجة التقييم',
      savedNotice: 'تم حفظ البلاغ على هذا الجهاز.',
      fallbackNotice:
        'تعذر الاتصال بالتحليل الذكي، لذا تم استخدام التقييم الإرشادي وحفظ البلاغ بنجاح.',
      issueHeading: 'المشكلة المرصودة',
      severityHeading: 'درجة الخطورة',
      summaryHeading: 'الملخص',
      actionHeading: 'الإجراء المقترح',
      locationHeading: 'الموقع',
      openMaps: 'فتح في خرائط جوجل',
      viewReportsBtn: 'عرض البلاغات المحفوظة',
      reportAnotherBtn: 'إرسال بلاغ جديد',
    },
    reportList: {
      title: 'البلاغات المحفوظة',
      subtitle: 'محفوظة محلياً على هذا الجهاز مع روابط خرائط مباشرة.',
      emptyTitle: 'لا توجد بلاغات محفوظة بعد',
      emptySubtitle:
        'عند إرسال أي ملاحظة حول القرم ستظهر هنا مع الصورة ودرجة الخطورة والوقت ورابط الخريطة.',
      emptyCta: 'الإبلاغ عن مشكلة',
      openMaps: 'خرائط جوجل',
      fallbackTag: 'تقييم إرشادي',
      notePrefix: 'ملاحظة:',
    },
    tips: {
      title: 'إرشادات الزوار',
      subtitle: 'خمس قواعد بسيطة لحماية أشجار القرم في الظفرة.',
      items: [
        {
          title: 'التزم بالممرات والمجاري المائية المحددة',
          body: 'تتضرر الجذور التنفسية والشتلات الصغيرة بسهولة عند الدوس على الطين الساحلي.',
        },
        {
          title: 'امنع دخول المركبات إلى المسطحات المدية',
          body: 'لا تقُد سيارات الدفع الرباعي أو تنزل القوارب الآلية فوق الضفاف الطينية ومناطق القرم.',
        },
        {
          title: 'أعد جميع المخلفات معك',
          body: 'تتشابك الأكياس البلاستيكية وخيوط الصيد مع الجذور وتؤذي الكائنات البحرية.',
        },
        {
          title: 'اترك مسافة آمنة للحياة الفطرية',
          body: 'راقب الطيور الساحلية والسرطانات والسلاحف عن بُعد دون ملاحقتها أو إطعامها.',
        },
        {
          title: 'أبلغ عن المخاطر مبكراً',
          body: 'شارك الصور والمواقع عند ملاحظة بقع زيتية أو تلف الأشجار لتتمكن الفرق المختصة من التدخل.',
        },
      ],
    },
    footerNote:
      'مراقبة القرم · الظفرة · يدعم الرصد الرسمي ولا يحل محله.',
  },
};
