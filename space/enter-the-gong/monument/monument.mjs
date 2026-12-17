import { launchJourney } from './journey.mjs';
import { performance } from './public-program.mjs';

const translations = {
  ko: ['귀일','RETURN TO ONE','3D 공간','작품','공연','관람','언어','장면 선택','혼돈','공백','연결','귀일','입장 공간음','이 브라우저에서 공간음을 켤 수 없습니다.'],
  en: ['Return to One','歸一','3D space','Work','Performance','Visit','Language','Scenes','Chaos','Void','Connection','Return to One','Sound on entry','Spatial sound is unavailable in this browser.'],
  'zh-Hans': ['归一','RETURN TO ONE','3D 空间','作品','演出','观演','语言','场景选择','混沌','空白','连接','归一','入场声音','此浏览器无法播放空间声音。'],
  ja: ['帰一','RETURN TO ONE','3D 空間','作品','公演','観覧','言語','場面選択','混沌','空白','連結','帰一','入場時の空間音','このブラウザーでは空間音を再生できません。'],
  ru: ['Возвращение к единому','歸一 / RETURN TO ONE','3D-пространство','Постановка','Спектакль','Посещение','Язык','Выбор сцены','Хаос','Пустота','Связь','Возвращение к единому','Звук при входе','Пространственный звук недоступен в этом браузере.'],
};

const select = document.getElementById('lang');
const subtitle = document.querySelector('.work-name');
const primary = document.querySelector('.info');
const chapters = document.querySelector('.chapters');
const words = document.querySelectorAll('[data-copy]');
const foyer = new URL('./',import.meta.url);
const landscape = document.querySelector('.foyer');
const entry = landscape.querySelector('.entry');
const isEffectsPreview=window.parent!==window && new URLSearchParams(location.search).has('effects-preview');
if(isEffectsPreview) document.body.dataset.effectsPreview='';
const program = document.querySelector('.performance');
const toggle = document.querySelector('.motion-toggle');
const motionLabels = {
  ko:['움직임 멈추기','움직임 재생'],en:['Pause motion','Play motion'],'zh-Hans':['暂停动态效果','播放动态效果'],
  ja:['動きを停止','動きを再生'],ru:['Приостановить движение','Возобновить движение'],
};
const moreLabels = {ko:'공연·예매 상세',en:'Performance and tickets','zh-Hans':'演出与购票',ja:'公演・チケット詳細',ru:'Показы и билеты'};

function labelMotion() {
  const paused=landscape.hasAttribute('data-motion-paused');
  toggle.textContent=motionLabels[select.value][Number(paused)];
}

function setChapter(chapter, {replay=false}={}) {
  const item = [...chapters.querySelectorAll('a')].find(link=>link.dataset.chapter===chapter);
  chapter = item?.dataset.chapter ?? 'chaos';
  const changed = landscape.dataset.chapter !== chapter;
  landscape.dataset.chapter = chapter;
  entry.dataset.stop = chapter;
  entry.href = `${foyer.pathname}space/?lang=${select.value}#${chapter}`;
  for (const link of chapters.querySelectorAll('a')) {
    if (link.dataset.chapter === chapter) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
  if (changed || replay) landscape.dispatchEvent(new CustomEvent('gong:chapter',{detail:chapter}));
}

function setLanguage(language) {
  const [title, alt, enter, work, performance, visit, locale, scene, chaos, voidTitle, connection, returnTitle, sound] = translations[language];
  const labels = { title, enter, work, performance, visit, chaos, void:voidTitle, connection, return:returnTitle, sound, more:moreLabels[language] };
  document.documentElement.lang = select.value = language;
  document.title = `${title} · ENTER THE GONG`;
  select.setAttribute('aria-label', locale);
  subtitle.textContent = alt;
  primary.setAttribute('aria-label', `${work} · ${performance} · ${visit}`);
  program.setAttribute('aria-label',performance);
  chapters.setAttribute('aria-label', scene);
  for (const item of words) {
    (item.querySelector('span') ?? item).textContent = labels[item.dataset.copy];
    if (item.dataset.stop) item.href = `${foyer.pathname}space/?lang=${language}#${item.dataset.stop}`;
    if (item.dataset.chapter) {
      const params=new URLSearchParams({lang:language,chapter:item.dataset.chapter});
      if(isEffectsPreview) params.set('effects-preview','1');
      item.href=`${foyer.pathname}?${params}`;
    }
    if (item.dataset.page) item.href = `/enter-the-gong-public/site/enter-the-gong/${item.dataset.page}/?theme=theatre&lang=${language}&space=0`;
  }
  document.querySelector('.wordmark').href = `${foyer.pathname}?lang=${language}`;
  const facts = document.querySelector('.performance-facts');
  facts.replaceChildren(...performanceData(language));
  labelMotion();
}

function performanceData(language) {
  return performance.map(item => {
    const fact = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = item.title[language];
    description.textContent = item.text[language];
    if (item.href && item.status === 'published') {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = description.textContent;
      description.replaceChildren(link);
    }
    fact.append(term,description);
    return fact;
  });
}

select.addEventListener('change', () => {
  setLanguage(select.value);
  const url = new URL(location.href);
  url.searchParams.set('lang', select.value);
  history.replaceState(null, '', url);
});
function readLanguage() {
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  setLanguage(Object.hasOwn(translations,requested) ? requested : 'ko');
  if (url.pathname === foyer.pathname) setChapter(url.searchParams.get('chapter'));
}

chapters.addEventListener('click',event=>{
  const link=event.target.closest('a[data-chapter]');
  if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(landscape.dataset.chapter!==link.dataset.chapter) history.pushState(null,'',link.href);
  setChapter(link.dataset.chapter,{replay:link.dataset.chapter==='return'});
});
landscape.addEventListener('gong:motion',labelMotion);
window.addEventListener('popstate',readLanguage);
document.getElementById('language')?.addEventListener('change',event => setLanguage(event.currentTarget.value));
launchJourney({language:() => select.value,soundMessage:() => translations[select.value].at(-1)});
readLanguage();
