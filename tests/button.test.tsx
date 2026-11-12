import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { Button, buttonClass, FIELD_CLASS, FIELD_SM_CLASS } from '../src/components/Button';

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
});
