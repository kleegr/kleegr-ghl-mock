/** A paper to sign, the way it reads: the text of it and the place for the name. Written in the editor: page by page, the way it was laid out. */
import type { ReactNode } from 'react';
import { useStore } from '@/store/useStore';
import type { Account, Paper, PaperPiece } from '@/types';
import { cx } from '@/utils';
import { pagesOf, valuesOf, type Values } from '../lib/pieces';
import { day, dayTime } from '../lib/words';
import { Piece, type Given } from './Pieces';
import { Mark } from './Sheet';
import { Signature } from './SignPad';

export type PaperText = Pick<Paper, 'title' | 'body'> & Partial<Paper>;
const Signed = ({ name, at, path }: { name: string; at: string; path?: string }) => <><Signature path={path} name={name} className="block w-full max-w-[300px]" /><div className="border-t border-line-strong pt-2 text-sm"><p className="font-medium text-ink">{name}</p><p className="text-ink-gray">Signed {dayTime(at)}</p></div></>;

/** The pages as they were laid out. */
export function PaperPages({ account, pieces, values, look, small, given, signed }: { account: Account; pieces: PaperPiece[]; values: Values; look?: Paper['look']; small?: boolean; given?: Given; signed?: ReactNode }) {
  const pages = pagesOf(pieces);
  return <div className={small ? 'space-y-6' : 'space-y-5'} data-tour="payments.paperSheet">{pages.map((l, i) => <article key={i} className={cx('space-y-4 bg-surface', small ? i > 0 && 'border-t border-dashed border-line-strong pt-6' : 'mx-auto min-h-[420px] max-w-[757px] rounded-sm shadow-card')} style={small ? undefined : { background: look?.ground ?? '#fff', padding: `48px ${look?.side ?? 54}px` }}>{l.map((p) => <div key={p.id} data-id={p.id} data-piece={p.id}><Piece p={p} account={account} values={values} small={small} given={given} signed={signed} /></div>)}</article>)}</div>;
}

export function PaperSheet({ account, paper, customer, sign, small, given }: { account: Account; paper: PaperText; customer: string; /** What stands at the place to sign as long as nobody did. */ sign?: ReactNode; small?: boolean; /** What he fills in, on his side. */ given?: Omit<Given, 'pad'> }) {
  const contact = useStore((s) => s.contacts.find((c) => c.id === paper.contactId)), signs = paper.signs ?? [];
  const done = signs.length ? <div className="space-y-5">{signs.map((x) => <div key={x.by}><Signed name={x.name} at={x.at} path={x.signature} /></div>)}{!paper.signedAt && sign}</div> : paper.signedAt ? <Signed name={paper.signedName ?? customer} at={paper.signedAt} path={paper.signature} /> : undefined;
  if (paper.pieces) return <PaperPages account={account} pieces={paper.pieces} values={valuesOf(paper, account, contact)} look={paper.look} small={small} given={sign && given ? { ...given, pad: signs.length ? done : sign } : undefined} signed={sign && given ? undefined : done} />;
  return (
    <article className={cx('bg-surface text-sm text-ink', !small && 'overflow-hidden rounded-lg border border-line shadow-card')} data-tour="payments.paperSheet">
      {!small && <div className="h-2" style={{ background: account.color }} />}
      <div className={small ? '' : 'p-6 md:p-10'}>
        <header data-paper-head className={cx('flex items-center gap-3.5', small && 'mb-5')}><Mark account={account} size={small ? 40 : 48} /><div><p className="text-base font-semibold">{account.name}</p><p className="text-ink-muted">{account.phone}</p></div></header>
        <h2 className={cx('font-semibold leading-tight', small ? 'text-lg' : 'mt-8 text-2xl')}>{paper.title || 'Untitled'}</h2>
        <p className="mt-1.5 text-ink-gray">For {customer}{paper.createdAt && `, ${day(paper.createdAt)}`}</p>
        <div data-paper-body className={cx('leading-6 text-ink-strong', small ? 'mt-5' : 'mt-7 min-h-[140px]')}>{paper.body ? paper.body.split('\n\n').map((p, i) => <p key={i} data-piece={`p${i}`} data-money={/\$\d/.test(p) || undefined} className={cx('whitespace-pre-line', i > 0 && 'mt-6')}>{p}</p>) : <span className="text-ink-subtle">The text goes here.</span>}</div>
        <div className={small ? 'mt-6' : 'mt-10 max-w-sm'}>
          {done ?? sign ?? (
            <><div className="grid h-[84px] place-items-center rounded-lg border-2 border-dashed border-line-strong bg-surface-sunken text-ink-gray">Signature of {customer}</div><p className="mt-2 text-ink-gray">Name and date come by themselves when it's signed.</p></>
          )}
        </div>
      </div>
    </article>
  );
}
