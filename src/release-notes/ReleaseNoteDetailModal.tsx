'use client';
// アップデート情報の行を押すと出す詳細（12/22 Seller モック「詳細ポップアップ」）。共通 Modal・大きさ固定・× なし。
// 本文の頭に種類・札・日付と題名（長いので見出しの1行ではなく折り返す）、「何が変わったか」「どこで・どう使うか」、
// 下に「閉じる」とその画面を開くボタン。
import type { ComponentType, ReactNode } from 'react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { TonePill, type TonePillTone } from '../components/TonePill';
import { TEXT } from '../lib/typography';
import { RELEASE_NOTE_KIND_LABEL, formatReleaseNoteDay, type ReleaseNote, type ReleaseNoteDetail } from './model';

/** 画面を開くボタンに使うリンク（Next.js の Link を渡す。省けば素の a）。 */
export type ReleaseNoteLinkComponent = ComponentType<{ href: string; className?: string; children: ReactNode }>;

function Section({ heading, children }: { heading: string; children: string }) {
  return (
    <section className="mb-4">
      <h4 className={`mb-1 ${TEXT.label} font-semibold text-ink-muted`}>{heading}</h4>
      <p className={`${TEXT.body} text-ink`}>{children}</p>
    </section>
  );
}

function PlainLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return <a href={href} className={className}>{children}</a>;
}

export function ReleaseNoteDetailModal({
  note, tone, onClose, LinkComponent = PlainLink,
}: {
  note: (ReleaseNote & { detail: ReleaseNoteDetail }) | null;
  tone: TonePillTone;
  onClose: () => void;
  LinkComponent?: ReleaseNoteLinkComponent;
}) {
  if (!note) return null;
  const { detail } = note;
  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      ariaLabel={note.title}
      panelClassName="h-[min(420px,85vh)]"
      footer={(
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>閉じる</Button>
          {detail.link && <LinkComponent href={detail.link.href} className="sm-btn sm-btn-primary">{detail.link.label}</LinkComponent>}
        </div>
      )}
    >
      <p className={`mb-1 flex items-center gap-1.5 ${TEXT.note} text-ink-muted`}>
        <TonePill tone={tone}>{RELEASE_NOTE_KIND_LABEL[note.kind]}</TonePill>
        {note.tag && <span>{note.tag}</span>}
        <span className="tabular-nums">{formatReleaseNoteDay(note.date)}</span>
      </p>
      <h3 className={`mb-4 border-b border-line pb-3 ${TEXT.item} font-semibold text-ink`}>{note.title}</h3>
      {detail.image && (
        // 写真は各アプリの public に置いた静的ファイル（大きさは表示の幅に合わせる）。
        // eslint-disable-next-line @next/next/no-img-element
        <img src={detail.image.src} alt={detail.image.alt} className="mb-4 w-full rounded-lg border border-line" />
      )}
      <Section heading="何が変わったか">{detail.what}</Section>
      <Section heading="どこで・どう使うか">{detail.how}</Section>
      {detail.points && detail.points.length > 0 && (
        <ul className={`list-disc space-y-1 pl-5 ${TEXT.body} text-ink`}>
          {detail.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      )}
    </Modal>
  );
}
