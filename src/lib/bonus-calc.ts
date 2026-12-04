/** "Is the bonus worth it": bonus minus the trading fees of the volume it requires. */
export function bonusCalc(bonus: number, volume: number, feePct: number) {
  const fee = (volume * feePct) / 100;
  // the volume at which the fees eat the whole bonus
  const breakEven = feePct > 0 ? (bonus * 100) / feePct : undefined;
  return { fee, net: bonus - fee, breakEven };
}
