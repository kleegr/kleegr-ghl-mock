/** The questions and the homework under a lesson. A press on an answer says whether it's right, the way a learner sees it. */
import { useState } from 'react';
import type { Quiz as Q } from '@/data/office';
import { cx } from '@/utils';

export function Quiz({ quiz, homework }: { quiz?: Q[]; homework?: string }) {
  const [said, setSaid] = useState<Record<number, number>>({}); if (!quiz?.length && !homework) return null;
  return (
    <div data-tour="courses.quiz" className="space-y-4 border-t border-line pt-4">
      {!!quiz?.length && <><h4 className="text-sm font-semibold text-ink">Quiz, {quiz.length} question{quiz.length === 1 ? '' : 's'}</h4>{quiz.map((x, i) => <div key={i}><p className="text-sm font-medium text-ink">{i + 1}. {x.q}</p><div className="mt-2 flex flex-wrap gap-2">{x.options.map((o, k) => { const mine = said[i] === k, good = k === x.right; return <button key={k} type="button" onClick={() => setSaid({ ...said, [i]: k })} className={cx('min-h-[40px] rounded-md border px-3 text-sm', mine ? (good ? 'border-good bg-good-soft font-semibold text-good' : 'border-bad bg-bad-soft font-semibold text-bad') : 'border-line-strong text-ink-strong hover:border-brand')}>{o}{mine && (good ? ', right' : ', not quite')}</button>; })}</div></div>)}</>}
      {homework && <div><h4 className="text-sm font-semibold text-ink">Homework</h4><p className="mt-1 text-sm text-ink-strong">{homework}</p></div>}
    </div>
  );
}
