// Shared physical controls and model defaults. Lesson narration remains in the original data packs.
export const models = {
  "microscopes": {
    "controls": [
      {
        "key": "ocular",
        "label": "العدسة العينية",
        "values": [
          [
            10,
            "١٠×"
          ],
          [
            15,
            "١٥×"
          ]
        ],
        "initial": 10
      },
      {
        "key": "objective",
        "label": "العدسة الشيئية",
        "values": [
          [
            4,
            "٤×"
          ],
          [
            10,
            "١٠×"
          ],
          [
            40,
            "٤٠×"
          ]
        ],
        "initial": 4
      },
      {
        "key": "focus",
        "label": "ضبط البؤرة",
        "min": 0,
        "max": 10,
        "initial": 2,
        "unit": "مستوى"
      },
      {
        "key": "light",
        "label": "شدة الإضاءة",
        "min": 0,
        "max": 10,
        "initial": 5,
        "unit": "مستوى"
      }
    ],
    "example": {
      "ocular": 15,
      "objective": 40,
      "focus": 6,
      "light": 6
    },
    "summary": [
      "ضوء عبر العيّنة",
      "الشيئية تكبّر",
      "العينية تكبّر الصورة",
      "البؤرة تكشف التفاصيل"
    ]
  },
  "cells": {
    "controls": [
      {
        "key": "sample",
        "label": "العينة",
        "values": [
          [
            "animal",
            "خلية حيوانية"
          ],
          [
            "plant",
            "خلية نباتية"
          ]
        ],
        "initial": "animal"
      },
      {
        "key": "part",
        "label": "التركيب المرصود",
        "values": [
          [
            "nucleus",
            "النواة"
          ],
          [
            "membrane",
            "الغشاء الخلوي"
          ],
          [
            "wall",
            "الجدار الخلوي"
          ],
          [
            "chloroplast",
            "البلاستيدات الخضراء"
          ],
          [
            "vacuole",
            "الفجوة"
          ]
        ],
        "initial": "nucleus"
      },
      {
        "key": "gradient",
        "label": "فرق التركيز",
        "min": 0,
        "max": 5,
        "initial": 0,
        "unit": "درجة"
      }
    ],
    "example": {
      "sample": "plant",
      "part": "wall",
      "gradient": 3
    },
    "summary": [
      "تراكيب الخلية",
      "وظائف متخصّصة",
      "غشاء وانتشار",
      "جدار وبلاستيدات في النموذج النباتي"
    ]
  },
  "division": {
    "controls": [
      {
        "key": "mode",
        "label": "نوع الانقسام",
        "values": [
          [
            "mitosis",
            "متساوٍ"
          ],
          [
            "meiosis",
            "منصف"
          ]
        ],
        "initial": "mitosis"
      },
      {
        "key": "stage",
        "label": "مرحلة النموذج",
        "min": 0,
        "max": 3,
        "initial": 0,
        "unit": ""
      }
    ],
    "example": {
      "mode": "meiosis",
      "stage": 3
    },
    "summary": [
      "تتضاعف المادة الوراثية",
      "ترتيب الكروموسومات",
      "انفصال وتوزيع",
      "خليتان أو أربع خلايا"
    ]
  },
  "reproduction": {
    "controls": [
      {
        "key": "sample",
        "label": "الحالة المدروسة",
        "values": [
          [
            "flower",
            "نبات زهري من بذرة"
          ],
          [
            "potato",
            "البطاطا"
          ],
          [
            "yeast",
            "الخميرة"
          ],
          [
            "unicell",
            "مثال انشطار خلية"
          ]
        ],
        "initial": "flower"
      },
      {
        "key": "mode",
        "label": "تفسير الدليل",
        "values": [
          [
            "sexual",
            "جنسي"
          ],
          [
            "vegetative",
            "خضري"
          ],
          [
            "bud",
            "تبرعم"
          ],
          [
            "split",
            "انشطار"
          ]
        ],
        "initial": "sexual"
      }
    ],
    "example": {
      "sample": "potato",
      "mode": "vegetative"
    },
    "summary": [
      "إخصاب ← لاقحة",
      "تنوع في النسل",
      "بدون اندماج أمشاج",
      "تبرعم أو انشطار أو تكاثر خضري"
    ]
  },
  "kinetic": {
    "controls": [
      {
        "key": "mass",
        "label": "الكتلة",
        "min": 1,
        "max": 6,
        "initial": 2,
        "unit": "كغ"
      },
      {
        "key": "speed",
        "label": "السرعة",
        "min": 0,
        "max": 8,
        "initial": 2,
        "unit": "م/ث"
      }
    ],
    "example": {
      "mass": 2,
      "speed": 4
    },
    "summary": [
      "الكتلة m",
      "السرعة v",
      "طاقة الحركة ½mv²",
      "مضاعفة السرعة تربع الطاقة"
    ]
  },
  "potential": {
    "controls": [
      {
        "key": "mode",
        "label": "النموذج",
        "values": [
          [
            "gravity",
            "الجاذبية"
          ],
          [
            "spring",
            "نابض مرن"
          ]
        ],
        "initial": "gravity"
      },
      {
        "key": "mass",
        "label": "الكتلة",
        "min": 1,
        "max": 5,
        "initial": 2,
        "unit": "كغ"
      },
      {
        "key": "height",
        "label": "الارتفاع",
        "min": 0,
        "max": 6,
        "initial": 1,
        "unit": "م"
      },
      {
        "key": "compression",
        "label": "انضغاط النابض",
        "min": 0,
        "max": 5,
        "initial": 0,
        "unit": "درجة"
      }
    ],
    "example": {
      "mode": "gravity",
      "mass": 2,
      "height": 3
    },
    "summary": [
      "حدد المرجع",
      "قِس الكتلة والارتفاع",
      "E = mgh",
      "طاقة مرونية عند التشوّه"
    ]
  },
  "conservation": {
    "controls": [
      {
        "key": "position",
        "label": "موضع العربة",
        "min": 0,
        "max": 6,
        "initial": 0,
        "unit": "خطوة"
      },
      {
        "key": "track",
        "label": "نوع المسار",
        "values": [
          [
            "smooth",
            "أملس"
          ],
          [
            "rough",
            "مع احتكاك"
          ]
        ],
        "initial": "smooth"
      }
    ],
    "example": {
      "position": 4,
      "track": "smooth"
    },
    "summary": [
      "طاقة وضع في البداية",
      "التحرك يحول الطاقة",
      "E = EP + EK",
      "الاحتكاك ينقل طاقة إلى حرارة"
    ]
  },
  "electrons": {
    "controls": [
      {
        "key": "element",
        "label": "الذرة",
        "values": [
          [
            "C",
            "الكربون · ٦"
          ],
          [
            "O",
            "الأكسجين · ٨"
          ],
          [
            "Na",
            "الصوديوم · ١١"
          ],
          [
            "Mg",
            "المغنيسيوم · ١٢"
          ],
          [
            "Cl",
            "الكلور · ١٧"
          ]
        ],
        "initial": "C"
      },
      {
        "key": "first",
        "label": "المستوى الأول",
        "min": 0,
        "max": 2,
        "initial": 0,
        "unit": "إلكترون"
      },
      {
        "key": "second",
        "label": "المستوى الثاني",
        "min": 0,
        "max": 8,
        "initial": 0,
        "unit": "إلكترون"
      },
      {
        "key": "third",
        "label": "المستوى الثالث في المثال",
        "min": 0,
        "max": 8,
        "initial": 0,
        "unit": "إلكترون"
      }
    ],
    "example": {
      "element": "Na",
      "first": 2,
      "second": 8,
      "third": 1
    },
    "summary": [
      "العدد الذري",
      "إلكترونات الذرة المتعادلة",
      "توزيع على مستويات",
      "المستوى الأخير يحدد التكافؤ"
    ]
  },
  "periodic": {
    "controls": [
      {
        "key": "element",
        "label": "العنصر",
        "values": [
          [
            "Na",
            "Na · ٢، ٨، ١"
          ],
          [
            "Mg",
            "Mg · ٢، ٨، ٢"
          ],
          [
            "Cl",
            "Cl · ٢، ٨، ٧"
          ],
          [
            "Ne",
            "Ne · ٢، ٨"
          ],
          [
            "Li",
            "Li · ٢، ١"
          ]
        ],
        "initial": "Na"
      },
      {
        "key": "period",
        "label": "الدورة",
        "min": 1,
        "max": 4,
        "initial": 1,
        "unit": ""
      },
      {
        "key": "group",
        "label": "المجموعة الرئيسة",
        "min": 1,
        "max": 8,
        "initial": 1,
        "unit": ""
      }
    ],
    "example": {
      "element": "Cl",
      "period": 3,
      "group": 7
    },
    "summary": [
      "عدد ذري",
      "مستويات مشغولة ← دورة",
      "إلكترونات التكافؤ ← مجموعة",
      "خواص دورية مشتركة"
    ]
  },
  "formula": {
    "controls": [
      {
        "key": "positive",
        "label": "الأيون الموجب",
        "values": [
          [
            "Na",
            "Na⁺"
          ],
          [
            "Mg",
            "Mg²⁺"
          ],
          [
            "Ca",
            "Ca²⁺"
          ],
          [
            "Al",
            "Al³⁺"
          ]
        ],
        "initial": "Na"
      },
      {
        "key": "negative",
        "label": "الأيون السالب",
        "values": [
          [
            "Cl",
            "Cl⁻"
          ],
          [
            "O",
            "O²⁻"
          ],
          [
            "OH",
            "OH⁻"
          ],
          [
            "SO₄",
            "SO₄²⁻"
          ]
        ],
        "initial": "Cl"
      },
      {
        "key": "nPositive",
        "label": "عدد الأيونات الموجبة",
        "min": 1,
        "max": 6,
        "initial": 1,
        "unit": ""
      },
      {
        "key": "nNegative",
        "label": "عدد الأيونات السالبة",
        "min": 1,
        "max": 6,
        "initial": 1,
        "unit": ""
      }
    ],
    "example": {
      "positive": "Ca",
      "negative": "OH",
      "nPositive": 1,
      "nNegative": 2
    },
    "summary": [
      "حدّد الأيون الموجب",
      "حدّد الأيون السالب",
      "اجعل مجموع الشحنات صفرًا",
      "اكتب أبسط نسبة"
    ]
  },
  "waves": {
    "controls": [
      {
        "key": "mode",
        "label": "نوع الموجة",
        "values": [
          [
            "transverse",
            "مستعرضة"
          ],
          [
            "longitudinal",
            "طولية"
          ]
        ],
        "initial": "transverse"
      },
      {
        "key": "frequency",
        "label": "التردد",
        "min": 1,
        "max": 5,
        "initial": 1,
        "unit": "هرتز"
      },
      {
        "key": "wavelength",
        "label": "الطول الموجي",
        "min": 1,
        "max": 5,
        "initial": 1,
        "unit": "م"
      },
      {
        "key": "amplitude",
        "label": "السعة في الرسم",
        "min": 1,
        "max": 4,
        "initial": 2,
        "unit": "درجة"
      },
      {
        "key": "time",
        "label": "الزمن بالأعشار",
        "min": 0,
        "max": 10,
        "initial": 0,
        "unit": "عُشر ثانية"
      }
    ],
    "example": {
      "mode": "transverse",
      "frequency": 2,
      "wavelength": 3,
      "amplitude": 2
    },
    "summary": [
      "اضطراب ينقل الطاقة",
      "السعة والطول الموجي",
      "T = 1/f",
      "v = λf"
    ]
  },
  "sound": {
    "controls": [
      {
        "key": "medium",
        "label": "الوسط",
        "values": [
          [
            "air",
            "هواء · نحو ٣٤٠ م/ث"
          ],
          [
            "water",
            "ماء · نحو ١٥٠٠ م/ث"
          ],
          [
            "steel",
            "فولاذ · نحو ٥٠٠٠ م/ث"
          ],
          [
            "vacuum",
            "فراغ"
          ]
        ],
        "initial": "air"
      },
      {
        "key": "distance",
        "label": "بُعد العاكس",
        "min": 10,
        "max": 200,
        "initial": 30,
        "unit": "م"
      }
    ],
    "example": {
      "medium": "air",
      "distance": 170
    },
    "summary": [
      "مصدر يهتز",
      "وسط مادي ينقل",
      "سطح يعكس أو يمتص",
      "d = vt/2 للصدى"
    ]
  },
  "taxonomy": {
    "controls": [
      {
        "key": "sample",
        "label": "الكائن",
        "values": [
          [
            "cat",
            "القط المنزلي"
          ],
          [
            "olive",
            "الزيتون"
          ],
          [
            "wheat",
            "القمح الشائع"
          ]
        ],
        "initial": "cat"
      },
      {
        "key": "level",
        "label": "مستوى التصنيف",
        "min": 0,
        "max": 6,
        "initial": 0,
        "unit": ""
      }
    ],
    "example": {
      "sample": "olive",
      "level": 6
    },
    "summary": [
      "المملكة",
      "الشعبة والطائفة والرتبة",
      "الفصيلة والجنس",
      "النوع والاسم الثنائي"
    ]
  },
  "microbes": {
    "controls": [
      {
        "key": "sample",
        "label": "العينة",
        "values": [
          [
            "bacterium",
            "رسم بكتيريا"
          ],
          [
            "amoeba",
            "رسم أميبا"
          ],
          [
            "yeast",
            "رسم خميرة"
          ],
          [
            "mushroom",
            "رسم فطر عيش الغراب"
          ]
        ],
        "initial": "bacterium"
      },
      {
        "key": "category",
        "label": "التصنيف",
        "values": [
          [
            "prok",
            "البدائيات"
          ],
          [
            "protist",
            "الطلائعيات"
          ],
          [
            "fungus",
            "الفطريات"
          ]
        ],
        "initial": "prok"
      }
    ],
    "example": {
      "sample": "yeast",
      "category": "fungus"
    },
    "summary": [
      "تنظيم الخلية",
      "نواة غشائية أو مادة وراثية بلا نواة",
      "التغذية والحركة",
      "تصنيف من عدة أدلة"
    ]
  },
  "plants": {
    "controls": [
      {
        "key": "sample",
        "label": "النبات",
        "values": [
          [
            "moss",
            "حزازيات"
          ],
          [
            "fern",
            "سرخس"
          ],
          [
            "pine",
            "صنوبر"
          ],
          [
            "olive",
            "زيتون"
          ]
        ],
        "initial": "moss"
      },
      {
        "key": "category",
        "label": "التصنيف",
        "values": [
          [
            "nonvascular",
            "لاوعائي"
          ],
          [
            "seedless",
            "وعائي لا بذري"
          ],
          [
            "gymno",
            "معرّى البذور"
          ],
          [
            "angio",
            "مغطّى البذور"
          ]
        ],
        "initial": "nonvascular"
      }
    ],
    "example": {
      "sample": "pine",
      "category": "gymno"
    },
    "summary": [
      "وجود الأوعية",
      "وجود البذور",
      "البذرة على حرشفة أو داخل ثمرة",
      "اختيار المجموعة"
    ]
  },
  "animals": {
    "controls": [
      {
        "key": "sample",
        "label": "الحيوان",
        "values": [
          [
            "fish",
            "سمكة عظمية"
          ],
          [
            "whale",
            "حوت"
          ],
          [
            "frog",
            "ضفدع"
          ],
          [
            "bird",
            "طائر"
          ],
          [
            "snail",
            "حلزون"
          ],
          [
            "insect",
            "خنفساء"
          ]
        ],
        "initial": "fish"
      },
      {
        "key": "category",
        "label": "المجموعة",
        "values": [
          [
            "fish",
            "أسماك"
          ],
          [
            "mammal",
            "ثدييات"
          ],
          [
            "amphibian",
            "برمائيات"
          ],
          [
            "bird",
            "طيور"
          ],
          [
            "mollusc",
            "رخويات"
          ],
          [
            "arthropod",
            "مفصليات"
          ]
        ],
        "initial": "fish"
      }
    ],
    "example": {
      "sample": "whale",
      "category": "mammal"
    },
    "summary": [
      "هل يوجد عمود فقري؟",
      "التنفس وكساء الجسم",
      "قرائن مثل الريش أو الرضاعة",
      "تحديد المجموعة"
    ]
  }
};

const option = (key,label,values) => ({key,label,values,initial:values[0][0]});
const slider = (key,label,min,max,initial,unit='') => ({key,label,min,max,initial,unit});

models.electrons.controls[0].values.push(['Ne','النيون · ١٠']);
models.periodic.controls[0].values.push(['F','F · ٢، ٧']);
models.animals.controls[0].values.push(['lizard','سحلية']);
models.animals.controls[1].values.push(['reptile','زواحف']);

export const soundModels = {
  vibration: [slider('frequency','عدد الاهتزازات في الثانية',1,10,2,'هرتز')],
  absorption: [slider('absorption','امتصاص السطح في النموذج',0,9,0,'درجات')],
  hearing: [option('range','التردد',[[10,'١٠ هرتز'],[1000,'١٠٠٠ هرتز'],[22000,'٢٢٬٠٠٠ هرتز']])],
  resonance: [slider('drive','تردد المؤثر',1,10,2,'هرتز'),slider('natural','التردد الطبيعي',1,10,5,'هرتز')]
};
