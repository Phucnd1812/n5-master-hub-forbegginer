#!/usr/bin/env node
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {COURSE} from '../../assets/grammar/course.js';
import {EXTENSIONS} from '../../assets/grammar/extensions.js';
import {COMPARISONS} from '../../assets/grammar/comparisons.js';
import {GRAMMAR_GUIDES} from '../../assets/search/grammar-data.js';
import {QUESTION_SETS,QUESTIONS_BY_TOPIC} from '../../assets/grammar/questions.js';
import {japaneseKey,plain} from '../../assets/search/text.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const html=readFileSync(join(root,'index.html'),'utf8');
const dataset=name=>JSON.parse(html.match(new RegExp('const '+name+' = (.+);'))[1]);
const compareKey=([id])=>'compare:'+id;
const topics=new Map();
const audited = new Map();
for (const [id,title,,, , , , , examples] of [...COURSE,...EXTENSIONS]) topics.set(id,{title,examples});
for (const guide of GRAMMAR_GUIDES) topics.set(guide.id,guide);
for (const comparison of COMPARISONS) topics.set(compareKey(comparison),{title:comparison[1],examples:[]});
for (const item of dataset('GRAMMAR_DATA')) {
  const topic=topics.get(item.id) || {title:plain(item.title),examples:[]};
  topics.set(item.id,{...topic,examples:[...topic.examples,...(item.examples || []).map(e=>[plain(e.audio || e.jp),e.kana,e.vi])]});
}
const isQuestion=jp=>/[?？]\s*$|(?:ですか|ますか|ませんか|ましたか|ましょうか|くれるか|かな|のか|だろうか)[。.\s]*$/u.test(jp);
const normalize=jp=>japaneseKey(jp).replace(/[。.!！？?»]+$/u,'');
const grammarRows=[];
for (const [id,{title,examples}] of topics) {
  const authored=new Set((QUESTIONS_BY_TOPIC.get(id) || []).map(row=>normalize(row.question[0])));
  const seen=new Set();
  for (const [index,entry] of examples.entries()) {
    const [jp]=entry;
    if(!jp || !isQuestion(jp) || seen.has(normalize(jp))) continue;
    seen.add(normalize(jp));
    const following=examples[index+1];
    const adjacent=following && !isQuestion(following[0]) &&
      (/^(?:はい|いいえ|ええ|うん|ううん|そうです|いいですよ)/u.test(following[0]) || /câu trả lời/i.test(following[3] || ''));
    const written=normalize(jp);
    const related=[...authored].find(question=>question.length>=6 && written.includes(question));
    const state=authored.has(written) ? 'answered' : related ? 'matched-question-in-composite' :
      adjacent ? 'existing-response-cue' : 'review';
    grammarRows.push([id,title,jp,state]);
    audited.set(id,true);
  }
  if (authored.size && !seen.size) grammarRows.push([id,title,'','authored-topic']);
}
const csv=line=>line.map(value=>'"'+String(value ?? '').replaceAll('"','""')+'"').join(',');
if (process.argv[2]) writeFileSync(process.argv[2],[['topic','title','source_question','coverage'],...grammarRows].map(csv).join('\n')+'\n');


console.log(JSON.stringify({topics:topics.size,topicsWithSourceQuestions:audited.size,
  sourceQuestions:grammarRows.filter(row=>row[2]).length,
  answeredExactSource:grammarRows.filter(row=>row[3]==='answered').length,
  earlierAdjacentCue:grammarRows.filter(row=>row[3]==='existing-response-cue').length,
  compositeWithMatchingQuestion:grammarRows.filter(row=>row[3]==='matched-question-in-composite').length,
  needsReview:grammarRows.filter(row=>row[3]==='review').length,
  authoredTopics:QUESTIONS_BY_TOPIC.size,authoredSets:QUESTION_SETS.length},null,2));
