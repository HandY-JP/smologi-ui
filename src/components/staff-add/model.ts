// 「スタッフを追加」ポップアップの型と、画面に依らない決まり（さがす・メールの形・重なりの確かめ）。
// ポータルのスタッフが元の一覧。アプリは自分の権限の選択肢と、送る関数だけを渡す。

/** available=追加できる / joined=このアプリに登録済み / stopped=ポータルで停止中。 */
export type StaffCandidateState = 'available' | 'joined' | 'stopped';

export interface StaffCandidate {
  id: string;
  /** 名前が無い人は空文字（メールアドレスを名前の代わりに出す）。 */
  name: string;
  email: string;
  state: StaffCandidateState;
}

export interface StaffRoleOption {
  value: string;
  label: string;
  /** 選んだときに下へ出す 1 行。 */
  hint?: string;
}

/** 送った結果。だめなら error を送るボタンの横に出し、ポップアップは開いたままにする。 */
export type StaffAddResult = { ok: true } | { ok: false; error: string };

const normalize = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

/** 名前・メールアドレスでさがす（全角・半角、大文字・小文字、空白の違いは見ない）。 */
export function filterStaffCandidates(candidates: readonly StaffCandidate[], query: string): StaffCandidate[] {
  const wanted = normalize(query);
  return candidates.filter((person) => !wanted || normalize(person.name).includes(wanted) || normalize(person.email).includes(wanted));
}

export type InviteEmailCheck =
  | { kind: 'invite'; email: string }
  /** もうポータルにいる人。招待メールは送らず、そのまま使えるようにする。 */
  | { kind: 'grant'; id: string }
  | { kind: 'error'; error: string };

export function checkInviteEmail(input: string, candidates: readonly StaffCandidate[]): InviteEmailCheck {
  const email = input.normalize('NFKC').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { kind: 'error', error: 'メールアドレスを正しく入れてください。' };
  const known = candidates.find((person) => person.email.toLowerCase() === email);
  if (!known) return { kind: 'invite', email };
  if (known.state === 'joined') return { kind: 'error', error: 'もう登録されています。' };
  if (known.state === 'stopped') return { kind: 'error', error: 'ポータルで停止中の人です。' };
  return { kind: 'grant', id: known.id };
}
