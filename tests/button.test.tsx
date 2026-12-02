import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { Button, buttonClass, FIELD_CLASS, FIELD_SM_CLASS } from '../src/components/Button';
import { SETTINGS_INPUT_CLASS, SETTINGS_INPUT_H9_CLASS, SETTINGS_TEXTAREA_CLASS } from '../src/components/SettingsRow';

describe('Button / buttonClass', () => {
  it('既定は副・標準の高さ', () => {
    expect(buttonClass()).toBe('sm-btn sm-btn-secondary');
  });
  it('種類・小・丸・追加クラスを並べる', () => {
    expect(buttonClass({ variant: 'primary', size: 'sm', pill: true, className: 'w-full' })).toBe(
      'sm-btn sm-btn-primary sm-btn-sm sm-btn-pill w-full',
    );
  });
  it('type は既定で button', () => {
    const html = renderToStaticMarkup(<Button variant="danger">削除する</Button>);
    expect(html).toContain('type="button"');
    expect(html).toContain('class="sm-btn sm-btn-danger"');
  });
  it('使うクラスが controls.css にある', () => {
    const css = readFileSync(new URL('../src/styles/controls.css', import.meta.url), 'utf8');
    for (const c of ['sm-btn', 'sm-btn-primary', 'sm-btn-secondary', 'sm-btn-danger', 'sm-btn-ghost', 'sm-btn-sm', 'sm-btn-pill', 'sm-field', 'sm-field-sm']) {
      expect(css).toContain(`.${c}`);
    }
    expect(FIELD_CLASS).toBe('sm-field');
    expect(FIELD_SM_CLASS).toBe('sm-field sm-field-sm');
  });
  it('入力欄はスマホ幅・タッチ端末だけ 16px（PC の 14px はそのまま）', () => {
    const css = readFileSync(new URL('../src/styles/controls.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.sm-field \{[^}]*font-size: 14px;/);
    const media = /@media \(max-width: 767px\), \(pointer: coarse\) \{([^}]*\})/.exec(css)?.[1] ?? '';
    expect(media).toContain('.sm-field');
    expect(media).toContain('.sm-touch-text.sm-touch-text');
    expect(media).toContain('font-size: 16px');
    for (const cls of [SETTINGS_INPUT_CLASS, SETTINGS_INPUT_H9_CLASS, SETTINGS_TEXTAREA_CLASS]) {
      expect(cls.split(' ')).toContain('sm-touch-text');
      expect(cls).toContain('text-[14px]');
    }
  });
});
