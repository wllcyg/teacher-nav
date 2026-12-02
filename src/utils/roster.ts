export const ROSTER_KEY = 'teacher_nav_roster_v1';

export const DEFAULT_ROSTER = [
  '林子涵', '陈宇轩', '张若曦', '李泽宇', '王梓萱',
  '刘浩然', '赵思琪', '周俊杰', '吴雨桐', '郑子墨',
  '孙语嫣', '马晨阳', '胡心怡', '郭嘉豪', '何欣妍',
];

export function loadRoster(): string[] {
  try {
    const raw = localStorage.getItem(ROSTER_KEY);
    if (!raw) return [...DEFAULT_ROSTER];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_ROSTER];
  } catch {
    return [...DEFAULT_ROSTER];
  }
}

export function parseRosterText(text: string): string[] {
  return text
    .split(/[\n,，、\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function saveRoster(names: string[]): void {
  localStorage.setItem(ROSTER_KEY, JSON.stringify(names));
}
