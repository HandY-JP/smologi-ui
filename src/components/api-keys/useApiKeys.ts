'use client';
// 設定 › AI接続 › API キー の一覧・発行・失効（Seller・スモロジ・B2B 共通。API の場所はアプリが渡す）。
// 404 は「API が閉じている」（パネルごと隠す）。返事の形は ApiKeyData、発行は { key }、止めるは DELETE {api}/{id}。
import { useCallback, useEffect, useState } from 'react';
import type { ApiKeyData, ApiKeyIssueInput } from './types';


export type ApiKeyState =
  | { status: 'loading' }
  | { status: 'off' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: ApiKeyData };

async function readError(response: Response, fallback: string): Promise<string> {
  const body = await response.json().catch(() => null) as { error?: unknown } | null;
  return typeof body?.error === 'string' && body.error ? body.error : fallback;
}

export function useApiKeys(api: string, enabled = true) {
  const [state, setState] = useState<ApiKeyState>({ status: 'loading' });

  const load = useCallback(async () => {
    try {
      const response = await fetch(api, { cache: 'no-store' });
      if (response.status === 404) return setState({ status: 'off' });
      if (!response.ok) return setState({ status: 'error', message: await readError(response, '読み込めませんでした。') });
      setState({ status: 'ready', data: await response.json() as ApiKeyData });
    } catch {
      setState({ status: 'error', message: '読み込めませんでした。' });
    }
  }, [api]);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [enabled, load]);

  /** 発行する。成功ならキーの平文（この 1 回だけ）、失敗なら理由。 */
  const issue = useCallback(async (input: ApiKeyIssueInput): Promise<{ key: string } | { error: string }> => {
    try {
      const response = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      if (!response.ok) return { error: await readError(response, '発行できませんでした。') };
      const body = await response.json() as { key: string };
      void load();
      return { key: body.key };
    } catch {
      return { error: '発行できませんでした。' };
    }
  }, [api, load]);

  /** 失効する（すぐ効く）。失敗なら理由、成功は null。 */
  const revoke = useCallback(async (id: string): Promise<string | null> => {
    try {
      const response = await fetch(`${api}/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!response.ok) return readError(response, '止められませんでした。');
      void load();
      return null;
    } catch {
      return '止められませんでした。';
    }
  }, [api, load]);

  return { state, issue, revoke, reload: load };
}

export type ApiKeyController = ReturnType<typeof useApiKeys>;
