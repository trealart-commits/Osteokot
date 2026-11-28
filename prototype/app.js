'use strict';

const lessons = [
  {
    title: 'Основы метода',
    description: 'Знакомство с остеопатическим подходом, его показаниями и противопоказаниями. Отличия от массажа, базовые объёмные техники и разбор тем свежей травмы и зубной боли.',
    recordings: ['Занятие 1 · Часть 1', 'Занятие 1 · Часть 2'],
  },
  {
    title: 'Грудная диафрагма',
    description: 'Диафрагмы тела, строение и работа грудной диафрагмы. Демонстрация практических техник.',
    recordings: ['Занятие 2'],
  },
  {
    title: 'Живот и ЖКТ',
    description: 'Анатомия брюшной полости и желудочно-кишечного тракта. Разбор практических техник из программы курса.',
    recordings: ['Занятие 3'],
  },
  {
    title: 'Челюсть и голова',
    description: 'Жевательные мышцы, височно-нижнечелюстной сустав, оболочки мозга и венозный отток от головы. Практическая часть посвящена челюсти и теме головной боли.',
    recordings: ['Занятие 4'],
  },
];

const storageKey = 'osteokot-course-demo-v1';
const landing = document.querySelector('#landing');
const studio = document.querySelector('#studio');
const studioTitle = document.querySelector('#studio-title');
const studioLabel = document.querySelector('#studio-label');
const studioBack = document.querySelector('#studio-back');
const studioContent = document.querySelector('#studio-content');
const programList = document.querySelector('#program-list');
const checkout = document.querySelector('#checkout');
const announcement = document.querySelector('#announcement');
let checkoutTrigger;

function loadProgress() {
  try {
    const record = JSON.parse(localStorage.getItem(storageKey));
    if (record?.hasAccess === true) {
      const completed = Array.isArray(record.completed)
        ? record.completed.filter(number => Number.isInteger(number) && number > 0 && number <= lessons.length)
        : [];
      return { hasAccess: true, completed: new Set(completed) };
    }
  } catch {
    // The demo works in memory even when browser storage is unavailable.
  }
  return { hasAccess: false, completed: new Set() };
}

const progress = loadProgress();

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      hasAccess: progress.hasAccess,
      completed: [...progress.completed],
    }));
  } catch {
    // Keep the current view working if storage is unavailable.
  }
}

programList.innerHTML = lessons.map((lesson, index) => `
  <details ${index === 0 ? 'open' : ''}>
    <summary><span class="lesson-number">${index + 1}</span><span>${lesson.title}</span></summary>
    <p>${lesson.description}</p>
  </details>
`).join('');

function dashboardMarkup() {
  const completed = progress.completed.size;
  const status = progress.hasAccess
    ? `<h2>Доступ открыт</h2><p>Завершено ${completed} из ${lessons.length} занятий</p>
      <progress aria-label="Прогресс по курсу" max="${lessons.length}" value="${completed}"></progress>
      <a class="button button-primary" href="#lesson-${lessons.findIndex((_, index) => !progress.completed.has(index + 1)) + 1 || 1}">${completed ? 'К занятиям' : 'Открыть первый урок'}</a>`
    : '<h2>Доступ к записям</h2><p>Занятия откроются после оформления доступа.</p><button type="button" class="button button-primary" data-checkout>Получить доступ</button>';

  const list = lessons.map((lesson, index) => {
    const number = index + 1;
    const label = progress.hasAccess ? (progress.completed.has(number) ? 'Пройдено' : 'Открыть') : 'Закрыт';
    const row = `<span class="lesson-number">${number}</span><strong>${lesson.title}</strong><small>${label}</small>`;
    return progress.hasAccess
      ? `<a class="studio-row" href="#lesson-${number}">${row}</a>`
      : `<div class="studio-row">${row}</div>`;
  }).join('');

  return `<p class="lesson-description">Остеопатическая первая помощь · Алексей Рытенков</p>
    <div class="studio-grid">
      <section class="panel">${status}</section>
      <section class="panel"><h2>Занятия курса</h2>${list}</section>
    </div>`;
}

function lessonMarkup(number) {
  const lesson = lessons[number - 1];
  const recordingList = lesson.recordings.map(title => `<li>${title}</li>`).join('');
  const watched = progress.completed.has(number);
  const next = number < lessons.length
    ? `<a class="button button-outline" href="#lesson-${number + 1}">Следующее занятие</a>`
    : '<a class="button button-outline" href="#cabinet">Мой курс</a>';

  return `<p class="lesson-description">${lesson.description}</p>
    <section class="recording-panel">
      <h2>${lesson.recordings.length === 1 ? 'Видеозапись' : 'Видеозаписи'}</h2>
      <ul>${recordingList}</ul>
      <p class="notice">Видео появятся после подключения закрытого видеохранилища.</p>
    </section>
    <div class="studio-actions">
      <button type="button" class="button button-primary" data-complete="${number}" aria-pressed="${watched}">${watched ? 'Занятие отмечено' : 'Отметить как пройденное'}</button>
      ${next}
    </div>`;
}

function showRoute({ focus = true } = {}) {
  const hash = location.hash.slice(1);
  const requestedLesson = /^lesson-([1-4])$/.exec(hash);
  const inStudio = hash === 'cabinet' || Boolean(requestedLesson);
  landing.hidden = inStudio;
  studio.hidden = !inStudio;

  if (!inStudio) {
    const target = document.getElementById(hash);
    if (hash === 'home' || (focus && !target)) window.scrollTo(0, 0);
    else if (target && !target.closest('[hidden]')) target.scrollIntoView();
    return;
  }

  const lessonNumber = requestedLesson && progress.hasAccess ? Number(requestedLesson[1]) : null;
  studioBack.href = lessonNumber ? '#cabinet' : '#home';
  studioBack.textContent = lessonNumber ? 'К списку занятий' : 'На страницу курса';
  studioLabel.textContent = lessonNumber ? `Занятие ${lessonNumber} из ${lessons.length}` : 'Личный кабинет';
  studioTitle.textContent = lessonNumber ? lessons[lessonNumber - 1].title : 'Мой курс';
  studioContent.innerHTML = lessonNumber ? lessonMarkup(lessonNumber) : dashboardMarkup();
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (focus) studioTitle.focus({ preventScroll: true });
}

function openCheckout(trigger) {
  if (progress.hasAccess) {
    if (location.hash !== '#cabinet') location.hash = '#cabinet';
    return;
  }
  checkoutTrigger = trigger;
  checkout.showModal();
}

document.addEventListener('click', event => {
  const purchase = event.target.closest('[data-checkout]');
  if (purchase) openCheckout(purchase);

  const completionButton = event.target.closest('[data-complete]');
  if (completionButton && progress.hasAccess) {
    const number = Number(completionButton.dataset.complete);
    const watched = !progress.completed.has(number);
    if (watched) progress.completed.add(number);
    else progress.completed.delete(number);
    saveProgress();
    completionButton.setAttribute('aria-pressed', String(watched));
    completionButton.textContent = watched ? 'Занятие отмечено' : 'Отметить как пройденное';
    announcement.textContent = watched ? 'Занятие отмечено как пройденное.' : 'Отметка о прохождении снята.';
  }
});

document.querySelector('#checkout-close').addEventListener('click', () => checkout.close());
checkout.addEventListener('click', event => {
  if (event.target === checkout) checkout.close();
});
checkout.addEventListener('close', () => {
  if (checkoutTrigger?.isConnected) checkoutTrigger.focus();
  checkoutTrigger = undefined;
});

document.querySelector('#checkout-confirm').addEventListener('click', () => {
  progress.hasAccess = true;
  saveProgress();
  checkoutTrigger = undefined;
  checkout.close();
  if (location.hash !== '#cabinet') location.hash = '#cabinet';
  else showRoute();
  announcement.textContent = 'Тестовая оплата подтверждена. Доступ к курсу открыт.';
});

window.addEventListener('hashchange', () => showRoute());
showRoute({ focus: false });
