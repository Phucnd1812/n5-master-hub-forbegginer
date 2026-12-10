import {escapeResult as esc} from '../search/result-ui.js';
import {hiragana} from '../search/text.js';

const run = /[\p{Script=Han}々〆ヶ]+|[ぁ-ゖァ-ヺー]+|[^\p{Script=Han}々〆ヶぁ-ゖァ-ヺー]+/gu;
const kanji = /^[\p{Script=Han}々〆ヶ]+$/u;
const kana = /^[ぁ-ゖー]+$/u;

// Align only when the supplied reading has one way to match the written Kana.
export function readingRuns(written,reading) {
  const parts=String(written).match(run)||[];
  const target=hiragana(String(reading||'')).replace(/[^ぁ-ゖー]/gu,'');
  if (!target || target.length>240 || !parts.some(value=>kanji.test(value))) return null;
  const memo=new Map();
  function align(index,offset) {
    if (index===parts.length) return offset===target.length ? [[]] : [];
    const key=index+':'+offset;
    if (memo.has(key)) return memo.get(key);
    const word=parts[index];
    const normalized=hiragana(word);
    let fits=[];
    if (kanji.test(word)) {
      for (let end=offset+1;end<=target.length && fits.length<2;end++) {
        fits.push(...align(index+1,end).map(tail=>[[word,target.slice(offset,end)],...tail]));
      }
    } else {
      const literal=kana.test(normalized)?normalized:'';
      if (target.startsWith(literal,offset)) {
        fits=align(index+1,offset+literal.length).map(tail=>[[word,''],...tail]);
      }
    }
    fits=fits.slice(0,2);
    memo.set(key,fits);
    return fits;
  }
  const matches=align(0,0);
  return matches.length===1?matches[0]:null;
}

export function verifiedRuby(written,reading,shown=true) {
  const aligned=readingRuns(written,reading);
  return aligned ? aligned.map(([value,kana])=>kana ?
    '<ruby>'+esc(value)+'<rt data-grammar-reading="furigana" '+(shown?'':'hidden')+'>'+esc(kana)+'</rt></ruby>' : esc(value)).join('') : esc(written);
}
