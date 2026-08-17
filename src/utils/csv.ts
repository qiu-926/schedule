/**
 * CSV 导出工具
 *
 * 提供将数据转换为 CSV 并触发浏览器下载的能力。
 */

/**
 * 将字符串按 CSV 规范转义（处理逗号、引号、换行）。
 */
function escapeCsvField(value: string): string {
  if (
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r')
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * 将二维数组（行 + 列）转换为 CSV 字符串。
 *
 * @param rows - 行数据，第一行为表头
 * @returns CSV 字符串
 */
export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) => row.map((cell) => escapeCsvField(String(cell))).join(','))
    .join('\n');
}

/**
 * 触发浏览器下载 CSV 文件。
 *
 * @param filename - 下载的文件名（不含扩展名）
 * @param csv - CSV 字符串内容
 */
export function downloadCsv(filename: string, csv: string): void {
  // 添加 UTF-8 BOM，确保 Excel 正确识别中文
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
