const contexts = {
  growth: {
    cases:['مرحلتان من النمو عند شخصين في العمر نفسه','تغيّر في الطول والصوت عبر فترة من الزمن'],
    choices:['التغيّرات تبدأ في العمر نفسه عند الجميع','التوقيت يختلف، ويمكن سؤال شخص بالغ موثوق عند القلق'],
    answer:1,
    evidence:'يختلف توقيت البلوغ ووتيرة النمو من شخص إلى آخر.'
  },
  puberty: {
    cases:['بدء الحيض لدى فتاة','حدوث الاحتلام لدى فتى'],
    choices:['الحيض من علامات البلوغ وتُراعى النظافة خلاله','الاحتلام تغير طبيعي خلال البلوغ ويختلف توقيته'],
    answers:[0,1],
    evidence:['الحيض تغير طبيعي. تساعد النظافة وتبديل منتجات الحيض بانتظام على العناية بالصحة.','الاحتلام ظاهرة طبيعية يختلف توقيتها. النظافة والعناية بالملابس من الممارسات الصحية.']
  },
  stomach: {
    cases:['انزعاج عابر','أعراض مستمرة تحتاج تقييمًا'],
    choices:['أقرر المسبب من الرسم','أطلب مشورة صحية لتقييم الأعراض'],
    answer:1,
    evidence:'يوضح الرسم الموقع فقط. تحتاج الأعراض المستمرة إلى تقييم من مختص.'
  },
  prevention: {
    cases:['مسار مرتبط بماء غير مأمون','مسار مرتبط بلدغ بعوضة'],
    choices:['أستخدم ماءً مأمونًا وأغسل يديّ','أحمي نفسي من لدغات البعوض'],
    answers:[0,1],
    evidence:['تقلل المياه المأمونة ونظافة اليدين من التعرض لمسببات المرض في هذا المسار.','تقلل شبكات البعوض والملابس الواقية من احتمالية التعرض للدغ.']
  }
};

export function healthScenario(name) {
  const scenario = contexts[name];
  const correct = state=>state.action===(scenario.answers?.[state.sample] ?? scenario.answer);
  return {
    controls:[
      {key:'sample',label:'الحالة المرصودة',initial:0,values:scenario.cases.map((label,i)=>[i,label])},
      {key:'action',label:'الاستجابة',initial:-1,values:[[-1,'اختر استجابة'],...scenario.choices.map((label,i)=>[i,label])]}
    ],
    result:state=>({
      shape:`<rect x="134" y="32" width="212" height="169" rx="21" fill="#edf7ef" stroke="#126b48" stroke-width="3"/>
        <circle cx="240" cy="95" r="30" fill="${correct(state)?'#89bd92':'#b9d4d9'}"/>
        <path d="M198 157h84m-74 18h64" stroke="#126b48" stroke-width="5" stroke-linecap="round"/>
        <text x="240" y="48" text-anchor="middle" fill="#126b48">الحالة ${state.sample+1}</text>`,
      readout: state.action===-1 ? scenario.cases[state.sample] : [].concat(scenario.evidence)[Array.isArray(scenario.evidence)?state.sample:0]
    }),
    success:(state,log)=>scenario.answers?scenario.answers.every((action,sample)=>log.some(row=>row.sample===sample&&row.action===action)):correct(state)
  };
}

const fungi = [
  ['البياض الدقيقي','على سطح ورقة حيّة','يتغذّى من نسيج حيّ في هذا المثال.', 'parasite'],
  ['المشروم في مثال الرزمة','فوق مادة عضوية متحلّلة','يستمد غذاءه من مادة عضوية ميتة.', 'saprotroph']
];
const fungiScenario = {
  controls:[
    {key:'sample',label:'العينة',initial:0,values:fungi.map(([name],i)=>[i,name])},
    {key:'feeding',label:'طريقة التغذّي',initial:'',values:[['','اختر طريقة التغذّي'],['parasite','تطفّل'],['saprotroph','ترمّم']]}
  ],
  result(state) {
    const [name, substrate, evidence] = fungi[state.sample];
    const art = state.sample===0
      ? '<path d="M93 153C153 51 282 51 386 84C309 172 196 209 93 153Z" fill="#afd59d" stroke="#126b48" stroke-width="4"/><path d="m120 153 222-67" stroke="#126b48" stroke-width="3"/><g fill="#f0f2e5"><circle cx="194" cy="124" r="16"/><circle cx="255" cy="102" r="13"/><circle cx="282" cy="131" r="19"/></g>'
      : '<path d="M94 169h292v24H94Z" fill="#a67d4f"/><path d="M217 164v-60h46v60Z" fill="#f1e2b2"/><path d="M140 108q26-80 100-69 76-6 100 69Z" fill="#c48768" stroke="#855a27" stroke-width="4"/><path d="m241 158-42 23m36-18 45 15" stroke="#f3ede2" stroke-width="3"/>';
    return {shape:art+`<text x="240" y="224" text-anchor="middle" fill="#164c43">${substrate}</text>`,readout:`${name}: ${evidence}`};
  },
  success:(_state,log)=>fungi.every(([, , , feeding],sample)=>log.some(row=>row.sample===sample&&row.feeding===feeding))
};

const species = [
  ['الإنسان',46], ['البطاطا المزروعة',48], ['البازلاء',14]
];
const chromosomeScenario = {
  controls:[{key:'sample',label:'الكائن الحي',initial:0,values:species.map(([name],i)=>[i,name])}],
  result(state) {
    const [name,count] = species[state.sample];
    const marks = Array.from({length:count},(_,i)=>{
      const x=55+i%12*32, y=52+Math.floor(i/12)*42;
      return `<path d="m${x-5} ${y-8} 10 16m-10 0 10-16" fill="none" stroke="${i%2?'#126b48':'#1586a0'}" stroke-width="3"/>`;
    }).join('');
    return {shape:marks+`<text x="240" y="221" text-anchor="middle" fill="#164c43">${name}</text>`,
      readout:`${name}: ${count} كروموسومًا في الخلية الجسمية النموذجية. العدد وحده لا يحدد حجم الكائن أو صفاته.`};
  },
  success:(_state,log)=>[0,1].every(sample=>log.some(row=>row.sample===sample))
};

const forceScenario = {
  controls:[
    {key:'left',label:'قوة السحب إلى اليسار',initial:2,min:0,max:5,unit:'نيوتن'},
    {key:'right',label:'قوة السحب إلى اليمين',initial:2,min:0,max:5,unit:'نيوتن'}
  ],
  result(state) {
    const balance = state.right-state.left, x = 240+12*balance;
    const direction = balance>0?'اليمين':'اليسار';
    const arrow=(amount,start,sign,color)=>{
      if(!amount)return '';
      const end = start+sign*(18+14*amount);
      return `<path d="M${start} 99H${end}m${-sign*12} -10  L${end} 99l${-sign*12} 10" fill="none" stroke="${color}" stroke-width="5"/>`;
    };
    return {shape:`<path d="M24 151h432" stroke="#164c43" stroke-width="3"/><rect x="${x-37}" y="81" width="74" height="56" rx="8" fill="#b6e0cf" stroke="#126b48" stroke-width="4"/><circle cx="${x-23}" cy="141" r="9" fill="#164c43"/><circle cx="${x+23}" cy="141" r="9" fill="#164c43"/>`+
      arrow(state.left,x-41,-1,'#b5354f')+arrow(state.right,x+41,1,'#1586a0'),
      readout:balance?`محصلة القوى ${Math.abs(balance)} نيوتن باتجاه ${direction}. تتسارع العربة في اتجاه المحصلة على المسار الأملس.`:'محصلة القوى صفر. إذا بدأت العربة من السكون تبقى ساكنة.'};
  },
  success:(_state,log)=>[2,4].every(right=>log.some(row=>row.left===2&&row.right===right))
};

const molecules = [
  ['الماء','H₂O',1],
  ['ثاني أكسيد الكربون','CO₂',2]
];
const moleculeScenario = {
  controls:[
    {key:'sample',label:'الجزيء',initial:0,values:molecules.map(([name,formula],i)=>[i,`${name} · ${formula}`])},
    {key:'oxygen',label:'عدد ذرات الأكسجين',initial:0,min:0,max:3,unit:'ذرة'}
  ],
  result(state) {
    const [name,formula,oxygen] = molecules[state.sample];
    const atoms = [...(state.sample===0?['H','H']:['C']),...Array(state.oxygen).fill('O')];
    const sketch = atoms.map((symbol,i)=>{
      const x=240+65*(i-(atoms.length-1)/2), color={H:'#1586a0',C:'#164c43',O:'#b5354f'}[symbol];
      return `<circle cx="${x}" cy="105" r="24" fill="${color}"/><text x="${x}" y="112" fill="white" text-anchor="middle">${symbol}</text>`;
    }).join('');
    return {shape:sketch+`<text x="240" y="175" text-anchor="middle" fill="#164c43">${formula}</text>`,
      readout:`${name} ${formula}: أضفت ${state.oxygen} من ذرات الأكسجين. ${state.oxygen===oxygen?'العدد يوافق الصيغة.':'اقرأ الرقم أسفل رمز الأكسجين. غياب الرقم يعني ذرة واحدة.'}`};
  },
  success:(_state,log)=>molecules.every(([, , oxygen],sample)=>log.some(row=>row.sample===sample&&row.oxygen===oxygen))
};

export const packetScenarios = {
  fungi:fungiScenario, chromosomes:chromosomeScenario, forces:forceScenario, molecules:moleculeScenario
};

const audible = frequency=>frequency>=20&&frequency<=20000;

export function soundScenario(kind, state) {
  const readout = {
    vibration: () => `المصدر يهتز ${state.frequency} مرات في الثانية. تقترب جبهات الموجة عندما يزيد التردد في الوسط نفسه.`,
    absorption: () => `مؤشر شدة الإشارة المرتدة ${10-state.absorption} من ١٠ في نموذج نوعي.`,
    hearing: () => `${state.range} هرتز ${audible(state.range)?'ضمن المجال التقريبي لسمع الإنسان':'خارج المجال التقريبي لسمع الإنسان'}.`,
    resonance: () => state.drive===state.natural ? 'الترددان متساويان. سعة الاستجابة في النموذج عند أعلى قيمة.' : 'الترددان مختلفان. قرّبهما ولاحظ زيادة الاستجابة.'
  };
  const cycles = kind==='vibration'?state.frequency:kind==='hearing'?(state.range<20?1:state.range>20000?8:4):4;
  const amplitude = kind==='absorption'?35-3.4*state.absorption:kind==='resonance'?35/(1+Math.abs(state.drive-state.natural)):28;
  const wave = Array.from({length:300},(_,i)=>`${118+i},${116+amplitude*Math.sin(2*Math.PI*cycles*i/300)}`).join(' ');
  return {
    shape:`<path d="M38 91h21l31-25v100l-31-25H38Z" fill="#dbefdf" stroke="#126b48" stroke-width="4"/>
      <path d="M107 116h315" stroke="#9abbb3" stroke-width="2"/><polyline points="${wave}" fill="none" stroke="#1586a0" stroke-width="3"/>
      <text x="270" y="190" text-anchor="middle" fill="#164c43">تمثيل نوعي للإشارة</text>`,
    readout:readout[kind]()
  };
}

export function soundSuccess(kind,state,log) {
  if(kind==='resonance')return state.drive===state.natural;
  if(kind==='hearing')return log.some(row=>audible(row.range))&&log.some(row=>!audible(row.range));
  const field={vibration:'frequency',absorption:'absorption'}[kind];
  return new Set(log.map(row=>row[field])).size>=2;
}
