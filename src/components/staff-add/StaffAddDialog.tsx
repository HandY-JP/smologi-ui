'use client';
// 「スタッフを追加」ポップアップ（全アプリ共通）。ポータルのスタッフから選ぶ・メールで招待する、の 2 つを持つ。
// 権限の種類・送る関数・アプリだけの欄（工場の拠点）・アプリだけの足し方（工場の「番号で登録」）はアプリが渡す。
// ポータルを呼ぶこと・できたあとの知らせ（トースト）・一覧の読み直しもアプリの役目。
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { TEXT } from '../../lib/typography';
import { Button, FIELD_CLASS } from '../Button';
import { Modal } from '../Modal';
import { ChoiceChips } from './ChoiceChips';
import { checkInviteEmail, type StaffAddResult, type StaffCandidate, type StaffRoleOption } from './model';
import { StaffPickList } from './StaffPickList';
import { StaffRoleField } from './StaffRoleField';

type Way = 'pick' | 'invite' | 'extra';

export interface StaffAddDialogProps {
  open: boolean;
  onClose: () => void;
  /** 「〇〇だけ使えるようになる」に入れるアプリの呼び名。 */
  appName: string;
  roles: readonly StaffRoleOption[];
  /** 最初に選んでおく権限。省くと roles の先頭。 */
  defaultRole?: string;
  /** ポータルのスタッフ。読み込み中は null。 */
  candidates: readonly StaffCandidate[] | null;
  loadError?: string | null;
  onRetry?: () => void;
  /** 会社に新しい人を入れられるか（ポータルが返す値）。false なら「メールで招待」を出さない。 */
  canInvite: boolean;
  onGrant: (input: { ids: string[]; role: string }) => Promise<StaffAddResult>;
  onInvite: (input: { email: string; role: string }) => Promise<StaffAddResult>;
  /** 権限の隣に足すアプリだけの欄（工場の拠点）。 */
  appFields?: ReactNode;
  /** アプリだけの足し方（工場の「番号で登録」）。 */
  extraWay?: {
    label: string;
    submitLabel: string;
    fields: ReactNode;
    /** 入力の途中か（閉じる前に確かめる）。 */
    dirty?: boolean;
    onSubmit: (input: { role: string }) => Promise<StaffAddResult>;
  };
}

/** 開くたびに最初の状態から始める。 */
export function StaffAddDialog(props: StaffAddDialogProps) {
  return props.open ? <StaffAddBody {...props} /> : null;
}

function StaffAddBody({
  onClose, appName, roles, defaultRole, candidates, loadError, onRetry, canInvite, onGrant, onInvite, appFields, extraWay,
}: StaffAddDialogProps) {
  const emailId = useId();
  const [way, setWay] = useState<Way>('pick');
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(defaultRole ?? roles[0]?.value ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const ways: { value: Way; label: string }[] = [
    { value: 'pick', label: 'ポータルから選ぶ' },
    ...(canInvite ? [{ value: 'invite' as const, label: 'メールで招待' }] : []),
    ...(extraWay ? [{ value: 'extra' as const, label: extraWay.label }] : []),
  ];
  const submitLabel = way === 'extra' ? extraWay?.submitLabel : way === 'invite' ? '招待メールを送る' : picked.size ? `${picked.size}人を追加する` : '追加する';

  const toggle = (id: string) => {
    setError('');
    setPicked((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const send = (): Promise<StaffAddResult> => {
    if (way === 'extra' && extraWay) return extraWay.onSubmit({ role });
    if (way === 'pick') {
      return picked.size ? onGrant({ ids: [...picked], role }) : Promise.resolve({ ok: false, error: '追加する人を選んでください。' });
    }
    const check = checkInviteEmail(email, candidates ?? []);
    if (check.kind === 'error') return Promise.resolve({ ok: false, error: check.error });
    return check.kind === 'grant' ? onGrant({ ids: [check.id], role }) : onInvite({ email: check.email, role });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await send();
      if (result.ok) onClose();
      else setError(result.error);
    } catch {
      setError('うまくいきませんでした。もう一度お試しください。');
    } finally {
      setBusy(false);
    }
  };

  const roleField = <StaffRoleField roles={roles} value={role} onChange={setRole} disabled={busy} />;
  return (
    <Modal
      open
      onClose={onClose}
      title="スタッフを追加"
      size="lg"
      dismissable={!busy}
      dirty={picked.size > 0 || email !== '' || !!extraWay?.dirty}
      onSubmit={submit}
      footerClassName="flex flex-wrap items-center justify-end gap-2"
      footer={
        <>
          <p role="alert" className={`${TEXT.label} text-[rgb(var(--danger-ink))]`}>{error}</p>
          <Button onClick={onClose} disabled={busy}>あとで</Button>
          <Button type="submit" variant="primary" disabled={busy}>{submitLabel}</Button>
        </>
      }
    >
      {/* 足し方を切り替えても大きさを変えない */}
      <div className="h-[min(444px,54vh)]">
        {ways.length > 1 && (
          <div className="mb-4">
            <ChoiceChips ariaLabel="追加のしかた" value={way} options={ways} onChange={(next) => { setWay(next); setError(''); }} disabled={busy} />
          </div>
        )}
        {way === 'pick' && (
          <div className="mb-4">
            <StaffPickList candidates={candidates} loadError={loadError} onRetry={onRetry} picked={picked} onToggle={toggle} canInvite={canInvite} disabled={busy} />
          </div>
        )}
        <div className="grid gap-4 pb-4 sm:grid-cols-2">
          {way === 'invite' && (
            <div className="sm:col-span-2">
              <label htmlFor={emailId} className={`mb-1 block ${TEXT.label} font-medium text-[rgb(var(--ink))]`}>メールアドレス</label>
              <input
                id={emailId}
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                className={`${FIELD_CLASS} w-full`}
                placeholder="name@example.com"
                value={email}
                disabled={busy}
                onChange={(event) => { setEmail(event.target.value); setError(''); }}
              />
              <p className={`mt-1 ${TEXT.note} text-[rgb(var(--ink-muted))]`}>ポータルのスタッフにも登録され、{appName}だけ使えるようになる</p>
            </div>
          )}
          {way === 'extra' ? <>{extraWay?.fields}{roleField}</> : <>{roleField}{appFields}</>}
        </div>
      </div>
    </Modal>
  );
}
