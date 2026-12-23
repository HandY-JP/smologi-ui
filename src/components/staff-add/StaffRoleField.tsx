'use client';
// 権限の選択（このアプリの中の役割）。種類はアプリが渡す。
import { TEXT } from '../../lib/typography';
import { ChoiceChips } from './ChoiceChips';
import type { StaffRoleOption } from './model';

export function StaffRoleField({
  roles, value, onChange, disabled, label = '権限',
}: {
  roles: readonly StaffRoleOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
}) {
  const hint = roles.find((role) => role.value === value)?.hint;
  return (
    <div>
      <p className={`mb-1 ${TEXT.label} font-medium text-[rgb(var(--ink))]`}>{label}</p>
      <ChoiceChips ariaLabel={label} value={value} options={roles} onChange={onChange} disabled={disabled} />
      {hint && <p className={`mt-1 ${TEXT.note} text-[rgb(var(--ink-muted))]`}>{hint}</p>}
    </div>
  );
}
