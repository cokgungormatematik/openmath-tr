/** OpenMath TR — dependency-free, reproducible math practice. */
const strings = {
  tr: {
    fractions: 'Kesirler', ratio: 'Oran', percent: 'Yüzdeler', factors: 'Çarpanlar ve katlar',
    equations: 'Denklemler', probability: 'Olasılık', exponents: 'Üslü sayılar', geometry: 'Geometri',
    gcd: 'EBOB', lcm: 'EKOK'
  },
  en: {
    fractions: 'Fractions', ratio: 'Ratios', percent: 'Percentages', factors: 'Factors and multiples',
    equations: 'Equations', probability: 'Probability', exponents: 'Exponents', geometry: 'Geometry',
    gcd: 'GCD', lcm: 'LCM'
  }
};
export const topics = Object.freeze(['fractions','ratio','percent','factors','equations','probability','exponents','geometry']);
export function gcd(a,b) {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) throw new TypeError('Safe integers required');
  a=Math.abs(a); b=Math.abs(b);
  while (b) [a,b]=[b,a%b];
  return a;
}
export function lcm(a,b) {
  const g=gcd(a,b);
  if (!a || !b) return 0;
  const result=Math.abs(a/g*b);
  if (!g || !Number.isSafeInteger(result)) throw new RangeError('LCM outside safe integer range');
  return result;
}
export function fraction(n,d) {
  if (!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0) throw new RangeError('Invalid fraction');
  let g=gcd(n,d), sign=d<0?-1:1;
  return {n: (n/g)*sign, d: Math.abs(d/g)};
}
export const formatFraction=({n,d})=>d===1?String(n):n+'/'+d;
function int(r,a,b) { return a+Math.floor(r()*(b-a+1)); }
export function seededRandom(seed=1) {
  if (!Number.isSafeInteger(seed)) throw new TypeError('Integer seed required');
  let state=seed>>>0;
  return ()=> {
    state=(state+0x6D2B79F5)>>>0;
    let t=state;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
const gradeTopics = {
  5:['fractions','factors','geometry'],
  6:['fractions','ratio','percent','factors','geometry'],
  7:['fractions','ratio','percent','equations','geometry'],
  8:['factors','equations','probability','exponents','geometry','ratio']
};
/** Suggested practice grouping, not an official curriculum mapping. */
export function topicsForGrade(grade) {
  if (!Object.hasOwn(gradeTopics,grade)) throw new RangeError('Grade must be 5–8');
  return [...gradeTopics[grade]];
}
export function generateQuestion({topic='fractions', difficulty=1, language='tr', random=Math.random}={}) {
  if (!topics.includes(topic)) throw new RangeError('Unknown topic');
  if (![1,2,3].includes(difficulty)) throw new RangeError('Difficulty must be 1–3');
  if (!Object.hasOwn(strings,language)) throw new RangeError('Language must be tr or en');
  if (typeof random!=='function') throw new TypeError('random must be a function');
  const r=()=>{let x=random();if(!Number.isFinite(x)||x<0||x>=1)throw new RangeError('random must return [0,1)');return x;};
  const tr=language==='tr', t=(a,b)=>tr?a:b, pick=(a,b)=>int(r,a,b);
  let prompt,answer,steps,parameters;
  switch(topic) {
    case 'fractions': {
      let b=pick(2,5*difficulty+1), d=difficulty===1?b:pick(2,6*difficulty);
      let a=pick(1,b-1), c=pick(1,d-1), common=lcm(b,d);
      answer=formatFraction(fraction(a*d+c*b,b*d));
      prompt=t(a+'/'+b+' + '+c+'/'+d+' işleminin sonucu nedir?', 'Find '+a+'/'+b+' + '+c+'/'+d+'.');
      steps=[t('Ortak payda: ','Common denominator: ')+common,
        a*common/b+'/'+common+' + '+c*common/d+'/'+common+' = '+((a*common/b)+(c*common/d))+'/'+common,
        t('Sadeleştir: ','Simplify: ')+answer];
      parameters={a,b,c,d};break;
    }
    case 'ratio': {
      let a=pick(2,4*difficulty), b=pick(2,5*difficulty), k=pick(2,7*difficulty);
      let total=(a+b)*k; answer=String(a*k);
      prompt=t('Kırmızı ve mavi bilyelerin sayıları '+a+':'+b+' oranındadır. Toplam '+total+' bilyenin kaçı kırmızıdır?',
      'Red and blue marbles are in the ratio '+a+':'+b+'. Of '+total+' marbles, how many are red?');
      steps=[t('Toplam oran payı: ','Total parts: ')+a+' + '+b+' = '+(a+b),
        total+' ÷ '+(a+b)+' = '+k, a+' × '+k+' = '+answer];parameters={a,b,k,total};break;
    }
    case 'percent': {
      let n=pick(2,12*difficulty)*100,p=pick(1,10*difficulty)*2, v=n*p/100;
      answer=String(difficulty===3?n-v:v);
      prompt=difficulty===3?t(n+' TL fiyatına %'+p+' indirim uygulanırsa yeni fiyat nedir?', 'A price of '+n+' is discounted by '+p+'%. Find the new price.'):t(n+' sayısının %'+p+' kaçı eder?', 'Find '+p+'% of '+n+'.');
      steps=[n+' × '+p+'/100 = '+v];if(difficulty===3)steps.push(n+' − '+v+' = '+answer);
      parameters={n,p};break;
    }
    case 'factors': {
      let k=pick(2,4*difficulty),a=k*pick(2,6*difficulty),b=k*pick(2,6*difficulty),isGcd=difficulty!==3||r()<0.5;
      let name=strings[language][isGcd?'gcd':'lcm'],g=gcd(a,b);
      answer=String(isGcd?g:lcm(a,b));
      prompt=t(a+' ve '+b+' sayılarının '+name+' değeri nedir?', 'Find the '+name+' of '+a+' and '+b+'.');
      steps=[];let x=Math.max(a,b),y=Math.min(a,b);
      while(y) {steps.push(x+' = '+Math.floor(x/y)+' × '+y+' + '+(x%y));[x,y]=[y,x%y];}
      steps.push(strings[language].gcd+' = '+g);
      if(!isGcd)steps.push(a+' × '+b+' ÷ '+g+' = '+answer);
      parameters={a,b,isGcd};break;
    }
    case 'equations': {
      let a=pick(2,5*difficulty),x=pick(1,7*difficulty),b=pick(1,8*difficulty), c=a*x+b;
      answer=String(x);prompt=t(a+'x + '+b+' = '+c+' ise x kaçtır?', 'Solve '+a+'x + '+b+' = '+c+'.');
      steps=[a+'x = '+c+' − '+b,a+'x = '+a*x,'x = '+a*x+' ÷ '+a+' = '+answer];parameters={a,b,c};break;
    }
    case 'probability': {
      let a=pick(1,6*difficulty),b=pick(1,8*difficulty);answer=formatFraction(fraction(a,a+b));
      prompt=t('Bir torbada '+a+' kırmızı ve '+b+' mavi top vardır. Rastgele seçilen bir topun kırmızı olma olasılığı nedir?', 'A bag contains '+a+' red and '+b+' blue balls. What is the probability of drawing a red ball at random?');
      steps=[t('Tüm eş olasılıklı sonuçlar: ','Total equally likely outcomes: ')+(a+b),t('İstenen sonuçlar: ','Favorable outcomes: ')+a,a+'/'+(a+b)+' = '+answer];parameters={a,b};break;
    }
    case 'exponents': {
      let a=pick(2,3+difficulty),p=pick(1,3),q=pick(1,difficulty+1);answer=String(a**(p+q));
      prompt=t(a+'^'+p+' × '+a+'^'+q+' işleminin sonucu nedir?', 'Evaluate '+a+'^'+p+' × '+a+'^'+q+'.');
      steps=[t('Tabanlar eşit: üsleri topla.','Same base: add exponents.'),a+'^('+p+' + '+q+') = '+a+'^'+(p+q)+' = '+answer];parameters={a,p,q};break;
    }
    case 'geometry': {
      let a=pick(2,8*difficulty),b=pick(2,9*difficulty), area=difficulty!==2;
      answer=String(area?a*b:2*(a+b));
      prompt=t('Kenarları '+a+' cm ve '+b+' cm olan dikdörtgenin '+(area?'alanı':'çevresi')+' kaçtır?', 'Find the '+(area?'area':'perimeter')+' of a rectangle measuring '+a+' cm by '+b+' cm.');
      steps=[area?a+' × '+b+' = '+answer+' cm²':'2 × ('+a+' + '+b+') = '+answer+' cm'];parameters={a,b,area};break;
    }
  }
  return {topic,label:strings[language][topic],difficulty,language,prompt,answer,steps,parameters};
}
export function generateWorksheet({grade=6,count=10,difficulty=1,language='tr',seed=1,topic}={}) {
  if (!Number.isInteger(count)||count<1||count>100) throw new RangeError('Count must be 1–100');
  let r=seededRandom(seed), pool=topic?[topic]:topicsForGrade(grade);
  return Array.from({length:count},()=>generateQuestion({topic:pool[int(r,0,pool.length-1)],difficulty,language,random:r}));
}
