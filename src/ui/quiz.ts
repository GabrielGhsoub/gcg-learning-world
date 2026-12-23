/** Five-question quiz with feedback that explains each answer. */
import { el, announce } from './dom';
import { ICON, badgeSvg } from './icons';
import { progress, BADGES, type SceneId } from '../core/progress';
import { QUIZ_PASS } from '../core/ids';
import { shuffle } from '../core/util';
import { t } from '../core/i18n';

export interface Question {
  q: string;
  options: string[];
  /** Index of the right option in `options`. */
  answer: number;
  why: string;
}

/** The badge each quiz earns. */
const QUIZ_BADGE: Record<SceneId, string> = { solar: 'gravity-guru', atom: 'atomic-ace', cell: 'cell-scholar' };

export function mountQuiz(root: HTMLElement, scene: SceneId, questions: Question[], onChange?: () => void) {
  const badge = BADGES.find((b) => b.id === QUIZ_BADGE[scene])!;

  const intro = () => {
    const best = progress.quizBest(scene);
    root.innerHTML = '';
    const box = el(
      'div',
      {},
      `<h3>${t('Quick quiz', 'Quiz rapide')}</h3>
       <p class="muted">${t(
         `${questions.length} questions. Each answer comes with a short explanation. Score ${QUIZ_PASS} or more to earn <b>${badge.name}</b>.`,
         `${questions.length} questions. Chaque réponse est suivie d’une courte explication. Obtenez au moins ${QUIZ_PASS} pour gagner le badge <b>${badge.name}</b>.`,
       )}</p>
       <div class="card row" style="gap:14px">${badgeSvg(badge.id, 52)}<div><b class="ui" style="color:#fff">${badge.name}</b><br><span class="small muted">${
         progress.hasBadge(badge.id)
           ? t('Earned. You can still practise.', 'Gagné. Vous pouvez encore vous entraîner.')
           : best
             ? t(`Best so far: ${best} of ${questions.length}`, `Meilleur score : ${best} sur ${questions.length}`)
             : t('Not earned yet', 'Pas encore gagné')
       }</span></div></div>`,
    );
    const start = el('button', { class: 'btn btn-primary', type: 'button', 'data-act': 'quiz-start' }, t('Start the quiz', 'Commencer le quiz'));
    start.addEventListener('click', () => run());
    box.appendChild(start);
    root.appendChild(box);
  };

  const run = () => {
    const order = shuffle(questions.map((_, i) => i));
    let i = 0;
    let score = 0;
    const results: ('ok' | 'bad')[] = [];

    const show = () => {
      const q = questions[order[i]];
      const opts = shuffle(q.options.map((text, idx) => ({ text, idx })));
      root.innerHTML = '';
      const bar = el('div', { class: 'quiz-progress', 'aria-hidden': 'true' });
      for (let k = 0; k < questions.length; k++) {
        const s = el('i');
        if (results[k]) s.className = results[k];
        else if (k === i) s.className = 'cur';
        bar.appendChild(s);
      }
      const head = el('p', { class: 'small muted', style: 'margin-top:10px' }, t(`Question ${i + 1} of ${questions.length}`, `Question ${i + 1} sur ${questions.length}`));
      const qEl = el('p', { class: 'quiz-q', id: 'quiz-q', tabindex: '-1' }, q.q);
      const list = el('div', { class: 'quiz-opts', role: 'group', 'aria-labelledby': 'quiz-q' });
      const fb = el('div', { 'aria-live': 'polite' });
      root.append(bar, head, qEl, list, fb);
      const buttons: HTMLButtonElement[] = [];
      opts.forEach((o) => {
        const b = el('button', { class: 'quiz-opt', type: 'button' }, o.text);
        b.addEventListener('click', () => {
          const right = o.idx === q.answer;
          if (right) score++;
          results[i] = right ? 'ok' : 'bad';
          buttons.forEach((bb, bi) => {
            bb.disabled = true;
            if (opts[bi].idx === q.answer) {
              bb.classList.add('correct');
              bb.insertAdjacentHTML('beforeend', ` <span class="sr-only">${t('(correct answer)', '(bonne réponse)')}</span>`);
            }
          });
          if (!right) b.classList.add('wrong');
          bar.children[i].className = right ? 'ok' : 'bad';
          fb.innerHTML = `<div class="feedback ${right ? 'ok' : 'bad'}"><strong>${right ? t('Correct.', 'Exact.') : t('Not quite.', 'Pas tout à fait.')}</strong> ${q.why}</div>`;
          const next = el('button', { class: 'btn btn-primary', type: 'button', style: 'margin-top:10px', 'data-act': 'quiz-next' }, i + 1 < questions.length ? t('Next question', 'Question suivante') : t('See my score', 'Voir mon score'));
          next.addEventListener('click', () => {
            i++;
            if (i < questions.length) show();
            else finish();
          });
          fb.appendChild(next);
          next.focus();
        });
        list.appendChild(b);
        buttons.push(b);
      });
      qEl.focus({ preventScroll: true });
    };

    const finish = () => {
      const had = progress.hasBadge(badge.id);
      progress.quizResult(scene, score);
      onChange?.();
      const pass = score >= QUIZ_PASS;
      root.innerHTML = '';
      const box = el(
        'div',
        {},
        `<h3 data-quiz-score="${score}">${t(`You scored ${score} of ${questions.length}`, `Votre score : ${score} sur ${questions.length}`)}</h3>
         <p>${
           pass
             ? had
               ? t('Well done again.', 'Bravo, encore une fois.')
               : t(`Well done: you earned <b>${badge.name}</b>.`, `Bravo : vous avez gagné le badge <b>${badge.name}</b>.`)
             : t(
                 `You need ${QUIZ_PASS} to earn ${badge.name}. Read the explanations, explore a little more, and try again.`,
                 `Il faut ${QUIZ_PASS} pour gagner le badge ${badge.name}. Relisez les explications, explorez encore un peu, puis réessayez.`,
               )
         }</p>`,
      );
      const again = el('button', { class: 'btn', type: 'button' }, `${ICON.reset} ${t('Try again', 'Réessayer')}`);
      again.addEventListener('click', () => run());
      box.appendChild(again);
      root.appendChild(box);
      announce(t(`Quiz finished. You scored ${score} of ${questions.length}.`, `Quiz terminé. Votre score : ${score} sur ${questions.length}.`));
      again.focus();
    };
    show();
  };

  intro();
}
