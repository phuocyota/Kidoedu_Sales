import { currentMonth } from '../format';
import Icon from './Icon';

export default function MonthSwitcher({ value, onChange }: {
  value: string;
  onChange: (month: string) => void;
}) {
  const [year, month] = value.split('-');
  const monthIndex = Number(year) * 12 + Number(month) - 1;
  const canGoBack = value > '0001-01';
  const canGoForward = value < currentMonth();

  function shift(offset: number) {
    const next = monthIndex + offset;
    const nextYear = String(Math.floor(next / 12)).padStart(4, '0');
    const nextMonth = String(next % 12 + 1).padStart(2, '0');
    onChange(`${nextYear}-${nextMonth}`);
  }

  return (
    <div className="month-switcher" role="group" aria-label="Chọn tháng">
      <button type="button" aria-label="Tháng trước" disabled={!canGoBack} onClick={() => shift(-1)}>
        <Icon name="left" />
      </button>
      <span aria-live="polite">Tháng {month}/{year}</span>
      <button type="button" aria-label="Tháng sau" disabled={!canGoForward} onClick={() => shift(1)}>
        <Icon name="right" />
      </button>
    </div>
  );
}
