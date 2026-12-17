// API 的 percentage 是比例（0.15），顯示成百分比要乘 100。
// 取到小數 1 位，整數不帶小數點（0.15 → "15"、0.189 → "18.9"）。
const formatFemaleManagerPercentage = (percentage: number): string =>
  String(Number((percentage * 100).toFixed(1)));

export default formatFemaleManagerPercentage;
