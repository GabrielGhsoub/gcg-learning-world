/** Five-question quiz with feedback that explains each answer. */
import { el, announce } from './dom';
import { ICON, badgeSvg } from './icons';
import { progress, BADGES, type SceneId } from '../core/progress';
import { QUIZ_PASS } from '../core/ids';
import { shuffle } from '../core/util';

export interface Question {
  q: string;
  options: string[];
  /** Index of the right option in `options`. */
  answer: number;
  why: string;
}

export function mountQuiz(root: HTMLElement, scene: SceneId, questions: Question[], onChange?: () => void) {
  const badge = BADGES.find((b) => b.scene === scene && b.id.match(/guru|ace|scholar/))!;

  const intro = () => {
    const best = progress.quizBest(scene);
    root.innerHTML = '';
    const box = el(
      'div',
      {},
      `<h3>Quick quiz</h3>
       <p class="muted">${questions.length} questions. Each answer comes with a short explanation. Score ${QUIZ_PASS} or more to earn <b>${badge.name}</b>.</p>
       <div class="card row" style="gap:14px">${badgeSvg(badge.id, 52)}<div><b class="ui" style="color:#fff">${badge.name}</b><br><span class="small muted">${
         progress.hasBadge(badge.id) ? 'Earned. You can still practise.' : best ? `Best so far: ${best} of ${questions.length}` : 'Not earned yet'
       }</span></div></div>`,
    );
    const start = el('button', { class: 'btn btn-primary', type: 'button' }, 'Start the quiz');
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
      const head = el('p', { class: 'small muted', style: 'margin-top:10px' }, `Question ${i + 1} of ${questions.length}`);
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
              bb.insertAdjacentHTML('beforeend', ' <span class="sr-only">(correct answer)</span>');
            }
          });
          if (!right) b.classList.add('wrong');
          bar.children[i].className = right ? 'ok' : 'bad';
          fb.innerHTML = `<div class="feedback ${right ? 'ok' : 'bad'}"><strong>${right ? 'Correct.' : 'Not quite.'}</strong> ${q.why}</div>`;
          const next = el('button', { class: 'btn btn-primary', type: 'button', style: 'margin-top:10px' }, i + 1 < questions.length ? 'Next question' : 'See my score');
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
        `<h3>You scored ${score} of ${questions.length}</h3>
         <p>${pass ? (had ? 'Well done again.' : `Well done: you earned <b>${badge.name}</b>.`) : `You need ${QUIZ_PASS} to earn ${badge.name}. Read the explanations, explore a little more, and try again.`}</p>`,
      );
      const again = el('button', { class: 'btn', type: 'button' }, `${ICON.reset} Try again`);
      again.addEventListener('click', () => run());
      box.appendChild(again);
      root.appendChild(box);
      announce(`Quiz finished. You scored ${score} of ${questions.length}.`);
      again.focus();
    };
    show();
  };

  intro();
}
