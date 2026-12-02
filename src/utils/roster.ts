export const ROSTER_KEY = 'teacher_nav_roster_v1';
export const CLASSES_KEY = 'teacher_nav_classes_v1';
export const ACTIVE_CLASS_KEY = 'teacher_nav_active_class_v1';

export interface ClassRoster {
  id: string;
  name: string;
  students: string[];
  remaining: string[];
}

export const DEFAULT_ROSTER = [
  '林子涵', '陈宇轩', '张若曦', '李泽宇', '王梓萱',
  '刘浩然', '赵思琪', '周俊杰', '吴雨桐', '郑子墨',
  '孙语嫣', '马晨阳', '胡心怡', '郭嘉豪', '何欣妍',
];

export function parseRosterText(text: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  const items = text
    .split(/[\r\n,，、\t\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  for (const name of items) {
    if (!seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}

export function loadClasses(): ClassRoster[] {
  try {
    const raw = localStorage.getItem(CLASSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    // 兼容旧版单名单数据
    const legacy = localStorage.getItem(ROSTER_KEY);
    const students = legacy ? JSON.parse(legacy) : [...DEFAULT_ROSTER];
    const valid = Array.isArray(students) && students.length > 0 ? students : [...DEFAULT_ROSTER];
    return [
      {
        id: 'default-class',
        name: '示例班级',
        students: valid,
        remaining: [...valid],
      },
    ];
  } catch {
    return [
      {
        id: 'default-class',
        name: '示例班级',
        students: [...DEFAULT_ROSTER],
        remaining: [...DEFAULT_ROSTER],
      },
    ];
  }
}

export function saveClasses(classes: ClassRoster[], activeId: string): void {
  localStorage.setItem(CLASSES_KEY, JSON.stringify(classes));
  localStorage.setItem(ACTIVE_CLASS_KEY, activeId);
  const current = classes.find((c) => c.id === activeId) || classes[0];
  if (current) {
    localStorage.setItem(ROSTER_KEY, JSON.stringify(current.students));
  }
}

export function getActiveClassId(classes: ClassRoster[]): string {
  const saved = localStorage.getItem(ACTIVE_CLASS_KEY);
  if (saved && classes.some((c) => c.id === saved)) return saved;
  return classes[0]?.id || 'default-class';
}

export function loadRoster(): string[] {
  const classes = loadClasses();
  const activeId = getActiveClassId(classes);
  const current = classes.find((c) => c.id === activeId) || classes[0];
  return current?.students?.length ? [...current.students] : [...DEFAULT_ROSTER];
}
