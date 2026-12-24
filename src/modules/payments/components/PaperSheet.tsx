/** A paper to sign, the way it reads: the text of it and the place for the name. */
import type { ReactNode } from 'react';
import type { Account, Paper } from '@/types';
import { cx } from '@/utils';
import { day, dayTime } from '../lib/words';
import { Mark } from './Sheet';
import { Signature } from './SignPad';

export type PaperText = Pick<Paper, 'title' | 'body'> & Partial<Pick<Paper, 'signedAt' | 'signedName' | 'signature' | 'createdAt'>>;

export function PaperSheet({ account, paper, customer, sign, small }: { account: Account; paper: PaperText; customer: string; /** What stands at the place to sign as long as nobody did. */ sign?: ReactNode; small?: boolean }) {
  return (
    <article className={cx('bg-surface text-sm text-ink', !small && 'overflow-hidden rounded-lg border border-line shadow-card')} data-tour="payments.paperSheet">
      {!small && <div className="h-2" style={{ background: account.color }} />}
      <div className={small ? '' : 'p-6 md:p-10'}>
        <header className="flex items-center gap-3.5"><Mark account={account} size={small ? 40 : 48} /><div><p className="text-base font-semibold">{account.name}</p><p className="text-ink-muted">{account.phone}</p></div></header>
        <h2 className={cx('font-semibold leading-tight', small ? 'mt-5 text-lg' : 'mt-8 text-2xl')}>{paper.title || 'Untitled'}</h2>
        <p className="mt-1.5 text-ink-gray">For {customer}{paper.createdAt && `, ${day(paper.createdAt)}`}</p>
        <div className={cx('whitespace-pre-line leading-6 text-ink-strong', small ? 'mt-5' : 'mt-7 min-h-[140px]')}>{paper.body || <span className="text-ink-subtle">The text goes here.</span>}</div>
        <div className={small ? 'mt-6' : 'mt-10 max-w-sm'}>
          {paper.signedAt ? (
            <>
              <Signature path={paper.signature} name={paper.signedName ?? customer} className="block w-full max-w-[300px]" />
              <div className="border-t border-line-strong pt-2"><p className="font-medium">{paper.signedName ?? customer}</p><p className="text-ink-gray">Signed {dayTime(paper.signedAt)}</p></div>
            </>
          ) : sign ?? (
            <><div className="grid h-[84px] place-items-center rounded-lg border-2 border-dashed border-line-strong bg-surface-sunken text-ink-gray">Signature of {customer}</div><p className="mt-2 text-ink-gray">Name and date come by themselves when it's signed.</p></>
          )}
        </div>
      </div>
    </article>
  );
}
