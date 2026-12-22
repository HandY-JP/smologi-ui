'use client';
// API キーを発行するポップアップ（名前・できること・対象・期限）→ 発行した直後のキーを 1 回だけ見せる。
// 閉じたらキーは二度と出ない（サーバーはハッシュだけ持つ）。対象が 1 つだけのアプリ（スモロジ・B2B）は選ぶ欄を出さない。
import { useEffect, useRef, useState } from 'react';
import { Modal } from '../Modal';
import { Segment } from '../Segment';
import { TEXT } from '../../lib/typography';
import type { ApiKeyIssueInput, ApiKeyPanelCopy, ApiKeyTarget } from './types';

type Expiry = 'none' | '90' | '365';
const EXPIRY: Record<Expiry, ApiKeyIssueInput['expiresInDays']> = { none: null, '90': 90, '365': 365 };
const LABEL = `mb-1 block ${TEXT.note} font-semibold text-ink-muted`;
const PANEL = '!w-[min(576px,100%)] !max-w-none !max-h-[85vh]';

/** キーと「コピー」ボタン。 */
function KeyCopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className={`min-w-[240px] flex-1 truncate rounded-[10px] bg-surface-muted px-3 py-[9px] font-mono ${TEXT.label} text-ink`}>{value}</div>
      <button type="button" className="sm-btn sm-btn-secondary sm-btn-sm" onClick={() => void copy()} aria-live="polite">
        {copied ? 'コピーしました' : 'コピー'}
      </button>
    </div>
  );
}

export function ApiKeyIssueDialog({ open, targets, canWrite, copy, onIssue, onClose }: {
  open: boolean;
  targets: ApiKeyTarget[];
  canWrite: boolean;
  copy: Pick<ApiKeyPanelCopy, 'target' | 'writeDisabledHint' | 'writeNote' | 'readOnly' | 'writeLabel' | 'readNote' | 'issueNote' | 'namePlaceholder'>;
  onIssue: (input: ApiKeyIssueInput) => Promise<{ key: string } | { error: string }>;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [write, setWrite] = useState<'read' | 'write'>('read');
  const [picked, setPicked] = useState<string[]>(() => targets.map((s) => s.id));
  const [expiry, setExpiry] = useState<Expiry>('none');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [key, setKey] = useState<string | null>(null);

  const close = () => {
    if (busy) return;
    setName(''); setWrite('read'); setPicked(targets.map((s) => s.id)); setExpiry('none'); setError(''); setKey(null);
    onClose();
  };
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async () => {
    if (!name.trim()) return setError('名前を入れてください。');
    if (picked.length === 0) return setError(`${copy.target}を1つ以上選んでください。`);
    setBusy(true);
    setError('');
    const r = await onIssue({ name: name.trim(), write: write === 'write', accountIds: picked, expiresInDays: EXPIRY[expiry] });
    setBusy(false);
    if ('error' in r) setError(r.error);
    else setKey(r.key);
  };

  if (key) {
    return (
      <Modal
        open={open}
        onClose={close}
        title="API キーを発行しました"
        dismissable={false}
        panelClassName={PANEL}
        footer={<button type="button" className="sm-btn sm-btn-primary" onClick={close}>保存したので閉じる</button>}
      >
        <p className={`m-0 mb-3 ${TEXT.body} text-warning-ink`}>このキーは今だけ表示されます。閉じると二度と表示できません。安全な場所に保存してください。</p>
        <KeyCopyField value={key} />
        <p className={`m-0 mt-3 ${TEXT.label} text-ink-muted`}>なくしたときは、このキーを止めて新しく発行してください。</p>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="API キーを発行"
      dirty={name.trim() !== ''}
      panelClassName={PANEL}
      onSubmit={(e) => { e.preventDefault(); void submit(); }}
      footer={(
        <>
          <button type="button" className="sm-btn sm-btn-secondary" onClick={close} disabled={busy}>あとで</button>
          <button type="submit" className="sm-btn sm-btn-primary" disabled={busy}>{busy ? '発行中…' : '発行する'}</button>
        </>
      )}
    >
      <div className="space-y-4">
        <label className="block">
          <span className={LABEL}>名前（あとで見分けるため）</span>
          <input className="sm-field w-full" value={name} maxLength={60} placeholder={copy.namePlaceholder ?? '例: 売上の集計シート'} onChange={(e) => setName(e.target.value)} />
        </label>
        {copy.readOnly ? null : (
        <div>
          <span className={LABEL}>できること</span>
          <Segment
            ariaLabel="できること"
            value={write}
            onChange={setWrite}
            options={[
              { value: 'read', label: '読むだけ' },
              { value: 'write', label: copy.writeLabel ?? '読む＋変更', disabled: !canWrite, title: canWrite ? undefined : copy.writeDisabledHint },
            ]}
          />
          {write === 'write' ? <p className={`m-0 mt-1.5 ${TEXT.note} text-ink-muted`}>{copy.writeNote}</p> : null}
          {write === 'read' && copy.readNote ? <p className={`m-0 mt-1.5 ${TEXT.note} text-ink-muted`}>{copy.readNote}</p> : null}
        </div>
        )}
        {targets.length > 1 ? (
          <fieldset className="m-0 border-0 p-0">
            <legend className={LABEL}>{copy.target}</legend>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {targets.map((s) => (
                <label key={s.id} className={`inline-flex items-center gap-1.5 ${TEXT.body} text-ink`}>
                  <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} />
                  {s.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
        <div>
          <span className={LABEL}>期限</span>
          <Segment
            ariaLabel="期限"
            value={expiry}
            onChange={setExpiry}
            options={[{ value: 'none', label: 'なし' }, { value: '90', label: '90日' }, { value: '365', label: '1年' }]}
          />
        </div>
        {copy.issueNote ? <p className={`m-0 rounded-[10px] bg-surface-subtle px-3 py-2 ${TEXT.note} text-ink-muted`}>{copy.issueNote}</p> : null}
        {error ? <p className={`m-0 ${TEXT.note} text-danger-ink`} role="alert">{error}</p> : null}
      </div>
    </Modal>
  );
}
