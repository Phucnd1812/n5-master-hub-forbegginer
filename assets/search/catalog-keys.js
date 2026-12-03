import {fold,hiragana,IS_ROMAN,japaneseKey,literalSpelling,oneEdit,romanAliases,romanize,romanKey} from './text.js';

export const HAN = /\p{Script=Han}/u;
const JAPANESE_RUN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々〆〇ー0-9]+/gu;
const KANA_RUN = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
const prefix = value => value.length >= 2 ? value.slice(0,2) : '';
const numberKey=value=>value.match(/^\d{1,2}/u)?.[0];
export const glossParts = value => String(value || '').split(/[;,；，]/u)
  .map(part=>part.normalize('NFC').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()).filter(Boolean);
const words = value => value.split(/\s+/u).filter(Boolean);
function glossKeys(value) {
  return [...new Set(words(value).sort((a,b)=>b.length-a.length).map(prefix).filter(Boolean))]
    .map(key=>'v-'+key);
}
export function nearGloss(meaning,query) {
  const wanted=words(query);
  if (wanted.length<2 || wanted.length>8) return false;
  const source=words(meaning);
  return source.some((_,start)=>{
    if (start+wanted.length>source.length) return false;
    let differences=0;
    return wanted.every((word,index)=>{
      const actual=source[start+index];
      return word===actual || ++differences===1 && word.length>=3 && oneEdit(word,actual);
    }) && differences===1;
  });
}
export const bucket = character => (character.codePointAt(0) % 256).toString(16).padStart(2,'0');
export const kanjiKey = character => 'h-' + bucket(character);
const literalKey = word => 'x-'+bucket(word);
export const readingKeys = kana => [...new Set(romanAliases(romanize(hiragana(kana))).map(value=>value.slice(0,2)).filter(Boolean))];

export function wordKeys([,title,kana,,meaning,aliases]) {
  const keys = new Set(readingKeys(kana).map(key => 'r-' + key));
  for (const spelling of [title,...aliases]) {
    const literal=literalSpelling(spelling);
    if (literal) keys.add(literalKey(literal));
    const number=numberKey(japaneseKey(spelling));
    if (number) keys.add('d-'+number);
  }
  for (const char of [title,...aliases].join('')) if (HAN.test(char)) keys.add(kanjiKey(char));
  for (const gloss of glossParts(meaning)) for (const key of glossKeys(fold(gloss))) keys.add(key);
  return keys;
}

export function queryKeys(text) {
  const normalized = text.normalize('NFKC').trim();
  const runs = [...normalized.matchAll(JAPANESE_RUN)].map(match => japaneseKey(match[0]));
  const isLatin = !runs.length;
  const roman = isLatin && IS_ROMAN.test(normalized) ? romanKey(normalized) : '';
  const latin = isLatin ? fold(normalized).replace(/[^a-z0-9]+/g,' ').trim() : '';
  const singleKanji = runs.length===1 && Array.from(runs[0]).length===1 && HAN.test(runs[0]) ? runs[0] : '';
  const keys = new Set();
  const literal=literalSpelling(normalized);
  if (literal) keys.add(literalKey(literal));
  if (roman) keys.add('r-' + roman.slice(0,2));
  for (const key of glossKeys(latin).slice(0,4)) keys.add(key);
  for (const run of runs) {
    const number=numberKey(run);
    if (number) keys.add('d-'+number);
    for (const char of run) if (HAN.test(char)) keys.add(kanjiKey(char));
    if (KANA_RUN.test(run)) for (const key of readingKeys(run)) keys.add('r-' + key);
  }
  return {keys,runs,roman,latin,singleKanji,literal};
}

function stems(value,group) {
  if (!/^(?:I|II|III|i|na|nvs)$/.test(group)) return [];
  if (group==='na' || group==='nvs') return [value];
  if (group==='III' && /(?:する|くる)$/u.test(value)) {
    return [...['し','す','さ','で','き','こ','く'].map(stem=>value.slice(0,-2)+stem)];
  }
  return [Array.from(value).slice(0,-1).join('')];
}

export function wordMatch(row, {runs,roman,latin,singleKanji,literal}) {
  const [,title,kana,group,vi,aliases] = row;
  if (literal && [title,...aliases].some(spelling=>literalSpelling(spelling)===literal)) return 'head';
  const forms = [title,...aliases,kana].map(japaneseKey);
  if (singleKanji) {
    const contains = forms.slice(0,-1).some(word=>word.includes(singleKanji));
    return contains ? 'head' : '';
  }
  if (runs.length) {
    for (const run of runs) {
      for (const form of forms) {
        if (/^\d+$/u.test(run)) {
          if (form===run) return 'head';
          continue;
        }
        if (run.includes(form)) return 'analyze';
        if (stems(form,group).some(stem=>stem.length && run.includes(stem) && run.length>stem.length)) return 'analyze';
      }
    }
    return forms.some(form=>form.startsWith(runs[0])) ? 'head' : '';
  }
  if (roman) {
    const letters = romanAliases(romanize(kana));
    if (letters.includes(roman) || stems(kana,group).some(stem=>romanAliases(romanize(stem))
      .some(key=>key && roman.startsWith(key) && roman.length>key.length))) return 'analyze';
    if (letters.some(value=>value.startsWith(roman))) return 'head';
  }
  return latin && glossParts(vi).map(fold).some(meaning=>(' '+meaning).includes(' '+latin) || nearGloss(meaning,latin))
    ? 'head' : '';
}
