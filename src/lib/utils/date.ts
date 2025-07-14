export function formatToYMD(date: Date | string | number = new Date()): string {
  let targetDate: Date;

  // 处理不同类型的输入
  if (typeof date === 'string' || typeof date === 'number') {
    targetDate = new Date(date);
  } else {
    targetDate = date;
  }

  // 验证日期的有效性
  if (isNaN(targetDate.getTime())) {
    console.error('输入的日期无效:', date);
    return '';
  }

  // 提取年、月、日信息
  const year = targetDate.getFullYear();
  // 月份要加1，因为getMonth返回的是0 - 11
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function formatDateWithIntl(
  date: Date = new Date(),
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' },
  locale: string = 'zh-CN'
): string {
  return new Intl.DateTimeFormat(locale, options).format(date);
}