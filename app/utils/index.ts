export * from "./cn";

export const isElectron = window.navigator.userAgent.includes("Electron");

/**
 * 获取道行描述
 * @param points 天
 * @returns
 */
export function pointsToYearsDaysPoints(points: number) {
  points = points * 1000;

  const pointsPerYear = 360 * 1000; // 每年等于 365,000 点
  const pointsPerDay = 1000; // 每天等于 1,000 点

  let result = "";

  // 计算年数
  const years = Math.floor(points / pointsPerYear);
  points %= pointsPerYear;

  if (years > 0) {
    result += `${years}年`;
  }

  // 计算天数
  const days = Math.floor(points / pointsPerDay);
  points %= pointsPerDay;

  if (days > 0) {
    result += `${days}天`;
  }

  // 剩余点数
  const remainingPoints = points;

  if (remainingPoints > 0 || result === "") {
    // 显示点数，或在 result 为空时显示 0点
    result += `${remainingPoints}点`;
  }

  return result;
}

/**
 * 将字节数转换为易读的字符串格式，如 "1.23 KB"
 *
 * @param bytes 字节数
 * @param decimals 小数位数，默认为2
 * @returns 转换后的字符串
 */
export function formatBytes(
  bytes: number | string | undefined | null,
  decimals = 2,
) {
  if (bytes === undefined || bytes === null || bytes === "") {
    return "0 Bytes";
  }

  if (typeof bytes === "string") {
    bytes = parseInt(bytes);
  }

  if (isNaN(bytes)) {
    return "0 Bytes";
  }

  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}
