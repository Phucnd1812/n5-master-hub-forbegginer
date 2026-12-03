#!/usr/bin/env node
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {builtInRows,jmdictRows,catalogRows,EXTRA_WORDS} from '../../assets/search/lexicon.js';
import {makeLemma} from '../../assets/search/morphology.js';
import {HAS_HAN,IS_KANA,hiragana,japaneseKey,plain,romanize,wordPieces} from '../../assets/search/text.js';

const {values:options}=parseArgs({options:{root:{type:'string'},out:{type:'string'},
  'write-baseline':{type:'string'},baseline:{type:'string'}}});
const root=resolve(options.root || fileURLToPath(new URL('../../',import.meta.url)));
const {bucket,queryKeys,wordMatch,wordKeys}=await import(pathToFileURL(join(root,'assets/search/catalog-keys.js')));
const read=file=>readFileSync(join(root,file),'utf8');
const json=file=>JSON.parse(read(file));
const expanded='assets/dictionary/v1/';
const meta=json(expanded+'index.json');
const html=read('index.html');
const teaching=name=>JSON.parse(html.match(new RegExp('const '+name+' = (.+);'))[1]);
const joinKey=(...parts)=>parts.map(value=>String(value ?? '')).join('\0');
const term=(jp,kana)=>joinKey(japaneseKey(jp),japaneseKey(kana));
const unique=values=>new Set(values);
const sameCount=(rows,key)=>rows.length-unique(rows.map(key)).size;
const issues=[];
const priorities={index:'P1',homophone:'P1',metadata:'P1',JLPT_VI:'P1',missingVi:'P2',missingKana:'P2',
  missingRomaji:'P2',unverifiedVerb:'P2',unverifiedSource:'P2',missingKanjiVi:'P3',duplicate:'P3',markup:'P2'};
function issue(type,id,word,source,detail='') {
  issues.push({id:[type,source,id,detail].join(':'),word,source,type,priority:priorities[type],status:'open',detail});
}
const sources={};
const fromCurriculum=['VOCAB_DATA','N5_SUPPLEMENT_VOCAB_DATA'].flatMap(teaching);
const base=[
  ...fromCurriculum.map(row=>({...row,source:'Giáo trình Dũng Mori'})),
  ...builtInRows(json('assets/search/builtin-dictionary.json')),
  ...['essentials','context','hotfix'].flatMap(name=>jmdictRows(json('assets/search/jmdict-'+name+'.json'))
    .map(row=>({...row,source:'JMdict '+name}))),
  ...EXTRA_WORDS.map(([jp,kana,vi,pos],i)=>({id:'extra:'+i,jp,kana,vi,pos,source:'Built-in bổ sung'})),
];
const core=json(expanded+'vocab-n5.json');
const shards=new Map();
const catalog=new Map();
const rowKey=row=>joinKey(row[0] || row[8],row[1],row[2],row[8]);
const locations=new Map();
for (const key of meta.words) {
  const rows=json(expanded+'words/'+key+'.json');
  const records=new Set();
  shards.set(key,records);
  for (const row of rows) {
    const id=rowKey(row);
    if (records.has(id)) issue('duplicate',id,row[1],'JMdict Extended',key);
    records.add(id);
    if (locations.has(id) && JSON.stringify(catalog.get(id))!==JSON.stringify(row)) issue('metadata',id,row[1],'JMdict Extended',key);
    if (!locations.has(id)) locations.set(id,new Set());
    locations.get(id).add(key);
    catalog.set(id,row);
  }
}
const all=[...base,...catalogRows([...core,...catalog.values()])];
const merged=new Map();
const exactFromSource=new Set();
const kanaGroups=new Map();
const rawDuplicateSeen=new Set();
for (const [index,row] of all.entries()) {
  const source=row.catalog?(row.dictionaryLevel ? 'OpenJLPT / JMdict '+row.dictionaryLevel : 'JMdict Extended'):row.source;
  const lemma=makeLemma(row);
  const id=lemma.id || row.referenceId || [lemma.jp,lemma.kana,index].join('/');
  const meaning=lemma.vi.trim();
  const stat=sources[source]??={total:0,missingVi:0,missingKana:0,missingRomaji:0,unverifiedVerb:0,duplicates:0,markup:0};
  stat.total++;
  for (const [type,bad] of Object.entries({
    missingVi:!meaning,missingKana:!IS_KANA.test(lemma.kana),missingRomaji:!lemma.romaji,
    unverifiedVerb:/^Động từ/.test(lemma.pos) && !/^(?:I|II|III)$/.test(lemma.group),
    markup:/<\/?[a-z][^>]*>|\{\{|\[\[|&(?:lt|gt|nbsp);/i.test(meaning),
  })) if (bad) {stat[type]++;issue(type,id,lemma.jp,source);}
  const duplicate=joinKey(source,lemma.jp,lemma.kana,meaning,row.sourceId);
  if (rawDuplicateSeen.has(duplicate)) {
    stat.duplicates++;
    issue('duplicate',id,lemma.jp,source);
  }
  rawDuplicateSeen.add(duplicate);
  if (!lemma.jp || !lemma.pos && row.catalog) issue('metadata',id,lemma.jp,source);
  if (row.catalog && !row.sourceId) issue('unverifiedSource',id,lemma.jp,source);
  if (!japaneseKey(lemma.jp)) continue;
  const key=term(lemma.jp,lemma.kana);
  const prior=merged.get(key);
  if (!prior || !prior.vi && meaning) merged.set(key,{jp:lemma.jp,vi:meaning,kana:lemma.kana});
  if (meaning) {
    for (const jp of [lemma.jp,...(row.aliases || [])]) exactFromSource.add(term(jp,lemma.kana));
    const spellings=wordPieces(plain(row.kanji || row.jp));
    const readings=wordPieces(plain(row.kana,true));
    if (spellings.length===readings.length) spellings.forEach((jp,i)=>exactFromSource.add(term(jp,readings[i])));
  }
  if (IS_KANA.test(lemma.kana)) {
    if (!kanaGroups.has(lemma.kana)) kanaGroups.set(lemma.kana,new Set());
    kanaGroups.get(lemma.kana).add(key);
  }
}
const ref={};
for (const line of read('docs/v5.52.5-coverage.csv').trim().split('\n').slice(1)) {
  const [level,id,jp,kana]=line.slice(1,-1).split('","');
  const stats=ref[level]??={total:0,withVi:0};
  stats.total++;
  if (exactFromSource.has(term(jp,kana))) stats.withVi++;
  else issue('JLPT_VI',id,jp,'OpenJLPT '+level,kana);
}

let indexedQueries=0;
const testedReadings=new Set();
function checkQuery(row,keys,query,type) {
  indexedQueries++;
  const descriptor=queryKeys(query);
  if ([...descriptor.keys].some(key=>keys.has(key)) && wordMatch(row,descriptor)) return;
  issue(type,rowKey(row),row[1],'JMdict Extended',query);
}
for (const [id,row] of catalog) {
  const [,jp,kana,,vi,aliases]=row;
  const actual=locations.get(id);
  const expected=wordKeys(row);
  if ([...expected].some(key=>!actual.has(key))) issue('index',id,jp,'JMdict Extended','missing shard');
  for (const word of unique([jp,...aliases,kana,romanize(kana)])) {
    const before=issues.length;
    checkQuery(row,actual,word,word===kana && kanaGroups.get(kana)?.size>1?'homophone':'index');
    if (word===kana && issues.length===before) testedReadings.add(kana);
  }
  const tokens=vi.split(/[;,；，]/)[0].replace(/\([^)]*\)/g,'').trim().split(/\s+/);
  if (vi && tokens.join(' ').length>=2) checkQuery(row,actual,tokens.join(' '),'index');
}
const kanjiRows=[...json(expanded+'kanji-core.json'),...meta.kanji.flatMap(key=>json(expanded+'kanji/'+key+'.json'))];
const kanjiMap=new Map();
for (const row of kanjiRows) {
  const [jp,on,kun,strokes,radical,level,,[vi,hanviet]=[]]=row;
  if (kanjiMap.has(jp)) issue('duplicate',jp,jp,'KANJIDIC2');
  kanjiMap.set(jp,row);
  if (!HAS_HAN.test(jp) || [...jp].length!==1 || !Array.isArray(on) || !Array.isArray(kun) ||
      !Number.isInteger(strokes) || strokes<1 || !Number.isInteger(radical) || radical<1 || radical>214 ||
      ![0,1,2,3,4,5].includes(level)) issue('metadata',jp,jp,'KANJIDIC2');
  if (!vi || !hanviet) issue('missingKanjiVi',jp,jp,'KANJIDIC2');
}
for (const key of meta.kanji) for (const [jp] of json(expanded+'kanji/'+key+'.json')) {
  if (bucket(jp)!==key) issue('index',jp,jp,'KANJIDIC2',key);
}
const strokesRows=meta.strokes.flatMap(key=>json(expanded+'strokes/'+key+'.json').map(row=>[key,...row]));
for (const [key,jp,paths] of strokesRows) {
  if (bucket(jp)!==key || !paths.length || paths.some(path=>!/^M[\d\s,.-]/i.test(path))) {
    issue('metadata',jp,jp,'KanjiVG',key);
  }
}
const lessonKanji=['KANJI_DATA','N5_SUPPLEMENT_KANJI_DATA'].flatMap(teaching);
const dictionary={
  uniqueWrittenReading:merged.size,missingVi:[...merged.values()].filter(row=>!row.vi).length,
  rawCatalogUniqueRecords:catalog.size+core.length,sourceRowDuplicatesInCore:sameCount(core,rowKey),
  homophoneGroups:[...kanaGroups.values()].filter(values=>values.size>1).length,
  homophoneGroupsOverThree:[...kanaGroups.values()].filter(values=>values.size>3).length,
  catalogReadingsWithExactRoute:testedReadings.size,indexedQueries,
};
const kanji={metadata:kanjiMap.size,strokeRecords:strokesRows.length,courseRows:lessonKanji.length,
  courseCoverage:lessonKanji.filter(row=>kanjiMap.has(row.kanji)).length,
  reference:[5,4,3,2,1].map(level=>({level:'N'+level,count:kanjiRows.filter(row=>row[5]===level).length,
    withVi:kanjiRows.filter(row=>row[5]===level && row[7]?.[0]).length}))};
const counts=Object.fromEntries(Object.keys(priorities).map(type=>[type,0]));
for (const row of issues) counts[row.type]++;
const baseline={counts,ref,critical:issues.filter(row=>row.priority==='P1' || row.type==='markup').map(row=>row.id).sort()};
const summary={sources,ref,dictionary,kanji,counts};
const stringify=value=>JSON.stringify(value,null,2)+'\n';
if (options['write-baseline']) writeFileSync(options['write-baseline'],stringify(baseline));
if (options.out) {
  writeFileSync(options.out+'.json',stringify({...summary,issues}));
  const rows=Object.entries(sources).map(([name,s])=>[name,s.total,s.missingVi,s.missingKana,s.missingRomaji,s.unverifiedVerb,s.duplicates,s.markup]);
  const table=(headers,rows)=>'| '+headers.join(' | ')+' |\n| '+headers.map(()=>'---').join(' | ')+' |\n'+
    rows.map(row=>'| '+row.join(' | ')+' |').join('\n');
  writeFileSync(options.out+'.md',['# Kiểm định từ điển',table(['Nguồn','Mục','Thiếu Việt','Thiếu Kana','Thiếu Romaji','Chưa rõ nhóm','Trùng','Markup'],rows),
    table(['Cấp tham chiếu','Có nghĩa Việt','Tổng'],Object.entries(ref).map(([level,s])=>[level,s.withVi,s.total])),
    table(['Chỉ số','Số mục'],[...Object.entries(dictionary),...Object.entries(counts),['Kanji',kanji.metadata],['Có thứ tự nét',kanji.strokeRecords]]),
    'Chi tiết theo ID, nguồn, ưu tiên và trạng thái nằm trong tệp JSON kèm theo. Các chỉ số schema và tra cứu không xác nhận nghĩa theo ngữ cảnh.'].join('\n\n')+'\n');
}
console.log(stringify(summary));
if (options.baseline) {
  const prior=JSON.parse(readFileSync(options.baseline,'utf8'));
  const allowed=new Set(prior.critical);
  const newCritical=baseline.critical.filter(id=>!allowed.has(id));
  const increased=Object.keys(counts).filter(type=>counts[type]>(prior.counts[type] ?? 0));
  const dropped=Object.keys(prior.ref).filter(level=>ref[level]?.withVi<prior.ref[level].withVi || !ref[level]);
  if (newCritical.length || increased.length || dropped.length) {
    console.error(stringify({increased,dropped,newCritical:newCritical.slice(0,20)}));
    process.exitCode=1;
  }
}
