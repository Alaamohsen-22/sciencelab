const dark = '#164c43', green = '#126b48', blue = '#1586a0', red = '#b5354f', gold = '#b77216';
const format = n => new Intl.NumberFormat('ar-PS', {maximumFractionDigits: 3}).format(n);
const dot = (x,y,r=8,fill=blue) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (x,y,a,b,stroke=dark,width=3) => `<path d="M${x},${y}L${a},${b}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
const label = (x,y,value,fill=dark) => `<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle">${value}</text>`;
const panel = (shape, readout) => ({shape, readout});
const frame = (x,y,w,h,rx=13,fill='#fff',stroke='#aacdbb') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const distribute = (n, cb) => Array.from({length:n}, (_,i) => cb(i)).join('');
const route = (stages, active) => stages.map((text,i) => {
  const x=64+104*i;
  return (i ? line(x-104,91,x,91,blue) : '') + frame(x-42,67,84,48,11,i===active?'#d9f0dd':'#fff')
    + label(x,97,text);
}).join('');
const bars = (values, upper = Math.max(1,...values.map(([,v])=>v))) => values.map(([name,value,colour],i)=>{
  const y=56+i*48, scaled=240*value/upper;
  return label(104,y+18,name) + frame(179,y,243,25,6) + `<rect x="180" y="${y+1}" width="${scaled}" height="23" rx="5" fill="${colour}"/>` + label(458,y+18,format(value));
}).join('');
const sample = (name, art, readout) => panel(art+label(240,225,name),readout);

const reproduction = {
  flower:['بذرة نبات زهري','sexual','بعد الإخصاب تتكون بذور تحمل المادة الوراثية من المشيجين.', '<path d="M240 190V101m0 37q-53 0-59-33 43-2 59 23m0 27q16-36 58-38-12 36-58 38" fill="#b9e3be" stroke="#126b48" stroke-width="4"/><circle cx="240" cy="81" r="26" fill="#f0b0bd"/><circle cx="240" cy="81" r="12" fill="#eed077"/>'],
  potato:['درنة البطاطا','vegetative','يظهر برعم متصل بالدرنة. يمكنه أن ينمو إلى نبات جديد من جزء موجود من النبات.', '<path d="M158 137q-4-53 82-51 64-4 86 36 22 53-63 62-92 8-105-47Z" fill="#dcc292" stroke="#855a27" stroke-width="4"/><path d="M242 113q0-36 28-55m-20 34q-26-10-32-32" fill="none" stroke="#126b48" stroke-width="5"/>'],
  yeast:['تبرعم الخميرة','bud','يظهر برعم أصغر متصل بالخلية الأم.',frame(168,76,124,108,54,'#efc7d9','#943864')+frame(261,64,66,60,28,'#f9e3ed','#943864')],
  unicell:['انشطار خلية','split','تتكون خليتان من خلية أصلية واحدة بعد تضاعف مادتها الوراثية.', frame(112,85,102,74,30,'#def3df')+frame(265,85,102,74,30,'#def3df')+line(217,123,262,123,blue)]
};

const microbeArt = {
  bacterium:['البكتيريا','prok','مادة وراثية داخل الخلية دون نواة محاطة بغشاء.',frame(122,71,234,108,54,'#cdebe0',green)+'<path d="M160 122q20-60 62 0t80 0" fill="none" stroke="#b5354f" stroke-width="6"/>'],
  amoeba:['الأميبا','protist','شكل متغير وأقدام كاذبة. تظهر نواة محاطة بغشاء.','<path d="M113 111q36-68 91-30 43 29 96-32 52 15 38 53-4 20 26 48-11 44-75 19-47-16-67 18-49 29-68-12-17-8-27-16Z" fill="#c9e8e9" stroke="#1586a0" stroke-width="4"/>'+dot(249,118,22,red)],
  yeast:reproduction.yeast.map((v,i)=>i===1?'fungus':i===2?'خلية حقيقية النواة، تتغذّى بالامتصاص ويظهر فيها تبرعم.':v),
  mushroom:['عيش الغراب','fungus','نموذج لجسم ثمري لفطر عديد الخلايا.','<path d="M145 139q0-79 96-79t96 79Z" fill="#e3a7bb" stroke="#943864" stroke-width="4"/><path d="M217 137h47v55h-47Z" fill="#ffe5ba" stroke="#943864" stroke-width="4"/>']
};
const plantArt = {
  moss:['الحزازيات','nonvascular','لا أوعية نقل متخصصة. تحقّق من المحاور الصغيرة والكبسولات في الرسم.',distribute(6,i=>line(151+34*i,178,147+34*i,115-(i%3)*13,green,4)+dot(147+34*i,115-(i%3)*13,6,gold))],
  fern:['السرخس','seedless','وعائي بلا بذور. تظهر بثرات الأبواغ أسفل السعفة في نموذج الرسم.',line(240,188,240,65,green,6)+distribute(5,i=>{const y=75+21*i;return line(240,y+10,181-5*i,y,green,7)+line(240,y+10,299+5*i,y,green,7)+dot(192-5*i,y+5,3,gold)+dot(288+5*i,y+5,3,gold);})],
  pine:['الصنوبر','gymno','توجد بذور على حراشف المخروط. لديه أنسجة وعائية.', '<path d="M240 42 160 152h160Z" fill="#94c7a0" stroke="#126b48" stroke-width="4"/><path d="M233 150h14v35h-14Z" fill="#9b6d52"/><ellipse cx="323" cy="158" rx="26" ry="36" fill="#d5a66d" stroke="#855a27" stroke-width="3"/><path d="m302 145 21 11 21-11m-42 19 21 11 21-11" fill="none" stroke="#855a27" stroke-width="3"/>'],
  olive:['الزيتون','angio','انظر إلى الثمرة. البذرة داخلها، وهو دليل مغطّاة البذور.',line(130,170,331,66,green,6)+distribute(5,i=>`<ellipse cx="${160+i*34}" cy="${152-i*15}" rx="9" ry="23" fill="#7ead86" transform="rotate(${i%2?-32:35} ${160+i*34} ${152-i*15})"/>`)+`<ellipse cx="279" cy="149" rx="22" ry="27" fill="#a3bf69" stroke="${green}" stroke-width="3"/><ellipse cx="279" cy="149" rx="8" ry="15" fill="#ad763a"/>`]
};
const fish = '<path d="M90 127q84-76 190-19l78-38v111l-78-38Q173 207 90 127Z" fill="#bedee8" stroke="#1586a0" stroke-width="5"/>';
const animalArt = {
  fish:['سمكة عظمية','fish','عمود فقري، خياشيم، زعانف، وهيكل عظمي.',fish+dot(139,120,6,dark)+line(272,107,272,144,dark,4)],
  whale:['حوت','mammal','عمود فقري ورئتان. يرضع الصغار.','<path d="M81 135q19-64 84-65 82-1 139 53 40-31 87-25-14 51-69 59-35 30-135 31-87 2-106-53Z" fill="#9ed4d8" stroke="#1586a0" stroke-width="5"/>'+dot(126,122,6,dark)+line(156,62,156,34,blue)],
  frog:['ضفدع','amphibian','عمود فقري وجلد رطب. تختلف مرحلة اليرقة عن البالغ.','<path d="M127 164q-35-10-34-33 37 13 66-9m190 42q35-10 34-33-37 13-66-9" fill="none" stroke="#126b48" stroke-width="10"/>'+frame(144,90,190,85,40,'#cbe6a8',green)+dot(186,91,16,green)+dot(289,91,16,green)],
  bird:['طائر','bird','عمود فقري، ريش ومنقار.','<path d="M102 161q45-79 91-59 48-11 51-41 48-11 65 31l45 10-45 13q-14 62-104 61Z" fill="#eee1b3" stroke="#a06825" stroke-width="4"/>'+dot(285,89,5,dark)+line(216,173,202,193,gold)],
  snail:['حلزون','mollusc','جسم لين وصدفة. لا عمود فقري.','<path d="M108 169q18-39 133-26l91-31q26-10 32 24l19 24q-104 35-275 9Z" fill="#bee4c9" stroke="#126b48" stroke-width="3"/><path d="M157 148q-29-76 47-88 79-10 81 77-54 35-89 0-34-36 8-51 35-11 43 21-12 24-33 3" fill="#e5bc90" stroke="#a06825" stroke-width="5"/>'],
  lizard:['سحلية','reptile','عمود فقري وجلْد ذو حراشف. تتنفس السحلية بالرئتين.','<path d="M67 166q60-100 140-49 61-49 111-11 78-14 78 17-14 31-74 14-74 43-136 1-30-23-119 28Z" fill="#a9ce9e" stroke="#126b48" stroke-width="4"/><path d="m212 142-44 33m86-43 41 43m-94-61-24-31m91 16 34-25" stroke="#126b48" stroke-width="7" stroke-linecap="round"/>'+dot(373,121,4,dark)],
  insect:['خنفساء','arthropod','هيكل خارجي وست أرجل مفصلية في هذا المثال.',frame(173,66,131,130,59,'#bdc4b4',green)+line(240,69,240,195,green,4)+distribute(3,i=>line(177,96+i*29,127,75+i*34,dark,4)+line(300,96+i*29,350,75+i*34,dark,4))]
};

function classify(table,s) {
  const [name,correct,evidence,art] = table[s.sample];
  return sample(name,art,`${evidence} ${s.category===correct || s.mode===correct ? 'اختيارك يطابق الدليل.' : 'قارن التصنيف الذي اخترته بالصفات المعروضة.'}`);
}

export const scenes = {
  microscopes(s) {
    const zoom = .56 + s.objective*s.ocular/575, blur = Math.abs(s.focus-6)*1.25;
    return panel(`<defs><clipPath id="scope-field"><circle cx="240" cy="118" r="99"/></clipPath></defs>
      <circle cx="240" cy="118" r="103" fill="#173b31"/><g clip-path="url(#scope-field)"><rect x="138" y="16" width="204" height="204" fill="#e1ecc8" opacity="${.16+s.light*.08}"/>
      <g style="transform:scale(${zoom});transform-origin:center;filter:blur(${blur}px);opacity:${.25+s.light*.074}">
        ${distribute(25,i=>{const x=122+(i%5)*53,y=17+Math.floor(i/5)*45;return frame(x,y,50,42,9,'#cce5ad',green)+dot(x+19,y+23,6,red);})}
      </g></g>`,`التكبير الكلي: ${format(s.objective*s.ocular)}×. ${s.focus===6&&s.light>=3?'تظهر حدود الخلايا والنوى بوضوح.':'جرّب ضبط البؤرة والإضاءة مع إبقاء العدستين ثابتتين.'}`);
  },
  cells(s, scene) {
    if (scene==='diffusion') {
      const {gradient} = s;
      const particles = (x,n)=>distribute(n,i=>dot(x+i%6*23,63+Math.floor(i/6)*29,5,blue));
      const direction = gradient ? line(170,188,309,188,green,4)+'<path d="m295 178 14 10-14 10" fill="none" stroke="#126b48" stroke-width="4"/>' : label(240,190,'تركيز متساوٍ');
      return panel(frame(49,35,382,117,12,'#e8f5ec')+line(240,35,240,152,green,2)+particles(76,12+gradient)+particles(276,12-gradient)+direction,
        gradient?`فرق التركيز في النموذج ${format(gradient)} درجات. تنتشر الجسيمات صافيًا من الجانب الأعلى تركيزًا إلى الأقل.`:'تتحرك الجسيمات في الاتجاهين. التركيز متساوٍ، لذا لا يوجد صافي انتقال.');
    }
    const plant=s.sample==='plant';
    const selectColour=part=>s.part===part?red:green;
    const shapes=plant?frame(89,30,302,174,25,'#e9f3db',selectColour('wall')):frame(97,36,286,163,84,'#f7e2eb',selectColour('membrane'));
    const overlay=plant?frame(99,40,282,154,23,'#edf7e7',selectColour('membrane'))+frame(212,57,143,103,24,'#d5ebee',selectColour('vacuole'))+distribute(5,i=>dot(126+i*46,172-i%2*17,9,selectColour('chloroplast'))):'';
    const names={nucleus:'النواة تحوي المادة الوراثية.', membrane:'الغشاء ينظّم تبادل المواد.', wall:plant?'الجدار يدعم الخلية النباتية.':'الخلية الحيوانية في هذا النموذج بلا جدار.', chloroplast:plant?'البلاستيدة الخضراء مرتبطة بالبناء الضوئي.':'لا بلاستيدات في الخلية الحيوانية.', vacuole:plant?'الفجوة المركزية تُخزّن مواد وتدعم الامتلاء.':'لا تظهر فجوة مركزية كبيرة في الخلية الحيوانية.'};
    return panel(shapes+overlay+dot(165,99,28,selectColour('nucleus'))+label(165,105,'النواة','#fff')+line(294,179,327+s.gradient*7,179,blue,s.gradient?4:1),`${names[s.part]} ${s.gradient?'صافي الانتشار نحو التركيز الأقل.':'لا يوجد صافي انتقال عندما يتساوى التركيز في الجانبين.'}`);
  },
  division(s) {
    const meiosis=s.mode==='meiosis', n=s.stage===3?(meiosis?4:2):s.stage===2&&meiosis?2:1;
    const count=meiosis&&s.stage>=2?2:4;
    const phases=['تضاعف','اصطفاف','انفصال','نواتج'];
    let diagram=route(phases,s.stage);
    diagram+=distribute(n,i=>{
      const x=240+(i-(n-1)/2)*98, y=169;
      return `<circle cx="${x}" cy="${y}" r="44" fill="#e6eff8" stroke="${blue}" stroke-width="2"/>`+distribute(count,j=>{
        const ox=s.stage===1?x:x+(j%2)*25-12, oy=s.stage===1?139+j*18:y+Math.floor(j/2)*25-14;
        return line(ox-6,oy-6,ox+6,oy+6,j%2?red:green,3)+(s.stage<3?line(ox+6,oy-6,ox-6,oy+6,j%2?red:green,3):'');
      });
    });
    const detail=s.stage<2?'تتبّع الكروموسومات قبل الانفصال.':s.stage===2?(meiosis?'تنفصل الكروموسومات المتماثلة في الانقسام الأول.':'تنفصل الكروماتيدات الشقيقة.'):`عدد الخلايا ${format(n)}، وفي كل خلية ${format(count)} كروموسومات في هذا النموذج.`;
    return panel(diagram,detail);
  },
  reproduction:s=>classify(reproduction,s),
  kinetic(s, scene) {
    const energy=.5*s.mass*s.speed**2;
    if(scene==='sand') {
      const y=124+31*energy/(energy+30);
      const sand=frame(112,124,255,85,8,'#ebd4a5',gold)+line(112,124,367,124,gold,2);
      return panel(sand+line(310,94,310,191,dark,3)+distribute(8,i=>line(310,101+i*11,322,101+i*11,dark,1))+dot(232,y,18,blue)+label(232,y+5,format(s.mass)+' كغ','#fff')+label(240,231,'وعاء الرمل'),
        `سرعة الاصطدام ${format(s.speed)} م/ث، والكتلة ${format(s.mass)} كغ، وطاقة الحركة ${format(energy)} جول. ${s.speed?'عمق الانغراس في الرسم مؤشر نوعي.':'لا انغراس قبل حركة الكرة.'}`);
    }
    const x=88+s.speed*37, y=110;
    return panel(line(40,151,444,151,dark)+frame(x-40,y-28,80,54,14,'#cee9dd',green)+dot(x-23,y+30,10,dark)+dot(x+23,y+30,10,dark)+label(x,y+6,format(s.mass)+' كغ')+label(240,195,`طاقة الحركة: ${format(energy)} جول`),`بكتلة ${format(s.mass)} كغ وسرعة ${format(s.speed)} م/ث تكون طاقة الحركة ${format(energy)} جول.`);
  },
  potential(s) {
    if(s.mode==='spring') {
      const d=94-s.compression*9, x=240;
      const coil=[`M${x},50`, ...Array.from({length:12},(_,i)=>`L${x+(i%2?29:-29)},${58+i*d/11}`),`L${x},${69+d}`].join(' ');
      return panel(line(165,50,315,50,dark,6)+`<path d="${coil}" fill="none" stroke="${blue}" stroke-width="5"/>`+frame(192,69+d,96,26,5,'#e7c878',gold)+label(240,199,'انضغاط النابض'),`انضغاط ${format(s.compression)} من ٥ درجات. مؤشر نوعي لطاقة وضع مرونية.`);
    }
    const y=181-20*s.height;
    return panel(line(45,202,435,202,dark,4)+line(108,48,108,202,dark)+line(108,y,300,y,blue)+frame(270,y-24,65,24,6,'#d5e7af',green)+label(85,y-4,format(s.height)+' م')+label(303,y-6,format(s.mass)+' كغ')+label(240,230,'مستوى المرجع'),`طاقة وضع الجاذبية: ${format(s.mass*10*s.height)} جول بالقياس إلى الخط المرجعي.`);
  },
  conservation(s) {
    const fraction=s.position/6, height=60*(1-fraction)**2, heat=s.track==='rough'?12*fraction:0, kinetic=60-height-heat;
    const x=26+s.position*34,y=134-89*(1-fraction)**2;
    return panel('<path d="M26 45Q128 134 230 134" fill="none" stroke="#126b48" stroke-width="4"/>'+dot(x,y-6,10,red)+label(123,182,'مسار العربة')+`<g transform="translate(131 8) scale(.72)">${bars([['وضع',height,green],['حركة',kinetic,blue],['حرارة',heat,gold]],60)}</g>`,`الوضع ${format(height)} جول، الحركة ${format(kinetic)} جول، والحرارة ${format(heat)} جول. مجموع الأشكال الثلاثة ٦٠ جول.`);
  },
  electrons(s) {
    const z={C:6,O:8,Na:11,Mg:12,Cl:17,Ne:10}[s.element], amounts=[s.first,s.second,s.third], total=amounts.reduce((a,b)=>a+b,0);
    const rings=amounts.map((count,i)=>{
      const radius=34+i*32;
      return `<circle cx="240" cy="119" r="${radius}" fill="none" stroke="${blue}" stroke-width="2"/>`+distribute(count,k=>{
        const angle=2*Math.PI*k/count;
        return dot(240+radius*Math.cos(angle),119+radius*Math.sin(angle),5,red);
      });
    }).join('');
    const balanced=total===z;
    const valence=[...amounts].reverse().find(Boolean) || 0;
    return panel(rings+dot(240,119,18,green)+label(240,125,s.element,'#fff'),`العدد الذري ${format(z)}. وُضع ${format(total)} إلكترونًا. ${balanced?`في المستوى الخارجي ${format(valence)} إلكترونًا. تحقّق من التوزيع على المستويات.`:'عدد الإلكترونات في الذرّة المتعادلة يساوي العدد الذري.'}`);
  },
  periodic(s) {
    const positions={Na:[3,1],Mg:[3,2],Cl:[3,7],Ne:[2,8],Li:[2,1],F:[2,7]};
    const cells=distribute(32,i=>{
      const period=Math.floor(i/8)+1,group=i%8+1,x=59+(group-1)*46,y=45+(period-1)*43;
      const focused=period===s.period&&group===s.group;
      const entries=Object.keys(positions).filter(id=>id!==s.element&&positions[id][0]===period&&positions[id][1]===group);
      return frame(x,y,42,38,5,focused?'#b3dfc1':'#fff',focused?green:'#bfd9cd')+label(x+21,y+25,focused?s.element:entries[0]||'');
    });
    return panel(cells+distribute(8,i=>label(80+i*46,28,format(i+1)))+distribute(4,i=>label(34,71+i*43,format(i+1))),`المؤشر الآن على الدورة ${format(s.period)} والمجموعة الرئيسة ${format(s.group)}. ${positions[s.element][0]===s.period&&positions[s.element][1]===s.group?'الموقع يوافق توزيع العنصر.':'تحقق من عدد المستويات والتكافؤ.'}`);
  },
  formula(s) {
    const positive={Na:1,Mg:2,Ca:2,Al:3}[s.positive], negative={Cl:1,O:2,OH:1,'SO₄':2}[s.negative];
    const charge=s.nPositive*positive-s.nNegative*negative;
    const sub=n=>n===1?'':String(n).replace(/[0-9]/g,i=>'₀₁₂₃₄₅₆₇₈₉'[i]);
    const compound=s.positive+sub(s.nPositive)+(['OH','SO₄'].includes(s.negative)&&s.nNegative>1?'('+s.negative+')':s.negative)+sub(s.nNegative);
    return panel(distribute(s.nPositive,i=>dot(106+(i%3)*38,76+Math.floor(i/3)*43,16,green)+label(106+(i%3)*38,82+Math.floor(i/3)*43,'+'+positive,'#fff'))+distribute(s.nNegative,i=>dot(290+(i%3)*38,76+Math.floor(i/3)*43,16,blue)+label(290+(i%3)*38,82+Math.floor(i/3)*43,'−'+negative,'#fff'))+label(240,184,charge===0?compound:'الشحنة غير متعادلة'),`الشحنة الكلية ${format(charge)}. ${charge===0?`الصيغة حسب الأعداد الحالية: ${compound}. اختزل النسبة إن كان العددان يقبلان عاملًا مشتركًا.`:'عدّل العددين حتى يساوي مجموع الشحنات صفرًا.'}`);
  },
  waves(s, scene) {
    const scale=s.wavelength*36, amplitude=s.amplitude*11, phase=2*Math.PI*s.frequency*s.time/10;
    const points=Array.from({length:410},(_,i)=>`${34+i},${110+amplitude*Math.sin(i*2*Math.PI/scale-phase)}`).join(' ');
    const transverse=s.mode==='transverse', rope=scene==='rope'&&transverse;
    const markerX=204, markerY=110+amplitude*Math.sin((markerX-34)*2*Math.PI/scale-phase);
    const model=transverse?`<polyline points="${points}" fill="none" stroke="${rope?gold:blue}" stroke-width="4"/>`:distribute(45,i=>dot(34+i*9+amplitude*.15*Math.sin(i*9*2*Math.PI/scale-phase),110,3,blue));
    const ribbon=rope?line(markerX,52,markerX,163,green,1)+dot(markerX,markerY,7,red):'';
    const observation=rope?'يرتفع الشريط الأحمر وينخفض عند الموضع نفسه.':transverse?'الإزاحة عمودية في الرسم.':'لاحظ تراص النقاط وتباعدها على طول الوسط.';
    return panel(line(26,110,454,110,'#a3bfac',1)+model+ribbon+line(34,174,34+scale,174,red)+label(34+scale/2,201,'λ = '+format(s.wavelength)+' م'),`v = ${format(s.frequency*s.wavelength)} م/ث، وT = ${format(1/s.frequency)} ث. الزمن ${format(s.time/10)} ث. ${observation}`);
  },
  sound(s) {
    const velocity={air:340,water:1500,steel:5000,vacuum:0}[s.medium], x=154+s.distance*1.34;
    return panel(frame(55,72,34,81,6,'#d0ead9',green)+frame(x,48,22,127,4,'#dddcd4',dark)+(velocity?line(95,92,x,92,blue)+line(x,135,95,135,green)+label((95+x)/2,79,'ذهاب')+label((95+x)/2,158,'عودة'):'')+label(74,185,'مصدر')+label(x+10,198,'عاكس'),velocity?`سرعة تقريبية ${format(velocity)} م/ث؛ زمن الذهاب والعودة ${format(2*s.distance/velocity)} ثانية.`:'لا يصل الصوت ولا يعود صدى في نموذج الفراغ.');
  },
  taxonomy(s) {
    const examples={
      cat:['الحيوانية','الحبليات','الثدييات','اللواحم','السنوريات','Felis','Felis catus'],
      olive:['النباتية','كاسيات البذور','ثنائيات الفلقة','الشفويات','الزيتونية','Olea','Olea europaea'],
      wheat:['النباتية','كاسيات البذور','أحاديات الفلقة','القبئيات','النجيلية','Triticum','Triticum aestivum']
    };
    const levels=['المملكة','الشعبة','الطائفة','الرتبة','الفصيلة','الجنس','النوع'], active=levels[s.level];
    return panel(distribute(7,i=>{
      const w=409-i*37,y=13+i*31;
      return frame(240-w/2,y,w,27,5,i===s.level?'#bde6c9':'#edf6ef')+label(240,y+19,levels[i]);
    }),`${active}: ${examples[s.sample][s.level]}. تحرّك عبر الهرم من الأعمّ إلى الأكثر تحديدًا.`);
  },
  microbes:s=>classify(microbeArt,s),
  plants:s=>classify(plantArt,s),
  animals:s=>classify(animalArt,s)
};
