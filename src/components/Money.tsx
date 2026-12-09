import { formatMoneyAmount } from '../format';

export default function Money({ amount }: { amount: number }) {
  return <span className="money">{formatMoneyAmount(amount)}<span className="money-unit"> đ</span></span>;
}
