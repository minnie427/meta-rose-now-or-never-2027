'use strict';

const languageSwitch = document.querySelector('.language');
const languageButtons = [...languageSwitch.querySelectorAll('[data-language]')];
const translated = document.querySelectorAll('main [lang]:not(button), header [lang], footer [lang]');
const form = document.querySelector('#visitor-note');
const textField = document.querySelector('#note');
const statusLine = document.querySelector('#feedback-status');
const feedbackKey = 'metaRoseFeedback';
const messages = {
  en: { saved: 'Saved on this device.', removed: 'The note has been removed from this device.', failed: 'This browser could not save the change.' },
  ko: { saved: '이 기기에 저장했어요.', removed: '이 기기에서 메모를 지웠어요.', failed: '이 브라우저에서 변경사항을 저장할 수 없어요.' }
};
let statusKey = '';

function selectLanguage(language) {
  document.documentElement.lang = language;
  document.documentElement.dataset.activeLanguage = language;
  translated.forEach(element => { element.hidden = element.lang !== language; });
  languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
  statusLine.textContent = statusKey ? messages[language][statusKey] : '';
  document.title = language === 'ko' ? '관람 안내 · The Meta Rose Project 27: After 1 Billion Years · 미니 박' : 'Visitor guide · The Meta Rose Project 27: After 1 Billion Years · Minnie Park';
}

languageButtons.forEach(button => button.addEventListener('click', () => selectLanguage(button.dataset.language)));
const initialLanguage = new URLSearchParams(location.search).get('lang') === 'ko' ? 'ko' : 'en';
selectLanguage(initialLanguage);
languageSwitch.hidden = false;
form.hidden = false;

try {
  textField.value = localStorage.getItem(feedbackKey) || '';
} catch { /* The guide is still available if the browser disables storage. */ }
textField.addEventListener('input', () => {
  statusKey = '';
  statusLine.textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    if (textField.value.trim()) {
      localStorage.setItem(feedbackKey, textField.value);
      statusKey = 'saved';
    } else {
      localStorage.removeItem(feedbackKey);
      statusKey = 'removed';
    }
  } catch {
    statusKey = 'failed';
  }
  statusLine.textContent = messages[document.documentElement.lang][statusKey];
});
