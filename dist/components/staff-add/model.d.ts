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
export type StaffAddResult = {
    ok: true;
} | {
    ok: false;
    error: string;
};
/** 名前・メールアドレスでさがす（全角・半角、大文字・小文字、空白の違いは見ない）。 */
export declare function filterStaffCandidates(candidates: readonly StaffCandidate[], query: string): StaffCandidate[];
export type InviteEmailCheck = {
    kind: 'invite';
    email: string;
}
/** もうポータルにいる人。招待メールは送らず、そのまま使えるようにする。 */
 | {
    kind: 'grant';
    id: string;
} | {
    kind: 'error';
    error: string;
};
export declare function checkInviteEmail(input: string, candidates: readonly StaffCandidate[]): InviteEmailCheck;
//# sourceMappingURL=model.d.ts.map