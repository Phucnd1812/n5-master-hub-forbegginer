import {HAS_JAPANESE,fold,hiragana,japaneseKey,romanize} from '../search/text.js';

export const RULE_VERSION = 'rules-4';
const subjectWords = new Map(Object.entries({
  私:'tôi',私たち:'chúng tôi',僕:'tôi',彼:'anh ấy',彼女:'cô ấy',先生:'giáo viên',学生:'học sinh',友達:'bạn',
  子供:'trẻ em',子ども:'trẻ em',風:'gió',雨:'mưa',雪:'tuyết',猫:'mèo',犬:'chó',
}));
const nouns = new Map(Object.entries({
  テレビ:'TV',本:'sách',薬:'thuốc',音楽:'nhạc',映画:'phim',日本語:'tiếng Nhật',日本:'Nhật Bản',学校:'trường',
  水:'nước',お茶:'trà',ご飯:'cơm',朝ご飯:'bữa sáng',家:'nhà',公園:'công viên',図書館:'thư viện',教室:'lớp học',
  東京:'Tokyo',大阪:'Osaka',京都:'Kyoto',英語:'tiếng Anh',パン:'bánh mì',コーヒー:'cà phê',車:'ô tô',駅:'nhà ga',
  ここ:'đây',そこ:'đó',あそこ:'kia',服:'quần áo',シャツ:'áo sơ mi',上着:'áo khoác',
  靴:'giày',靴下:'tất',ズボン:'quần',スカート:'váy',帽子:'mũ',
  紙:'giấy',神:'thần linh',髪:'tóc',玄関:'lối vào nhà',
  財布:'ví tiền',宿題:'bài tập',作文:'bài văn',電車:'tàu',傘:'ô',言葉:'từ ngữ',富士山:'núi Phú Sĩ',
  昼ご飯:'cơm trưa',子供:'trẻ em',子ども:'trẻ em',
  約束:'cuộc hẹn',時間:'thời gian',勉強:'việc học',雑誌:'tạp chí',
}));
const times = new Map(Object.entries({
  毎日:'mỗi ngày',毎朝:'mỗi sáng',今:'bây giờ',今日:'hôm nay',明日:'ngày mai',昨日:'hôm qua',明後日:'ngày kia',
  今朝:'sáng nay',今晩:'tối nay',来週:'tuần sau',来年:'năm sau',昨夜:'tối qua',先週:'tuần trước',さっき:'lúc nãy',
}));
const verbs = new Map(Object.entries({
  見る:'xem',観る:'xem',飲む:'uống',食べる:'ăn',読む:'đọc',勉強する:'học',寝る:'đi ngủ',行く:'đi',来る:'đến',
  吹く:'thổi',泣く:'khóc',眠る:'ngủ',帰る:'về',買う:'mua',書く:'viết',話す:'nói',住む:'sống',働く:'làm việc',起きる:'thức dậy',待つ:'đợi',
  泳ぐ:'bơi',遊ぶ:'chơi',走る:'chạy',歩く:'đi bộ',開ける:'mở',閉める:'đóng',作る:'làm',使う:'dùng',
  着る:'mặc',履く:'mặc',穿く:'mặc',被る:'đội',冠る:'đội',
  信じる:'tin vào',切る:'cắt',知る:'biết',
  忘れる:'quên',終わる:'hoàn thành',直す:'sửa',乗り遅れる:'lỡ',出る:'rời',持つ:'cầm',見える:'nhìn thấy',
  する:'làm',やる:'làm',言う:'nói',思う:'nghĩ',
  遅れる:'đến muộn',間に合う:'kịp',始める:'bắt đầu',借りる:'mượn',返す:'trả lại',降る:'rơi',持っていく:'mang theo',
}));
const clothing = new Map([
  ['着る',new Set(['服','シャツ','上着'])],
  ['履く',new Set(['靴','靴下','ズボン','スカート'])],
  ['穿く',new Set(['ズボン','スカート'])],
  ['被る',new Set(['帽子'])],['冠る',new Set(['帽子'])],
]);
const adjectives = new Map(Object.entries({
  暑い:'nóng',寒い:'lạnh',高い:'cao',安い:'rẻ',大きい:'lớn',小さい:'nhỏ',新しい:'mới',古い:'cũ',
  静か:'yên tĩnh',元気:'khỏe',忙しい:'bận',おいしい:'ngon',きれい:'đẹp',難しい:'khó',簡単:'đơn giản',
}));
const leading = {
  dictionary:'',masu:'',copula:'',adjPolite:'',past:'đã',mashita:'đã',adjPast:'đã',adjPastPolite:'đã',
  negative:'không',masen:'không',adjNeg:'không',adjNegPolite:'không',adjNegAlt:'không',adjNegFormal:'không',
  negativePast:'đã không',masenPast:'đã không',adjNegPast:'đã không',adjNegPastPolite:'đã không',
  adjNegPastAlt:'đã không',adjNegPastFormal:'đã không',
  progressive:'đang',progressivePolite:'đang',progressivePast:'lúc đó đang',progressivePlainPast:'lúc đó đang',
  progressiveShort:'đang',
  progressiveNegative:'không',progressivePoliteNegative:'không',progressiveNegativePast:'đã không',
  progressivePoliteNegativePast:'đã không',desire:'muốn',desirePolite:'muốn',desireNegative:'không muốn',
  request:'hãy',negativeRequest:'vui lòng đừng',duty:'phải',dutyPolite:'phải',dutyNakute:'phải',
  dutyNakutePolite:'phải',dutyNaito:'phải',dutyNaitoPlain:'phải',
  optional:'không cần',optionalPolite:'không cần',permit:'có thể',permitShort:'được phép',permitPolite:'có thể',permitQuestion:'có thể',
  prohibition:'không được',prohibitionPolite:'không được',experience:'đã từng',experiencePolite:'đã từng',
  afterTe:'',before:'',simultaneous:'',tara:'',ba:'',appearance:'có vẻ sắp',appearanceReason:'có vẻ sắp',
  invite:'',potential:'có thể',potentialNegative:'không thể',potentialPolite:'có thể',
  potentialPoliteNegativePast:'đã không thể',potentialNegativePast:'đã không thể',
  passiveProgressive:'được',passiveProgressivePolite:'được',
  causativeDuty:'phải',causativeDutyPolite:'phải',receiveFavorPast:'đã được',
  continue:'tiếp tục',continueProgressive:'vẫn đang tiếp tục',continueProgressivePolite:'vẫn đang tiếp tục',
  prepare:'',preparePolite:'sẽ',preparePast:'đã',prepareBa:'',
  finish:'',finishPolite:'',finishPast:'đã',finishPolitePast:'đã',finishShort:'',finishShortPast:'đã',
};
const ongoing = new Set(['見る','観る','食べる','飲む','読む','勉強する','書く','話す','吹く','降る','泣く','眠る','知る','働く','待つ','泳ぐ','遊ぶ','走る','歩く','作る','返す',...clothing.keys()]);
const motion = new Set(['行く','来る','帰る']);
const join = words => words.filter(Boolean).join(' ');
const rootOf = token => token?.lemma?.jp || '';
const finish = (text, question) => text.charAt(0).toUpperCase() + text.slice(1) + (question ? '?' : '.');
const role = token => token?.kind==='function' ? token.jp : '';
const determiners = new Map([['この','này'],['その','đó'],['あの','kia']]);
const adjuncts = new Map([['一緒に','cùng nhau'],['早めに','sớm'],['せっかく','đã cất công'],['全部','hết']]);

function sentencePart(tokens, relative = false, advice = false) {
  const uncertain=role(tokens.at(-1))==='かもしれない';
  if (uncertain) tokens=tokens.slice(0,-1);
  let predicate = tokens.at(-1);
  let root = rootOf(predicate);
  const form = predicate?.form?.key || 'dictionary';
  if (!Object.hasOwn(leading,form)) return null;
  let verb = verbs.get(root) || adjectives.get(root);
  const context=predicate?.sense && ['を','に'].includes(role(tokens.at(-2))) ? predicate.sense : null;
  if (context) {
    verb=context.meaning;
    predicate={...predicate,alternatives:[]};
    tokens=tokens.slice(0,-3).concat(predicate);
  }
  if (root === 'いる' || root === '居る') verb = 'ở';
  if (root === '聞く' && tokens[0]?.lemma?.jp === '音楽' && tokens[1]?.jp === 'を') verb = 'nghe';
  const weather=root==='降る' && tokens.some((word,index)=>['雨','雪'].includes(rootOf(word)) && role(tokens[index+1])==='が');
  const connector=tokens.at(-2);
  if (connector?.form?.key==='te' && root==='行く' && rootOf(connector)==='持つ') {
    predicate={...predicate,alternatives:[],lemma:connector.lemma};
    tokens=tokens.slice(0,-2).concat(predicate);
    root='持つ';
    verb='mang theo';
  }
  if (!verb || (form.startsWith('progressive') && !ongoing.has(root) && root !== '来る' && !context) ||
      /^causativeDuty/.test(form) && root!=='終わる') return null;
  const ambiguous=(token,option)=>japaneseKey(option.lemma.jp)!==japaneseKey(rootOf(token)) ||
    option.form && token.form && option.form.key !== token.form.key && option.form.grammar !== token.form.grammar;
  const completionAlready=form==='finishShortPast' || root==='帰る' && /^(?:finish.*Past|past|mashita)$/u.test(form);
  if (tokens.some(token=>token.alternatives?.some(option=>ambiguous(token,option) &&
      !(token.text==='もう' && completionAlready) && !(token===predicate && weather && option.lemma.jp==='降りる') &&
      !(token===predicate && verb==='ở' && option.lemma.jp==='要る' && tokens.some((piece,i)=>
        piece.jp==='に' && nouns.has(rootOf(tokens[i-1]))))))) return null;

  const args = {time:'',subject:'',object:'',place:'',compare:'',companion:'',manner:'',giver:'',effort:'',quantity:''};
  const garments = clothing.get(root);
  let still = false, already=false;
  for (let i=0;i<tokens.length-1;i++) {
    const token=tokens[i];
    let word=rootOf(token);
    let particle=role(tokens[i+1]);
    let noun=nouns.get(word) || subjectWords.get(word);
    if (word==='約束' && particle==='の' && /^~?時間$/u.test(rootOf(tokens[i+2])) && root==='間に合う') {
      i+=2;
      noun='giờ hẹn';
      particle=role(tokens[i+1]);
    }
    const marked=tokens.slice(i,-1).findIndex(piece=>['は','が','を','に','へ','で'].includes(role(piece)) || piece.text==='でも');
    if (!relative && marked>=2 && !particle) {
      const end=i+marked-1;
      const head=tokens[end];
      const modifiers=tokens.slice(i,end);
      const headMeaning=nouns.get(rootOf(head));
      const modifier=modifiers.at(-1);
      if (headMeaning && modifiers.length===1 && determiners.has(modifier.text)) {
        noun=join([headMeaning,determiners.get(modifier.text)]);
      } else if (headMeaning && modifiers.length===1 && modifier.form?.key==='attributive' && adjectives.has(rootOf(modifier))) {
        noun=join([headMeaning,adjectives.get(rootOf(modifier))]);
      } else if (headMeaning && ['past','negative','negativePast'].includes(modifier.form?.key)) {
        const embedded=sentencePart(modifiers,true);
        if (embedded && !embedded.subject && embedded.object==='') noun=join([headMeaning,embedded.text,embedded.time]);
      }
      if (noun && headMeaning && noun.startsWith(headMeaning+' ')) {
        i=end;
        word=rootOf(head);
        particle=role(tokens[i+1]);
      }
    }
    let slot, meaning;
    if (times.has(word) && (!particle || particle === 'は' || particle==='までに')) {
      slot='time';
      meaning=(particle==='までに'?'chậm nhất vào ':'')+times.get(word);
    } else if (word === 'まだ' && !particle && /^(?:negative|masen|progressive.*Negative)/.test(form)) {
      if (still) return null;
      still=true;
      continue;
    } else if (token.text==='もう' && !particle && completionAlready) {
      if (already) return null;
      already=true;
      continue;
    } else if (token.text==='もっと' && tokens[i+1]?.text==='早く' && form==='prepareBa') {
      args.manner='sớm hơn';
      i++;
      continue;
    } else if (adjuncts.has(token.text) && !particle) {
      slot={'一緒に':'companion','早めに':'manner','せっかく':'effort','全部':'quantity'}[token.text];
      meaning=adjuncts.get(token.text);
    } else if (token.kind === 'word') {
      let person=token.vi?.match(/^\(Tên người\)\s*([\p{L}-]+)$/u)?.[1];
      if (person && tokens[i+1]?.text === 'さん' && ['は','が'].includes(tokens[i+2]?.jp)) {
        i++;
        particle=tokens[i+1].jp;
      }
      // Resolve only common case roles whose predicate makes the meaning clear.
      if (particle === 'は' || particle === 'が') {
        slot=particle==='が' && (root==='見える' && nouns.has(word) ||
          form.startsWith('potential') && ['日本語','英語'].includes(word))?'object':'subject';
        meaning=person || noun;
      } else if (particle === 'を' && verb && !motion.has(root) && !adjectives.has(root) && verb !== 'ở') {
        if (garments && !garments.has(word)) return null;
        if (root === '履く' && (word === '靴' || word === '靴下')) verb = 'đi';
        slot='object';
        meaning=noun;
      } else if (particle==='に' && root==='書く' && word==='紙') {
        slot='place';
        meaning='trên '+nouns.get(word);
      } else if (['に','へ'].includes(particle) && (motion.has(root) || particle === 'に' && verb === 'ở')) {
        slot='place';
        meaning=noun;
        if (meaning && root === '来る') meaning='đến ' + meaning;
      } else if (particle==='まで' && (motion.has(root) || root==='歩く') && noun) {
        slot='place';
        meaning='đến '+noun;
      } else if (particle==='に' && form==='receiveFavorPast') {
        slot='giver';
        meaning=word==='先生'?'thầy/cô':noun;
      } else if (particle==='に' && root==='忘れる') {
        slot='place';
        meaning=noun && 'ở '+noun;
      } else if (particle==='に' && root==='乗り遅れる' && word==='電車') {
        slot='object';
        meaning=noun;
      } else if (particle==='に' && root==='間に合う' && noun) {
        slot='place';
        meaning=noun;
      } else if (particle==='で' && root==='書く' && word==='言葉') {
        slot='place';
        meaning=noun && 'bằng '+noun;
      } else if (particle === 'で' && ['図書館','家','公園','教室','学校','ここ','そこ','あそこ'].includes(word)) {
        slot='place';
        meaning=noun && 'ở ' + noun;
      } else if (tokens[i+1]?.text==='でも' && form.startsWith('potential') && ['子供','子ども'].includes(word)) {
        slot='subject';
        meaning='ngay cả '+noun+' cũng';
        particle='でも';
      } else if (particle === 'より' && adjectives.has(root)) {
        slot='compare';
        meaning=nouns.get(word) || subjectWords.get(word);
      }
    }
    if (!slot || !meaning || args[slot]) return null;
    args[slot]=meaning;
    if (particle) i++;
  }
  if (args.compare && !args.subject || garments && !args.object) return null;
  if (form.startsWith('progressive') && root === '来る' && !still) return null;
  if (form.startsWith('finish') && root!=='忘れる' && !args.quantity && !already || form==='receiveFavorPast' && !args.giver ||
      /^causativeDuty/.test(form) && !args.object) return null;
  let prefix=still ? 'vẫn chưa' : args.effort && leading[form]==='đã' || advice && form==='past' ||
    root==='遅れる' && args.subject==='tàu' && leading[form]==='đã' ? '' : leading[form];
  if (root==='知る' && (form==='progressive' || form==='progressivePolite')) prefix='';
  if (!prefix && !uncertain && ['ngày mai','ngày kia','tuần sau','năm sau'].includes(args.time) && !adjectives.has(root)) prefix='sẽ';
  if (root === '行く' && args.place === 'trường') verb='đến';
  if (root === '来る' && args.place.startsWith('đến ')) args.place=args.place.slice(4);
  if (root==='忘れる' && form.startsWith('finish')) verb='để quên';
  if (root==='遅れる' && args.subject==='tàu') verb='đến trễ';
  if (root==='間に合う' && prefix==='đã không') prefix='không';
  if (root === '降る' && args.subject === 'mưa') return {form,subject:'mưa',text:join([args.time,'trời',uncertain && 'có thể',prefix,'mưa'])};
  if (root==='降る' && args.subject==='tuyết' && /^appearance/u.test(form)) return {form,subject:'tuyết',text:prefix+' có tuyết rơi'};
  return {form,subject:args.subject,object:args.object,time:args.time,text:join([
    !relative && args.time,args.subject,args.effort,uncertain && 'có thể',prefix,args.giver,verb,args.quantity,args.object,args.place,
    args.manner,args.companion,already && 'rồi',form.startsWith('prepare') && (!args.manner || form!=='prepareBa') && 'trước',args.compare && 'hơn ' + args.compare,
  ])};
}

function clause(tokens) {
  const [ending,particle,adjective]=tokens.slice(-3);
  const proposition=tokens.slice(0,-3);
  if (ending?.text==='ほう' && role(particle)==='が' && rootOf(adjective)==='いい' &&
      ['past','negative'].includes(proposition.at(-1)?.form?.key)) {
    const recommended=sentencePart(proposition,false,true);
    if (recommended) return {...recommended,text:'nên '+recommended.text};
  }
  return sentencePart(tokens);
}

export function translateRule(analysis) {
  if (!analysis || analysis.coverage !== 1 || analysis.original.length > 240 || /\n/u.test(analysis.original)) return null;
  const raw=analysis.parts;
  if (raw.some((part,i) => part.kind === 'unknown'
      || part.kind === 'punct' && /[。！？!?]/u.test(part.text) && i !== raw.length-1)) return null;
  const parts=raw.filter(part => part.kind !== 'punct');
  const endingQuestion=/[?？]$/u.test(analysis.original);
  const result=(text,notes=[],literalTranslation='')=>({source:'rule',version:RULE_VERSION,translatedText:text,
    japaneseText:analysis.japanese,kanaReading:analysis.readings,romaji:analysis.romaji,contextualNotes:notes,
    ...(literalTranslation?{literalTranslation}:{})});
  const subjectlessQuestion=endingQuestion && parts[0]?.text==='何' && parts.at(-1)?.text==='の' &&
    rootOf(parts.at(-2))==='する' && /^progressive/.test(parts.at(-2)?.form?.key || '') &&
    (parts.length===3 || parts.length===4 && role(parts[1])==='を');
  const casualWait=endingQuestion && parts.at(-1)?.form?.key==='favorRequest' && rootOf(parts.at(-1))==='待つ' &&
    (parts.length===1 || parts.length===2 && parts[0].text==='ちょっと');
  const informal=['Câu hỏi thân mật. Chủ thể được lược theo ngữ cảnh.'];
  if (subjectlessQuestion || casualWait) return result(subjectlessQuestion?'Đang làm gì vậy?':
    parts.length===2?'Chờ một chút được không?':'Chờ được không?',informal);
  if (parts.at(-1)?.grammar==='question-no') {
    const predicate=parts.at(-2);
    if (parts.length===3 && parts[0].text==='何' && predicate?.form?.key==='progressiveShort') {
      const action=sentencePart([predicate]);
      if (action) return result(finish(action.text+' gì vậy',true),informal);
    }
    if (parts[0]?.text==='もう' && predicate?.form?.key==='finishShortPast') {
      const action=sentencePart(parts.slice(0,-1));
      if (action) return result(finish(action.text.replace(/^đã /u,'')+' à',true),informal);
    }
  }
  const last=parts.at(-1);
  if (!endingQuestion && parts.at(-2)?.form?.key==='prepareBa' && last?.lemma?.kana==='いい' &&
    ['adjPast','adjPastPolite'].includes(last.form?.key)) {
    const action=sentencePart(parts.slice(0,-1));
    if (action) return result(finish('giá mà đã '+action.text,false),['Người nói tiếc vì đã không chuẩn bị hoặc làm sớm.'],
      finish('nếu đã '+action.text+' thì tốt rồi',false));
  }
  const invite=parts.at(-1)?.form?.key==='invite';
  const question=invite || /[?？]$/.test(analysis.original) || parts.at(-1)?.jp === 'か' ||
    parts.at(-1)?.text === 'か' || parts.at(-1)?.form?.key === 'permitQuestion';
  if (question && (parts.at(-1)?.jp === 'か' || parts.at(-1)?.text === 'か')) parts.pop();
  const connectorPatterns={afterTe:'sau khi',before:'trước khi',simultaneous:'trong khi',tara:'nếu',ba:'nếu',appearanceReason:'vì',
    ので:'vì',から:'vì',のに:'mặc dù',けど:'tuy',ように:'để',せいで:'do',おかげで:'nhờ'};
  const connectors=parts.flatMap((part,index)=>{
    const marker=part.form?.key || role(part);
    return Object.hasOwn(connectorPatterns,marker) ? [{index,marker,attached:!!part.form}] : [];
  });
  if (connectors.length>1) return null;
  let text, final;
  if (/[「」『』"]/u.test(analysis.original)) {
    const quote=analysis.original.trim().match(/^「[^「」]+」と/u);
    const boundary=parts.length-2;
    const speech=parts.at(-1);
    if (!quote || question || boundary<1 || parts[boundary]?.text!=='と' || !['言う','思う'].includes(rootOf(speech))) return null;
    const content=sentencePart(parts.slice(0,boundary));
    final=sentencePart([speech]);
    if (content && final) text=final.text+': “'+finish(content.text,false).slice(0,-1)+'”';
  } else if (!connectors.length) {
    final=clause(parts);
    if (final) text=final.text;
  } else {
    const [{index,marker,attached}]=connectors;
    let before=parts.slice(0,index+Number(attached));
    let after=parts.slice(index+1);
    const topic=before.findIndex(part=>role(part)==='は');
    if (marker==='ように' && topic>=1 && /^passiveProgressive/.test(after.at(-1)?.form?.key || '')) {
      after=before.slice(0,topic+1).concat(after);
      before=before.slice(topic+1);
    }
    const first=sentencePart(before);
    if (!first) return null;
    final=clause(after);
    const developing=marker==='ように' && after.length===1 && rootOf(after[0])==='なる' &&
      /^desire/.test(after[0].form?.key || '') && /^potential/.test(first.form);
    if (developing) {
      final={...first};
      text=join(['muốn',first.text]);
    } else if (final) {
      const consequent=marker==='tara' && final.text==='ở nhà'?'sẽ ở nhà':final.text;
      const connective=connectorPatterns[marker];
      if (marker==='ように' && !['negative','potential','potentialNegative'].includes(first.form)) return null;
      text=['simultaneous','before','ように'].includes(marker)
        ? consequent + ' ' + connective + ' ' + first.text : connective + ' ' + first.text + ', ' + consequent;
    }
  }
  if (!text || !final) return null;
  if (invite) text+=' nhé';
  else if (question) text+=' không';
  return result(finish(text,question),final.subject ? [] : ['Chủ thể của vị ngữ có thể được lược trong câu gốc.']);
}

const VI_EXAMPLES = [
  ['Tôi đang học tiếng Nhật','日本語を勉強しています','にほんごをべんきょうしています','～ています diễn đạt việc đang làm. Có thể nói 私は日本語を勉強しています khi cần nêu rõ chủ đề.'],
  ['Tôi muốn đi Nhật Bản','日本へ行きたいです','にほんへいきたいです','～たいです diễn đạt mong muốn. Có thể dùng 日本に行きたいです, với に đánh dấu đích đến.'],
  ['Tôi không cần phải đi học ngày mai','明日は学校へ行かなくてもいいです','あしたはがっこうへいかなくてもいいです','～なくてもいいです diễn đạt việc không bắt buộc. は đặt ngày mai làm chủ đề.'],
  ['Tôi phải uống thuốc trước khi đi ngủ','寝る前に薬を飲まなければなりません','ねるまえにくすりをのまなければなりません','～前に nêu mốc trước khi ngủ. ～なければなりません diễn đạt việc phải làm.'],
  ['Tôi đã để quên ví ở nhà','財布を家に忘れてしまいました','さいふをいえにわすれてしまいました','～てしまう có thể nêu kết quả ngoài ý muốn, như để quên ví.'],
  ['Tôi vẫn chưa đọc sách','本をまだ読んでいません','ほんをまだよんでいません','まだ～ていません diễn đạt việc đến giờ vẫn chưa làm.'],
  ['Bạn ăn trưa cùng tôi không','一緒に昼ご飯を食べませんか','いっしょにひるごはんをたべませんか','～ませんか ở đây là lời rủ.'],
  ['Tôi phải hoàn thành bài tập chậm nhất vào ngày mai','明日までに宿題を終わらせなければなりません','あしたまでにしゅくだいをおわらせなければなりません','～までに đặt hạn hoàn thành.'],
  ['Xin chờ một chút','少し待ってください','すこしまってください','Vて + ください là lời nhờ lịch sự.'],
  ['Tôi đang đeo kính','眼鏡をかけています','めがねをかけています','かける với 眼鏡 nghĩa là đeo kính. ～ている ở đây mô tả trạng thái.'],
  ['Bạn có thể giúp tôi không','手伝ってくれませんか','てつだってくれませんか','～てくれませんか hỏi nhờ người nghe làm giúp.'],
  ['Tôi muốn gọi điện thoại','電話をかけたいです','でんわをかけたいです','電話をかける là gọi điện thoại. Thân かけ đi với ～たい.'],
  ['Tôi không hiểu','分かりません','わかりません','Phủ định lịch sự của 分かる.'],
  ['Bạn biết không','知っていますか','しっていますか','～ている với 知る chỉ trạng thái biết.'],
  ['Tôi chưa từng đến Nhật Bản','日本に行ったことがありません','にほんにいったことがありません','Vた + ことがありません diễn tả chưa có kinh nghiệm.'],
  ['Tôi ăn sáng lúc bảy giờ','七時に朝ご飯を食べます','しちじにあさごはんをたべます','Mốc giờ dùng に.'],
  ['Ngày mai tôi sẽ đi làm','明日は仕事に行きます','あしたはしごとにいきます','明日 đặt thời điểm tương lai cho ～ます.'],
  ['Tôi muốn đặt chỗ trước','予約しておきたいです','よやくしておきたいです','～ておく diễn tả chủ động làm việc trước.'],
  ['Bạn có thể nói chậm hơn không','もう少しゆっくり話してくれませんか','もうすこしゆっくりはなしてくれませんか','Nêu mức độ もう少し trước trạng từ.'],
  ['Hôm nay tôi không uống rượu','今日はお酒を飲みません','きょうはおさけをのみません','Đặt 今日 làm chủ đề của hành động phủ định.'],
  ['Vì tàu đến muộn nên tôi không kịp giờ hẹn','電車が遅れたせいで、約束の時間に間に合いませんでした','でんしゃがおくれたせいで、やくそくのじかんにまにあいませんでした','～せいで gắn kết quả bất lợi với nguyên nhân.'],
  ['Xin lỗi vì đến muộn','遅れてすみません','おくれてすみません','Vて đứng trước すみません nêu lý do xin lỗi.'],
];
const viKey = text => text.normalize('NFC').trim().replace(/[.。!?！？]+$/u,'').replace(/\s+/g,' ').toLocaleLowerCase('vi');
const exactVietnamese=new Map(VI_EXAMPLES.map(row=>[viKey(row[0]),row]));
const withoutAccents=new Map();
for (const row of VI_EXAMPLES) {
  const key=fold(viKey(row[0]));
  withoutAccents.set(key,withoutAccents.has(key)?null:row);
}
function vietnameseExample(text) {
  const key=viKey(text);
  return exactVietnamese.get(key) || (key===fold(key) && withoutAccents.get(key)) || null;
}
export const isVietnameseExample = text => !!vietnameseExample(text);

export function translateVietnamese(text) {
  const row=vietnameseExample(text);
  if (!row) return null;
  const [,jp,kana,note]=row;
  return {
    source:'verified',version:RULE_VERSION,translatedText:jp+'。',japaneseText:jp+'。',kanaReading:kana+'。',
    romaji:romanize(hiragana(kana)),contextualNotes:[note],origin:'Câu đối chiếu Việt–Nhật do N5 Master Hub biên soạn',
  };
}

export function directionFor(text,mode,analysis) {
  if (mode === 'vi-ja') return 'vi-ja';
  if (HAS_JAPANESE.test(text)) return 'ja-vi';
  if (mode==='auto' && isVietnameseExample(text)) return 'vi-ja';
  if (mode === 'ja-vi' || (analysis?.coverage === 1 && analysis.parts.some(part => part.form))) return 'romaji';
  return 'vi-ja';
}

export function looksLikeSentence(text,analysis) {
  const words=text.trim().split(/\s+/);
  const tokens=analysis?.parts.filter(part=>part.kind==='word' || part.kind==='function') || [];
  return isVietnameseExample(text) || /[。！？!?]$/.test(text) && HAS_JAPANESE.test(text) && text.length >= 3
    || !!analysis?.translation && !(tokens.length===1 && tokens[0].form)
    || tokens.length>=2 && tokens.some(part=>part.form)
    || words.length >= 5 && /[ăâđêôơưạ-ỹ]/iu.test(text) &&
      /^(?:tôi|mình|chúng tôi|chúng ta|bạn|anh ấy|cô ấy|hôm nay|hôm qua|ngày mai|sáng nay)\b/iu.test(text);
}

export function localTranslation(text,direction,analysis) {
  if (direction === 'vi-ja') return translateVietnamese(text);
  if (analysis?.translation) return {
    source:'verified',version:'reference-1',origin:'Câu đối chiếu N5 Master Hub',translatedText:analysis.translation,
    japaneseText:analysis.japanese,kanaReading:analysis.readings,romaji:analysis.romaji,
    ...(analysis.subjectMayBeOmitted ? {contextualNotes:['Khi câu tiếng Nhật lược chủ thể, cách gọi trong bản dịch tùy ngữ cảnh.']} : {}),
  };
  return translateRule(analysis);
}
