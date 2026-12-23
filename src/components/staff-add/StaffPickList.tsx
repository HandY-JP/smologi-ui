'use client';
// 「ポータルから選ぶ」: ポータルのスタッフをさがして、何人でも選ぶ。
import { useId, useState } from 'react';
import { TEXT } from '../../lib/typography';
import { Button, FIELD_CLASS } from '../Button';
import { TonePill } from '../TonePill';
import { filterStaffCandidates, type StaffCandidate } from './model';

const STATE_PILL = { joined: '登録済み', stopped: '停止中' } as const;
const NOTE_CLASS = `px-3 py-4 ${TEXT.body} text-[rgb(var(--ink-muted))]`;

export function StaffPickList({
  candidates, loadError, onRetry, picked, onToggle, canInvite, disabled,
}: {
  /** 読み込み中は null。 */
  candidates: readonly StaffCandidate[] | null;
  loadError?: string | null;
  onRetry?: () => void;
  picked: ReadonlySet<string>;
  onToggle: (id: string) => void;
  canInvite: boolean;
  disabled: boolean;
}) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const shown = filterStaffCandidates(candidates ?? [], query);
  return (
    <div>
      <label htmlFor={searchId} className={`mb-1 block ${TEXT.label} font-medium text-[rgb(var(--ink))]`}>ポータルのスタッフ</label>
      <input
        id={searchId}
        type="search"
        className={`${FIELD_CLASS} w-full`}
        placeholder="名前・メールでさがす"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        // さがしている途中の Enter で送らない。
        onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }}
      />
      <div className="mt-2 h-[204px] overflow-y-auto overscroll-contain rounded-[10px] border border-[rgb(var(--line))]" aria-busy={candidates === null && !loadError}>
        {loadError ? (
          <div className={NOTE_CLASS}>
            <p role="alert">{loadError}</p>
            {onRetry && <Button size="sm" className="mt-2" onClick={onRetry}>もう一度読み込む</Button>}
          </div>
        ) : candidates === null ? (
          <p className={NOTE_CLASS}>読み込み中…</p>
        ) : shown.length === 0 ? (
          <p className={NOTE_CLASS}>{canInvite ? 'ポータルにいません。「メールで招待」から呼べます。' : 'ポータルにいません。会社管理者に追加を頼んでください。'}</p>
        ) : (
          <ul className="divide-y divide-[rgb(var(--line))]">
            {shown.map((person) => {
              const open = person.state === 'available';
              const checked = picked.has(person.id);
              return (
                <li key={person.id}>
                  <label className={`flex min-h-14 items-center gap-3 px-3 py-1.5 ${open ? 'cursor-pointer' : ''} ${checked ? 'bg-[var(--accent-subtle)]' : ''}`}>
                    <input type="checkbox" className="h-5 w-5 shrink-0" checked={checked} disabled={!open || disabled} onChange={() => onToggle(person.id)} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate ${TEXT.body} font-medium ${open ? 'text-[rgb(var(--ink))]' : 'text-[rgb(var(--ink-muted))]'}`}>{person.name || person.email}</span>
                      {person.name && <span className={`block truncate ${TEXT.note} text-[rgb(var(--ink-muted))]`}>{person.email}</span>}
                    </span>
                    {person.state !== 'available' && <TonePill>{STATE_PILL[person.state]}</TonePill>}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
