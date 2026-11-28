export function formatPidValue(
  value: number,
  decimals: number,
  options?: { spaceThousands?: boolean; showPlusSign?: boolean }
): string {
  const fixed = value.toFixed(decimals);
  let result = fixed;
  if (options?.spaceThousands) {
    const [intPart, decPart] = fixed.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    result = decPart ? `${formattedInt}.${decPart}` : formattedInt;
  }
  if (options?.showPlusSign && value > 0) {
    result = `+${result}`;
  }
  return result;
}

export function formatSpaceInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function getSparklinePoints(series: number[], width = 120, height = 32, pad = 2): string {
  if (series.length === 0) return '';
  if (series.length === 1) {
    const midY = height / 2;
    return `${pad},${midY} ${width - pad},${midY}`;
  }
  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = max - min || 1;
  const usableW = width - pad * 2;
  const usableH = height - pad * 2 - 4;
  return series
    .map((val, idx) => {
      const x = pad + (idx / (series.length - 1)) * usableW;
      const y = height - pad - 2 - ((val - min) / range) * usableH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}
