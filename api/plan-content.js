export function legacyMakeTask(template, profile, minutes = template.minutes) {
  const simple = ['A1', 'A2'].includes(profile.level);
  const words = simple ? 5 : 10;
  const names = { '/books': 'раздел «Книги»', '/video': 'раздел «Видео»', '/catalog': 'каталог ресурсов' };
  const url = template.url || '/catalog';
  const place = names[url] || new URL(url, 'https://bemat.ru').hostname.replace(/^www\./, '');
  const exam = ['ege', 'oge', 'ielts', 'toefl'].includes(profile.goal);
  const goal = { ege: 'ЕГЭ', oge: 'ОГЭ', ielts: 'IELTS', toefl: 'TOEFL' }[profile.goal];
  let title = template.title;
  let steps;
  switch (template.category) {
    case 'reading':
      title = template.id.includes('meme') ? 'Прочитай мемы и разберись в шутках' : exam ? `Прочитай отрывок и потренируй чтение для ${goal}` : template.id.includes('book') || template.id.includes('chapter') ? 'Прочитай несколько страниц книги' : 'Прочитай короткую историю или новость';
      steps = [`Открой ${place}. Выбери ${exam ? 'текст для ' + goal : 'короткий текст для уровня ' + profile.level + ' на интересную тебе тему'}.`, `Читай ${Math.max(2, minutes - 2)} мин. Не переводи каждое слово: сначала попробуй понять общий смысл.`, exam ? 'Ответь на несколько вопросов к тексту. Сверь ответы и найди в тексте подтверждение каждому.' : `Выпиши ${simple ? 3 : 5} новых слов с переводом. Перескажи прочитанное в ${simple ? 'двух простых' : 'четырёх'} предложениях.`];
      break;
    case 'listening':
      title = exam ? `Послушай аудио и потренируй понимание для ${goal}` : template.id.includes('scene') ? 'Посмотри короткую сцену на английском' : 'Послушай короткий выпуск и выпиши новые фразы';
      steps = [`Открой ${place}. Выбери ${exam ? 'аудиозадание для ' + goal : 'короткое видео или аудио ' + (simple ? 'с субтитрами для начинающих' : 'на знакомую тему')}.`, `Послушай небольшой отрывок сначала без текста, затем ещё раз с ${exam ? 'вопросами' : 'субтитрами или расшифровкой'}. Уложись примерно в ${minutes} мин.`, exam ? 'Ответь на вопросы. Проверь ответы и переслушай места, где ошибся.' : 'Выпиши 3 полезные фразы. Произнеси их вслух и объясни своими словами, о чём был отрывок.'];
      break;
    case 'vocab':
      title = `Выучи ${words} ${exam ? 'слов для ' + goal : 'полезных слов и используй их в речи'}`;
      steps = [`Открой ${place}. Выбери ${words} незнакомых слов ${exam ? 'из экзаменационной лексики' : 'на одну тему: еда, поездки, работа или твои увлечения'}.`, 'Послушай произношение. Запиши слово, перевод и один пример его использования.', `Закрой перевод и вспомни значения. Составь ${simple ? 3 : 5} своих предложений с новыми словами; вечером проверь себя ещё раз.`];
      break;
    case 'grammar':
      title = exam ? `Разбери одно правило и реши задания для ${goal}` : 'Разбери одно правило и проверь себя';
      steps = [`Открой ${place}. Найди тему ${simple ? 'для уровня ' + profile.level + ': Present Simple, Past Simple или артикли' : 'для уровня ' + profile.level + ', в которой пока путаешься'}.`, `Прочитай объяснение и выполни ${simple ? 5 : 8} упражнений. Не угадывай: попробуй объяснить свой выбор.`, 'Проверь ответы. Запиши одно правило своими словами и составь 2 своих примера.'];
      break;
    case 'writing':
      title = minutes <= 7 ? `Набросай план письменного ответа для ${goal}` : `Потренируй письменный ответ для ${goal}`;
      steps = [`Открой ${place}. Выбери одну тему письменного задания ${goal}.`, minutes <= 7 ? 'Составь короткий план: что напишешь в начале, основной части и заключении. Напиши первые 3–5 предложений.' : 'Напиши черновик ответа. Сначала передай мысль, затем проверь порядок слов и связки между предложениями.', 'Перечитай текст. Проверь, ответил ли на вопрос, и исправь 2–3 места, в которых сомневаешься.'];
      break;
    case 'pronunciation':
      title = 'Послушай фразы и повтори за диктором';
      steps = [`Открой ${place}. Выбери короткий отрывок ${simple ? 'с простой повседневной речью' : 'на интересную тебе тему'} или найди знакомое английское слово.`, `Послушай ${simple ? 3 : 5} фраз. Останавливай запись после каждой и повторяй вслух, стараясь сохранить ритм и интонацию.`, 'Запиши свой голос на диктофон телефона. Послушай запись, сравни с оригиналом и повтори самые сложные фразы ещё раз.'];
      break;
    default:
      title = exam ? `Запиши короткий устный ответ для ${goal}` : template.id.includes('free4talk') ? 'Начни короткий разговор с собеседником' : template.id.includes('roleplay') ? 'Разыграй разговор в кафе или отеле' : 'Расскажи вслух о себе и своём дне';
      steps = [url === '/catalog' ? 'Открой диктофон на телефоне. Выбери тему: как прошёл день, что тебе нравится или какие у тебя планы.' : `Открой ${place}. ${template.id.includes('free4talk') ? 'Найди комнату своего уровня и поздоровайся.' : 'Выбери разговорную практику и предложи одну тему: знакомство, заказ еды или планы на выходные.'}`, `Говори ${simple ? '30–60 секунд простыми фразами' : '1–2 минуты без длинных остановок'}. ${exam ? 'Держись вопроса экзаменационного задания.' : 'Если не знаешь слово, попробуй объяснить иначе.'}`, 'Вспомни 2 фразы, которых тебе не хватило. Найди перевод и повтори свой ответ с этими фразами.'];
  }
  const titles = {
    'speak-ai-chat': 'Поговори с Бобом о своём дне',
    'speak-shadow': 'Повтори несколько фраз из урока TED-Ed',
    'speak-monologue': 'Расскажи, как прошёл твой день',
    'speak-voice-note': 'Запиши голосовое о планах на неделю',
    'speak-pron': 'Услышь знакомые слова в речи носителей',
    'speak-memes': 'Объясни английскую шутку своими словами',
    'fun-6min': 'Послушай выпуск BBC 6 Minute English',
    'fun-ted': 'Посмотри короткий урок TED-Ed',
    'fun-video-lesson': 'Посмотри видео и выполни упражнения',
    'fun-news': 'Прочитай и послушай короткую новость',
    'fun-story': 'Прочитай рассказ и ответь на вопросы',
    'fun-book-start': 'Выбери книгу и прочитай первые страницы',
    'ielts-writing-task1': 'Составь план описания графика для IELTS',
    'ielts-writing-task2': 'Сформулируй мнение по теме эссе IELTS',
    'ege-writing-letter': 'Напиши начало личного письма для ЕГЭ',
    'ege-writing-essay': 'Составь план письменного ответа для ЕГЭ',
    'ege-speaking-photo': 'Опиши фотографию по-английски',
    'ege-speaking-read': 'Прочитай экзаменационный текст вслух',
    'ege-lexis': 'Потренируй словообразование для ЕГЭ',
    'toefl-notes': 'Послушай аудио и запиши главное',
  };
  title = titles[template.id] || title;
  if (template.id === 'speak-memes') steps[0] = 'Открой bemem.ru. Выбери 2–3 мема на английском и попробуй понять, в чём шутка.';
  if (template.id === 'speak-voice-note') steps[0] = 'Открой диктофон на телефоне. Придумай, что хочешь сделать на этой неделе: куда пойти, с кем встретиться, чему научиться.';
  if (template.id === 'speak-pron') steps[0] = `Открой youglish.com. Введи знакомое английское слово и послушай ${simple ? 3 : 5} примеров из видео.`;
  if (template.id === 'fun-video-lesson') steps[2] = 'Ответь на вопросы по видео. Проверь, какие ответы оказались неверными, и пересмотри эти моменты.';
  if (template.id === 'ege-speaking-read') steps = ['Открой en-ege.sdamgia.ru. Найди текст для чтения вслух в разделе устной части.', 'Прочитай текст про себя, отметь паузы и незнакомые слова. Затем прочитай его вслух и запиши себя на диктофон.', 'Послушай запись. Проверь ударения в сложных словах и повтори текст, стараясь читать ровнее.'];
  if (template.id === 'ege-speaking-photo') steps = ['Открой помощника по ссылке и выбери пример задания с фотографией. Можно также взять любое фото из своего телефона.', `Опиши вслух, кого и что ты видишь, где всё происходит и что делают люди. Скажи ${simple ? '5–7 простых' : '8–10 связанных'} предложений.`, 'Запиши ответ на диктофон. Послушай, запиши 2 фразы, которых не хватило, и повтори описание.'];
  if (template.id === 'ielts-writing-task1') steps = ['Открой помощника IELTS по ссылке и выбери пример графика для письменного задания.', 'Определи, что показывают оси и какие изменения самые заметные. Запиши главную мысль и два сравнения.', 'Составь по этому плану несколько предложений на английском. Проверь, что описываешь данные, а не своё мнение.'];
  if (template.id === 'ielts-writing-task2') steps = ['Открой помощника IELTS по ссылке и выбери одну тему эссе.', 'Реши, какой позиции придерживаешься. Запиши два аргумента и один пример, который их поясняет.', 'Напиши вступление и первые несколько предложений основной части. Перечитай и проверь, отвечаешь ли на вопрос темы.'];
  return { title, hint: steps.join('\n'), minutes, category: template.category, url:template.category==='speaking'&&url==='/catalog'?'':url, completed: false, custom: false };
}
export function diverse(pool, seed = 0) {
  if (!pool.length) return [];
  const start = seed % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  const first = [];
  const rest = [];
  for (const t of rotated) (first.some(p => p.category === t.category) ? rest : first).push(t);
  return [...first, ...rest];
}
// Sources checked against the publishers' skill/level sections. An exam
// practice bank is never described as a CEFR-graded lesson, or vice versa.
export const CONTENT_VERSION='interests-bewords-v6';
export const INTEREST_IDS=['stories','memes','news','video','travel','work'];
export function normalizeInterests(value){return Array.isArray(value)?INTEREST_IDS.filter(id=>value.includes(id)):[];}
export function personalizedPool(pool,profile,seed=0){
 const interests=normalizeInterests(profile.interests),exam=['ege','oge','ielts','toefl'].includes(profile.goal);
 const allowed=pool.filter(t=>!t.id.includes('memes')||!exam&&profile.level!=='A1'&&interests.includes('memes'));
 const rotated=diverse(allowed,seed);if(exam||!interests.length)return rotated;
 const focal=interests[seed%interests.length];
 const tags=t=>t.id.includes('memes')?['memes']:t.id.includes('news')?['news']:/(book|chapter|story)/.test(t.id)?['stories']:/(scene|video|ted|shadow)/.test(t.id)?['video']:t.id.includes('monologue')?['stories','work']:t.id.includes('voice')?['news','travel']:/(roleplay|free4talk|ai-chat)/.test(t.id)?['travel','work']:[];
 const score=t=>{const topics=tags(t);return topics.includes(focal)?4:topics.some(tag=>interests.includes(tag))?2:['vocab','grammar'].includes(t.category)?1:0;};
 return diverse(rotated.sort((a,b)=>score(b)-score(a)),0);
}
const BC='https://learnenglish.britishcouncil.org/free-resources';
const IELTS='https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests';
const TOEFL='https://goglobal.ets.org/try-the-toefl-test-for-free';
export function makeTask(template,profile,minutes=template.minutes){
 const level=['A1','A2','B1','B2','C1'].includes(profile.level)?profile.level:'A1';
 const basic=['A1','A2'].includes(level),advanced=level==='C1';
 const words=level==='A1'?3:level==='A2'?5:level==='B1'?7:level==='B2'?10:12;
 const phrases=basic?3:5;const category=template.category;const id=template.id;
 let title='',url='',steps=[];
 const skill=category==='pronunciation'?'speaking':category;
 const exam=['ege','oge','ielts','toefl'].includes(profile.goal);
 const goal={ege:'ЕГЭ',oge:'ОГЭ',ielts:'IELTS',toefl:'TOEFL'}[profile.goal];
 const grammarLevel=basic?'a1-a2':advanced?'c1':'b1-b2';
 const speakingUrl=advanced?`${BC}/listening/c1`:`${BC}/speaking/${level.toLowerCase()}`;
 const listeningUrl=`${BC}/listening/${level.toLowerCase()}`;
 const readingUrl=`${BC}/reading/${level.toLowerCase()}`;
 const examPace=basic?`На уровне ${level} это знакомство с форматом, не полный экзаменационный ответ: разбирай короткий отрывок со словарём.`:`Работай ${minutes} мин. Это короткая тренировка, не полный вариант экзамена.`;
 const interests=normalizeInterests(profile.interests);
 const theme=interests.includes('travel')?'поездки, еда или знакомства':interests.includes('work')?'работа и повседневное общение':interests.includes('news')?'люди и события':interests.includes('video')?'фильмы и увлечения':'повседневные дела и увлечения';
 if(category==='grammar'||category==='vocab'){
  url='https://bewords.ru/';
  if(category==='grammar'){
   title=(id.includes('lexis')?'Потренируй формы слов':'Разбери одно правило')+` в BeWords · ${level}`;
   steps=[`Открой BeWords: здесь грамматику можно тренировать в упражнениях. Выбери понятную тебе тему ${basic?'из базовой грамматики':'своей сложности'}. ${exam?'Это языковая разминка для '+goal+', не экзаменационный вариант.':''}`.trim(),`Выполняй упражнение ${minutes} мин. ${basic?'Разбирай по одному примеру, не торопись.':'Попробуй объяснять свой выбор, а не угадывать ответ.'}`,`Посмотри, где ошибся, и повтори трудные примеры. Составь ${basic?2:4} своих предложения с этим правилом.`];
  }else{
   title=`Выучи ${words} слов в играх и упражнениях BeWords`;
   steps=[`Открой BeWords и начни упражнение или игру на слова. Если есть выбор темы, возьми близкую тебе: ${theme}.`,`За ${minutes} мин сосредоточься на ${words} новых словах. Обрати внимание на значение и примеры; повторяй слова в ходе упражнения.`,`В конце проверь себя без подсказки и составь ${basic?2:4} своих предложения. ${exam?'Для '+goal+' это лексическая разминка, а не экзаменационный тест.':'Хочется ещё? Продолжи тренироваться в BeWords.'}`];
  }
  return {title,hint:steps.join('\n'),minutes,category,url,completed:false,custom:false};
 }
 if(!exam&&id.includes('memes')&&level!=='A1'&&interests.includes('memes')){
  url='https://bemem.ru/';title=profile.goal==='speak'?'Объясни мем своими словами':'Разберись в английской шутке';
  steps=['Открой Bemem и выбери один мем '+(level==='A2'?'с одной короткой подписью. Сложную игру слов пока пропусти.':'на знакомую тебе тему.'),'Прочитай подпись и посмотри на картинку вместе. Попробуй понять, в чём шутка; если без контекста совсем непонятно, выбери другой мем.',profile.goal==='speak'?`Объясни шутку вслух в ${basic?'2–3 простых':'4–5 связанных'} предложениях.`:'Объясни своими словами, какая ситуация показана и почему это смешно. Здесь нет теста на оценку.'];
  return {title,hint:steps.join('\n'),minutes,category,url,completed:false,custom:false};
 }
 if(!exam&&interests.includes('stories')&&(/(book|chapter|story)/.test(id)||profile.goal==='speak'&&id.includes('monologue'))){
  url='https://2books.su/';title=profile.goal==='speak'?'Прочитай отрывок и перескажи вслух':basic?'Прочитай небольшой отрывок с переводом':'Почитай историю на английском';
  steps=['Открой 2books.su и выбери короткую книгу или историю с переводом. Это чтение по интересу, а не урок с точной меткой CEFR.',`Прочитай ${level==='A1'?'2–3 предложения':level==='A2'?'один короткий абзац':'небольшой отрывок за '+minutes+' мин'}. Подсматривай перевод только там, где теряешь смысл.`,basic?'Расскажи по-русски, что понял, затем скажи одну простую фразу по-английски. Если текст слишком трудный, возьми проще.':'Перескажи отрывок по-английски. Если почти каждое слово незнакомо, выбери более простой текст.'];
  return {title,hint:steps.join('\n'),minutes,category,url,completed:false,custom:false};
 }
 if(!exam&&interests.includes('news')&&(id.includes('news')||profile.goal==='speak'&&id.includes('voice'))){
  url='https://www.newsinlevels.com/';title=profile.goal==='speak'?'Перескажи короткую новость вслух':'Прочитай и послушай короткую новость';
  steps=['Открой News in Levels и выбери интересную новость. У сайта собственные уровни сложности, не точные метки A1–C1.',`Начни с ${basic?'самого простого':'понятного тебе'} варианта и прочитай ${basic?'несколько предложений':'небольшой текст'}. Послушай озвучку той же новости.`,basic?'Скажи, кто участвует в новости и что произошло. Достаточно понять основную мысль.':'Коротко перескажи событие и добавь своё мнение. Если вариант слишком сложный, открой более простой.'];
  return {title,hint:steps.join('\n'),minutes,category,url,completed:false,custom:false};
 }
 if(!exam&&interests.includes('video')&&/(scene|video|ted|shadow)/.test(id)){
  url=advanced?'https://ed.ted.com/lessons':speakingUrl;title=advanced?'Посмотри короткий видеоурок и обсуди его':'Посмотри видеодиалог и повтори фразы';
  steps=[advanced?'Открой TED-Ed и выбери короткий урок на интересную тему. У видео нет точной метки C1: оцени сложность по тому, насколько понятна речь.':`Открой готовый видеодиалог Speaking ${level} British Council. На странице есть видео, полезные фразы и упражнения.`,`Посмотри ${basic?'короткий отрывок':'видео или его часть за '+minutes+' мин'}. Повтори ${basic?3:5} услышанных фраз.`,advanced?'Перескажи главную мысль и запиши своё мнение с двумя аргументами. Если речь слишком трудная, выбери другое видео.':basic?'Скажи несколько своих предложений по образцу. Можно подглядывать в текст и смотреть отрывок повторно.':'Разыграй похожую ситуацию своими словами, затем выполни одно упражнение под видео.'];
  return {title,hint:steps.join('\n'),minutes,category,url,completed:false,custom:false};
 }
 if(['ege','oge'].includes(profile.goal)){
  url=`https://en-${profile.goal}.sdamgia.ru/prob_catalog`;
  const bank=`каталог «Решу ${goal}»`;
  if(category==='reading'||category==='vocab'){
   title=category==='vocab'?`Разбери ${words} слов из текста ${goal}`:basic?`Познакомься с чтением ${goal}`:`Потренируй чтение ${goal}`;
   steps=[`Перейди в ${bank}, открой раздел чтения и одно задание с текстом. ${examPace}`,basic?'Прочитай первые 2–4 предложения. Найди знакомые слова, затем переведи только то, что мешает понять смысл.':'Прочитай текст и ответь на один пункт задания. Найди фразу в тексте, которая подтверждает ответ.',category==='vocab'?`Выпиши ${words} слов из этого текста, найди перевод и составь ${basic?2:4} своих примера.`:'Открой ответ и разбор в том же задании. Если ошибся, вернись к нужному месту текста.'];
  }else if(category==='listening'){
   title=`Послушай аудиозадание ${goal}`;
   steps=[`Перейди в ${bank}, открой раздел аудирования и задание с аудиозаписью. ${examPace}`,'Прочитай вопросы и включи запись. '+(basic?'Послушай короткий отрывок дважды и выпиши хотя бы 3 понятных слова.':'Сначала прослушай без пауз и выбери ответы; затем переслушай сложное место.'),'Сверь ответы с решением на странице задания и ещё раз послушай место, в котором сомневался.'];
  }else if(category==='grammar'){
   title=id.includes('lexis')?`Потренируй словообразование ${goal}`:`Разбери грамматическое задание ${goal}`;
   steps=[`Перейди в ${bank}, выбери раздел лексики и грамматики${id.includes('lexis')?', затем словообразование':''}. ${examPace}`,`Выполни ${basic?1:3} ${basic?'задание':'задания'}. Перед ответом попробуй объяснить, какая форма слова нужна.`, 'Проверь ответы и разбери одну ошибку. Запиши правило и свой пример с правильной формой.'];
  }else if(category==='writing'){
   title=id.includes('essay')?`Составь план письменного ответа ${goal}`:`Набросай ответ на письменное задание ${goal}`;
   steps=[`Перейди в ${bank}, выбери письменную часть и одну тему. ${examPace}`,basic?'Разбери, что требуется в теме. Напиши 2–3 простые фразы по существу; этого достаточно для сегодняшней разминки.':'Запиши план ответа, затем начни черновик. За отведённое время не обязательно заканчивать всю работу.', 'Проверь, отвечают ли твои фразы на условие. Сравни с пояснениями к заданию; не оценивай короткий черновик как готовую экзаменационную работу.'];
  }else{
   const read=id.includes('read')||category==='pronunciation';
   title=read?`Прочитай экзаменационный текст ${goal} вслух`:`Потренируй устный ответ ${goal}`;
   steps=[`Перейди в ${bank}, найди раздел устной части и ${read?'текст для чтения вслух':'один пример устного задания'}. ${examPace}`,read?`Прочитай ${basic?'первые 2–3 предложения':'небольшой отрывок'} про себя, затем вслух. Запиши себя на диктофон телефона.`:`Подготовь ${basic?'3–5 простых':'6–10 связанных'} предложений по условию. Запиши ответ на диктофон.`, 'Послушай запись. Проверь непонятные слова в словаре и повтори ответ, исправив одно трудное место.'];
  }
 }else if(profile.goal==='ielts'&&!['grammar','pronunciation'].includes(category)){
  url=IELTS;
  const section=category==='vocab'?'Reading':({reading:'Reading',listening:'Listening',writing:'Writing',speaking:'Speaking'}[category]||'Speaking');
  title=category==='vocab'?`Выпиши ${words} слов из текста IELTS`:category==='writing'?(id.includes('task1')?'Разбери письменное задание IELTS Task 1':'Набросай аргументы для IELTS Task 2'):`Потренируй ${section} для IELTS`;
  steps=[`Открой бесплатные пробные материалы British Council IELTS. Выбери свой вариант Academic или General Training, затем ${section}. ${examPace}`,
   category==='listening'?'Открой доступный аудиотест, прочитай вопросы и прослушай один отрывок. Затем проверь ответы по ключу.':category==='reading'||category==='vocab'?`Разбери ${basic?'первые несколько предложений':'часть текста и один вопрос'}. ${category==='vocab'?`Выпиши ${words} незнакомых слов именно из этого текста.`:'Найди в тексте подтверждение своему ответу.'}`:category==='writing'?`Открой условие ${id.includes('task1')?'Task 1':'Task 2'}. ${basic?'Запиши по-английски несколько простых мыслей по теме.':'Набросай план и первые предложения ответа.'}`:`Открой пример Speaking и запиши ${basic?'30–60 секунд':'1–2 минуты'} своего ответа на один вопрос.`,
   category==='writing'?'Сверь свой план с условием и доступными примерами. Task 1 зависит от выбранного варианта IELTS: не ищи график в General Training.':category==='speaking'?'Переслушай запись, отметь две фразы, которых не хватало, и попробуй ответить ещё раз.':'Вернись к ключам или пояснениям на странице материала и разбери одну ошибку.'];
 }else if(profile.goal==='toefl'&&!['grammar','vocab'].includes(category)){
  if(category==='reading'){
   url=TOEFL;title='Познакомься с официальной пробной практикой TOEFL';
   steps=[`Открой бесплатную пробную практику TOEFL от ETS. Для доступа может понадобиться отдельный аккаунт ETS. ${examPace}`,'Начни доступный пробный набор и продолжай в порядке, предложенном сервисом. Не ищи на странице отдельный раздел, которого она не обещает.',`Работай ${minutes} мин. ${basic?'Сегодня достаточно понять инструкции и разобрать несколько слов.':'После ответа посмотри доступную обратную связь и отметь одну трудность для следующего занятия.'}`];
  }else if(category==='listening'){
   url=listeningUrl;title=(id.includes('notes')?'Послушай и запиши главное':'Потренируй понимание записи')+` · ${level}, подготовка к TOEFL`;
   steps=[`Открой готовый аудиоурок Listening ${level} British Council. Это языковая подготовка к TOEFL, а не пробный экзамен.`,id.includes('notes')?`Послушай один отрывок и выпиши ${basic?3:6} ключевых слов. По ним кратко перескажи основную мысль.`:'Послушай запись без текста, затем проверь себя по расшифровке и одному упражнению под записью.', 'Вернись к трудному месту, послушай ещё раз и исправь свои заметки или ответ.'];
  }else if(category==='writing'){
   url=readingUrl;title=`Напиши короткое резюме текста · ${level}, подготовка к TOEFL`;
   steps=[`Открой готовый текст Reading ${level} British Council. Упражнение на письмо ниже — наша языковая разминка, не задание из формата TOEFL.`, `Прочитай небольшой отрывок и передай его смысл в ${basic?'2–3 простых предложениях':'коротком абзаце своими словами'}. Не копируй текст целиком.`, 'Перечитай написанное: сохранил ли ты главную мысль, верно ли связал предложения? Исправь одно слабое место.'];
  }else{
   url=speakingUrl;title=`Потренируй устную речь · ${level}, подготовка к TOEFL`;
   steps=[advanced?'Открой готовую запись Listening C1 British Council. Это языковая подготовка к TOEFL, не экзаменационный вариант.':`Открой готовый видеодиалог Speaking ${level} British Council. Это языковая подготовка к TOEFL, не экзаменационный вариант.`,`Послушай ${basic?'несколько простых фраз':'небольшой отрывок'}. Повтори их, затем запиши свой пересказ на диктофон.`, basic?'Скажи 3–5 простых предложений по образцу и повтори самую трудную фразу.':'Добавь свою позицию и два аргумента. Послушай запись и улучши точность формулировок.'];
  }
 }else if(category==='grammar'){
  url=`${BC}/grammar/${grammarLevel}`;title=`Разбери одно правило ${grammarLevel.toUpperCase()}${exam?' для подготовки к '+goal:''}`;
  steps=[`Открой раздел Grammar ${grammarLevel.toUpperCase()} British Council. Выбери одно правило. Это общая языковая подготовка${exam?', а не вариант '+goal:''}.`,'Сначала попробуй вводное упражнение, затем прочитай объяснение к уроку.',`Выполни одно упражнение после объяснения. Запиши ${basic?2:4} своих примера и исправь ошибочные ответы.`];
 }else if(category==='vocab'){
  url=advanced?readingUrl:`${BC}/vocabulary/${basic?'a1-a2':'b1-b2'}`;title=`Разбери ${words} ${advanced?'слов в контексте C1':'слов уровня '+level}`;
  steps=[advanced?'Открой раздел Reading C1 British Council и выбери один текст.':`Открой готовый тематический урок Vocabulary ${basic?'A1–A2':'B1–B2'} British Council. Самостоятельно вводить слова в поиске не нужно.`,`Найди ${words} новых слов, послушай произношение, если оно есть в выбранном уроке, и запиши значения.`, `Проверь себя: закрой перевод и составь ${basic?2:4} своих предложения. ${exam?'Это лексическая разминка для '+goal+', не экзаменационный тест.':'Вернись к этим словам вечером.'}`];
 }else if(category==='reading'){
  url=readingUrl;title=(id.includes('news')?'Разбери смысл текста':id.includes('book')||id.includes('chapter')?'Почитай небольшой текст':'Прочитай текст и проверь понимание')+` · ${level}`;
  steps=[`Открой Reading ${level} British Council и выбери готовый урок с текстом и заданиями. Уровень указан на странице.`,basic?'Выполни подготовку и прочитай короткий текст. Не переводи каждое слово — сначала пойми общую мысль.':'Прочитай текст, затем выполни одно задание на понимание. Вернись к абзацу, который подтверждает ответ.',`Проверь ответы на странице урока. Выпиши ${basic?3:5} полезных слов или фраз и коротко перескажи текст.`];
 }else if(category==='listening'){
  url=listeningUrl;title=(id.includes('scene')?'Послушай короткий диалог':id.includes('video')?'Разбери готовый аудиоурок':id.includes('ted')?'Пойми главную мысль записи':'Послушай запись и проверь себя')+` · ${level}`;
  steps=[`Открой Listening ${level} British Council. Выбери готовый аудиоурок — на странице уже есть запись, текст и упражнения.`, `Послушай ${basic?'небольшой отрывок дважды':'запись сначала без текста, затем с расшифровкой'}. Работай около ${minutes} мин.`, 'Выполни одно упражнение под записью и проверь ответ. Выпиши 3 фразы, которые пригодятся тебе в жизни.'];
 }else{
  const pronounce=category==='pronunciation';url=speakingUrl;
  title=(pronounce?'Послушай и повтори готовые фразы':id.includes('voice')?'Запиши короткий ответ по образцу':id.includes('monologue')?'Перескажи диалог своими словами':id.includes('roleplay')?'Разыграй диалог из урока':'Потренируй готовый разговор')+` · ${level}`;
  steps=[advanced?'Открой готовый аудиоурок Listening C1 British Council. Выбери интересную запись с расшифровкой.':`Открой Speaking ${level} British Council и выбери видеодиалог. В этих уроках есть готовые полезные фразы и их повторение — вводить поисковый запрос не нужно.`, `Послушай ${phrases} ${advanced?'фраз из отрывка':'полезных фраз из видео'}. ${pronounce?'Останавливай после каждой и повторяй вслух.':'Повтори их, затем запиши свой короткий ответ по теме.'}`, advanced?'Перескажи смысл, добавь свою позицию и два аргумента. Переслушай запись и улучши точность формулировок.':basic?'Скажи 3–5 простых предложений по образцу. Можно подглядывать в текст: сегодня важнее уверенно произнести фразы.':'Перескажи диалог без подсказки, измени ситуацию и добавь своё объяснение. Затем проверь, каких слов не хватило.'];
 }
 if(url.startsWith(BC)&&!exam){
  const topic=interests.includes('work')?'work':interests.includes('travel')?'travel':null;
  const examples={work:{A1:'Meeting a new team member',A2:'Changing a meeting time',C1:'A job interview'},travel:{A1:'Booking a table',A2:'Transport announcements',C1:'Catching up after a trip'}};
  const speakingExamples={work:{A1:'Meeting new people',A2:'Talking about your job',B1:'Asking a favour',B2:'Dealing with a problem'},travel:{A1:'Talking about where you’re from',A2:'Showing interest',B1:'Keeping a conversation going',B2:'Giving advice'}};
  const example=topic?(url.includes('/listening/')?examples[topic]?.[level]:url.includes('/speaking/')?speakingExamples[topic]?.[level]:null):null;
  if(example)steps[0]+=` Можно начать с урока «${example}».`;
 }
 return {title,hint:steps.join('\n'),minutes,category,url,completed:false,custom:false};
}
