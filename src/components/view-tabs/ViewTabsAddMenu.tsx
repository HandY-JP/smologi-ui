'use client';
// ビュー段の「＋」の中身（既定の並び）。上から: 差し込み（addMenuHeader）→ おすすめのビュー（スイッチ）
// → 保存したビュー（削除）→ 今の絞り込みに名前を付けて保存 → 注記（addMenuNote）。
// 中身をまるごと差し替えるときは ViewTabs の renderAddMenu を使う（B2B の特集から選ぶメニューなど）。
import { useState, type FormEvent, type ReactNode } from 'react';
import { SwitchKnob } from './anchored-popover';

export interface ViewTabsRecommended {
  id: string;
  label: string;
  on: boolean;
}

export interface ViewTabsSavedItem {
  id: string;
  label: string;
}

/** onSave が false（Promise なら false で解決）を返したら、メニューを開いたままにする（保存に失敗したとき）。 */
export type ViewTabsSaveHandler = (name: string) => void | boolean | Promise<void | boolean>;

export interface ViewTabsAddMenuProps {
  recommended?: readonly ViewTabsRecommended[];
  onToggleRecommended?: (id: string) => void;
  saved?: readonly ViewTabsSavedItem[];
  onDeleteSaved?: (id: string) => void;
  /** 渡さなければ保存の欄を出さない。 */
  onSave?: ViewTabsSaveHandler;
  nameMaxLength?: number;
  /** 名前の欄の初期値（開いたときに全選択）。 */
  defaultName?: string;
  /** 保存中（欄とボタンを止め、ボタンを「保存中…」にする）。 */
  saving?: boolean;
  /** 保存の欄の上の見出し（無ければ出さない）。 */
  saveHeading?: string;
  header?: ReactNode;
  note?: ReactNode;
  /** 保存できたあとに呼ぶ（メニューを閉じる）。 */
  onSaved: () => void;
}

export function ViewTabsAddMenu({
  recommended = [], onToggleRecommended, saved = [], onDeleteSaved, onSave, nameMaxLength = 8, defaultName = '',
  saving = false, saveHeading, header, note, onSaved,
}: ViewTabsAddMenuProps) {
  const [name, setName] = useState(defaultName.slice(0, nameMaxLength));
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!onSave || saving) return;
    const result = await onSave(name);
    if (result === false) return;
    setName('');
    onSaved();
  };
  return (
    <>
      {header}
      {recommended.length > 0 && (
        <>
          <p className="sm-viewmenu-heading">おすすめのビュー</p>
          {recommended.map((r) => (
            <button key={r.id} type="button" role="switch" aria-checked={r.on} onClick={() => onToggleRecommended?.(r.id)} className="sm-viewmenu-row is-button">
              <span className="sm-viewmenu-name">{r.label}</span>
              <SwitchKnob on={r.on} />
            </button>
          ))}
        </>
      )}
      {saved.length > 0 && (
        <>
          <p className="sm-viewmenu-heading">保存したビュー</p>
          {saved.map((s) => (
            <div key={s.id} className="sm-viewmenu-row">
              <span className="sm-viewmenu-name">{s.label}</span>
              <button type="button" onClick={() => onDeleteSaved?.(s.id)} aria-label={`${s.label}を削除`} className="sm-viewmenu-mini">
                削除
              </button>
            </div>
          ))}
        </>
      )}
      {onSave && (
        <>
          {saveHeading && <p className="sm-viewmenu-heading">{saveHeading}</p>}
          <form className={`sm-viewmenu-form${header || recommended.length > 0 || saved.length > 0 ? ' is-ruled' : ''}`} onSubmit={(e) => { void submit(e); }}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={(e) => { if (defaultName) e.currentTarget.select(); }}
              autoFocus={!!defaultName}
              maxLength={nameMaxLength}
              disabled={saving}
              placeholder="今の絞り込みに名前を付ける"
              aria-label={`ビューの名前（${nameMaxLength}文字まで）`}
              className="sm-field sm-field-sm sm-viewmenu-input"
            />
            <button type="submit" disabled={saving} className="sm-btn sm-btn-primary sm-btn-sm sm-viewmenu-submit">
              {saving ? '保存中…' : '保存'}
            </button>
          </form>
        </>
      )}
      {note && <p className="sm-viewmenu-note">{note}</p>}
    </>
  );
}
