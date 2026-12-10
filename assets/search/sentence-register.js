import {generateForms} from './morphology.js';

const pairs=new Map([
  ['dictionary','masu'],['negative','masen'],['past','mashita'],['negativePast','masenPast'],
  ['progressive','progressivePolite'],['progressiveNegative','progressivePoliteNegative'],
]);
const inverse=new Map([...pairs].map(([plain,polite])=>[polite,plain]));

export function equivalentRegister(analysis) {
  if (analysis?.coverage!==1) return null;
  const source=analysis.japanese;
  if (!source || /[?？!！]/u.test(source) || /。.+/u.test(source)) return null;
  const term=analysis.parts.findLast(part=>part.kind!=='punct');
  if (!term?.lemma || !['I','II','III'].includes(term.lemma.group) ||
      term.alternatives?.some(option=>option.lemma.jp!==term.lemma.jp || option.lemma.kana!==term.lemma.kana)) return null;
  const form=term.form?.key || (term.jp===term.lemma.jp?'dictionary':'');
  const target=pairs.get(form)||inverse.get(form);
  if (!target) return null;
  const inflection=target==='dictionary'?term.lemma.jp:generateForms(term.lemma).get(target)?.jp;
  const punctuation=source.endsWith('。')?'。':'';
  const body=punctuation?source.slice(0,-1):source;
  return inflection && body.endsWith(term.jp)?{
    text:body.slice(0,body.length-term.jp.length)+inflection+punctuation,
    label:pairs.has(form)?'Cách nói lịch sự':'Cách nói thông thường',
  }:null;
}
