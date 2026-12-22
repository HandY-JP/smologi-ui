'use client';
// 設定 › AI接続 の「API キー」と「使い方」の 2 枚のカード（Seller・スモロジ・B2B で同じ部品。言葉は copy で変える）。
//   キーの一覧（名前・頭の数文字・できること・対象・発行した人・最後に使った日・今日の回数）・止める・発行
//   今日の API の回数（AI接続とは別枠。上限は呼び出したキーの対象 1 つあたり）・使い方（curl の見本と仕様書）
// 読み込み・発行・止めるの通信はアプリ側（onIssue・onRevoke）。発行・止めるは canManage の人だけ。
// 発行した人がオーナーでなくなってもキーは会社のものとして生きる（メンバーから外れると止まる）。誰が発行したかは一覧に出す。
import { useState, type ReactNode } from 'react';
import { ConfirmDialog } from '../ConfirmDialog';
import { RowMenuIcon } from '../row-context-menu/icons';
import { useToast } from '../Toast';
import { TEXT } from '../../lib/typography';
import { ApiKeyIssueDialog } from './ApiKeyIssueDialog';
import { API_KEY_BASE_PATH, apiKeyCurlExample, apiKeyTargetsLabel, formatApiKeyCount, formatApiKeyLastUsed } from './format';
import type { ApiKeyData, ApiKeyIssueInput, ApiKeyPanelCopy, ApiKeyRow } from './types';

const TH = `px-2 py-1.5 text-left ${TEXT.note} font-semibold text-ink-muted whitespace-nowrap border-b border-line`;
const TD = 'px-2 py-[11px] align-middle border-b border-line group-last:border-b-0';
const CONFIRM_PANEL = '!w-[min(448px,100%)] !max-w-none';

function Card({ title, lead, children }: { title: string; lead: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className={`m-0 ${TEXT.item} font-semibold text-ink`}>{title}</h2>
      <p className={`m-0 mt-1 ${TEXT.label} text-ink-muted`}>{lead}</p>
      {children}
    </section>
  );
}

const DEFAULT_WRITE_LABEL = '読む＋変更';

function AbilityTag({ write, writeLabel }: { write: boolean; writeLabel: string }) {
  const tone = write ? 'bg-success-soft text-success-ink' : 'bg-surface-muted text-ink-muted';
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-px ${TEXT.note} font-semibold ${tone}`}>{write ? writeLabel : '読むだけ'}</span>;
}

export interface ApiKeyPanelProps {
  data: ApiKeyData;
  copy: ApiKeyPanelCopy;
  onIssue: (input: ApiKeyIssueInput) => Promise<{ key: string } | { error: string }>;
  /** 止める。失敗なら理由、成功は null。 */
  onRevoke: (id: string) => Promise<string | null>;
}

export function ApiKeyPanel({ data, copy, onIssue, onRevoke }: ApiKeyPanelProps) {
  const toast = useToast();
  const [issuing, setIssuing] = useState(false);
  const [target, setTarget] = useState<ApiKeyRow | null>(null);
  const [busy, setBusy] = useState(false);
  const keys = data.keys.filter((k) => k.state !== 'revoked');
  const activeCount = keys.filter((k) => k.state === 'active').length;
  const showTargets = data.stores.length > 1;
  const now = new Date();
  const full = activeCount >= data.maxActive;
  const basePath = copy.apiBasePath ?? API_KEY_BASE_PATH;

  const stop = async () => {
    if (!target) return;
    setBusy(true);
    const error = await onRevoke(target.id);
    setBusy(false);
    if (error) toast.showError(error);
    else setTarget(null);
  };

  return (
    <>
      <Card
        title="API キー"
        lead={copy.keysLead ?? '自社のシステムやスプレッドシートから、AI接続と同じデータを読めるようにします。キーを持つ相手はこの会社のデータを読めるので、取り扱いに注意してください。'}
      >
        {data.canManage ? (
          <button
            type="button"
            className="sm-btn sm-btn-primary sm-btn-sm mt-3"
            disabled={Boolean(data.blocked) || full || data.stores.length === 0}
            title={data.blocked?.message ?? (full ? `有効なキーは ${data.maxActive} 本までです` : undefined)}
            onClick={() => setIssuing(true)}
          >
            キーを発行
          </button>
        ) : <p className={`m-0 mt-2 ${TEXT.note} text-ink-muted`}>キーの発行と停止はオーナーが行います。</p>}
        {data.blocked && data.canManage ? <p className={`m-0 mt-2 ${TEXT.note} text-ink-muted`}>{data.blocked.message}</p> : null}

        {keys.length === 0 ? (
          <p className={`m-0 py-[26px] text-center ${TEXT.body} text-ink-muted`}>まだ API キーはありません。「キーを発行」から作れます。</p>
        ) : (
          <div className="mt-3.5 overflow-x-auto">
            <table className={`w-full border-collapse ${TEXT.body} text-ink`}>
              <thead>
                <tr>
                  <th className={TH}>名前</th>
                  <th className={TH}>できること</th>
                  {showTargets ? <th className={`${TH} hidden md:table-cell`}>{copy.target}</th> : null}
                  <th className={`${TH} hidden md:table-cell`}>発行した人</th>
                  <th className={`${TH} hidden sm:table-cell`}>最後に使った日</th>
                  <th className={`${TH} hidden !text-right sm:table-cell`}>今日の回数</th>
                  <th className={TH}><span className="sr-only">止める</span></th>
                </tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.id} className="group">
                    <td className={TD}>
                      <span className="font-semibold">{k.name}</span>
                      <span className={`block font-mono ${TEXT.note} text-ink-muted`}>{k.keyPrefix}…{k.state === 'expired' ? '（期限切れ）' : ''}</span>
                      <span className={`block ${TEXT.note} text-ink-muted sm:hidden`}>
                        最後に使った日 {formatApiKeyLastUsed(k.lastUsedAt, now)}・今日 {formatApiKeyCount(k.todayCount)} 回
                      </span>
                    </td>
                    <td className={TD}><AbilityTag write={k.write} writeLabel={copy.writeLabel ?? DEFAULT_WRITE_LABEL} /></td>
                    {showTargets ? <td className={`${TD} hidden md:table-cell`}>{apiKeyTargetsLabel(k, copy.allTargets)}</td> : null}
                    <td className={`${TD} hidden md:table-cell`}>{k.createdByEmail}</td>
                    <td className={`${TD} hidden whitespace-nowrap tabular-nums sm:table-cell`}>{formatApiKeyLastUsed(k.lastUsedAt, now)}</td>
                    <td className={`${TD} hidden text-right tabular-nums sm:table-cell`}>{formatApiKeyCount(k.todayCount)}</td>
                    <td className={`${TD} w-10 text-right`}>
                      {data.canManage ? (
                        <button type="button" className="rounded-md p-2 text-danger-ink hover:bg-danger-soft" aria-label={`${k.name} を止める`} title={`${k.name} を止める`} onClick={() => setTarget(k)}>
                          <RowMenuIcon name="trash" className="h-5 w-5" />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {keys.length > 0 ? (
          <p className={`m-0 mt-3.5 ${TEXT.label} text-ink-muted`}>
            {copy.limitNote ?? (<>
            今日の API の利用 <b className="tabular-nums text-ink">{formatApiKeyCount(data.today)}</b> 回。
            {showTargets
              ? `1日の上限は、呼び出したキーの${copy.target}1つあたり ${formatApiKeyCount(data.perStorePerDay)} 回です（会社で合計して数えます。日本時間 0時に戻ります。AI接続の回数とは別です）。`
              : `1日の上限は ${formatApiKeyCount(data.perStorePerDay)} 回です（日本時間 0時に戻ります。AI接続の回数とは別です）。`}
            </>)}
          </p>
        ) : null}
      </Card>

      <Card title="使い方" lead={copy.usageLead ?? 'キーを付けて呼び出します。使える道具と項目は AI接続と同じです。'}>
        <pre className={`m-0 mt-3 overflow-x-auto rounded-[10px] bg-surface-muted px-3 py-2.5 font-mono ${TEXT.note} text-ink`}>
          {apiKeyCurlExample(copy.origin, copy.example.tool, copy.example.args, { basePath, headers: copy.exampleHeaders })}
        </pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <a className="sm-btn sm-btn-secondary sm-btn-sm no-underline" href={`${copy.origin}${basePath}/docs.md`} target="_blank" rel="noreferrer">説明書を開く</a>
          <a className="sm-btn sm-btn-secondary sm-btn-sm no-underline" href={`${copy.origin}${basePath}/openapi.json`} target="_blank" rel="noreferrer">仕様書（OpenAPI）</a>
        </div>
        <p className={`m-0 mt-3 ${TEXT.note} text-ink-muted`}>{copy.note}</p>
      </Card>

      {issuing ? (
        <ApiKeyIssueDialog open targets={data.stores} canWrite={data.canWrite} copy={copy} onIssue={onIssue} onClose={() => setIssuing(false)} />
      ) : null}
      <ConfirmDialog
        open={target !== null}
        panelClassName={CONFIRM_PANEL}
        title="このキーを止めますか？"
        lines={[copy.revokeLine ?? '止めると、このキーを使っている連携はすぐに読めなくなります。元には戻せません。']}
        confirmLabel="キーを止める"
        cancelLabel="あとで"
        tone="danger"
        busy={busy}
        onClose={() => { if (!busy) setTarget(null); }}
        onConfirm={() => void stop()}
      />
    </>
  );
}
