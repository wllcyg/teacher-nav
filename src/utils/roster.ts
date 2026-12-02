export const ROSTER_KEY = 'teacher_nav_roster_v1';
export const CLASSES_KEY = 'teacher_nav_classes_v1';
export const ACTIVE_CLASS_KEY = 'teacher_nav_active_class_v1';

export interface StudentRecord {
  id?: number;
  name: string;
  studentNo?: string;
  note?: string;
}

export interface ClassRoster {
  id: string;
  dbId?: number;
  name: string;
  students: string[];
  studentDetails?: StudentRecord[];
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

/** 解析 CSV / TXT 或表格粘贴文本，支持提取姓名与可选学号 */
export function parseImportContent(text: string): StudentRecord[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  // 若只有一行且包含多个逗号/顿号/空格，按纯姓名分隔解析
  if (lines.length === 1 && /[,，、\t\s]/.test(lines[0])) {
    return parseRosterText(lines[0]).map((name) => ({ name, studentNo: '', note: '' }));
  }

  const records: StudentRecord[] = [];
  const seen = new Set<string>();

  lines.forEach((line, idx) => {
    const parts = line.split(/[,\t，]+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) return;

    // 跳过常见 CSV 表头
    if (idx === 0 && parts.some((p) => /^(姓名|名字|学生姓名|name|学号|序号)$/i.test(p))) {
      return;
    }

    let name = '';
    let studentNo = '';

    if (parts.length === 1) {
      name = parts[0];
    } else if (/^\d+$/.test(parts[0]) && !/^\d+$/.test(parts[1])) {
      studentNo = parts[0];
      name = parts[1];
    } else {
      name = parts[0];
      if (/^\d+$/.test(parts[1])) studentNo = parts[1];
    }

    if (name && !seen.has(name)) {
      seen.add(name);
      records.push({ name, studentNo, note: '' });
    }
  });

  return records;
}

export function getStudentDetails(cls: ClassRoster): StudentRecord[] {
  if (cls.studentDetails && cls.studentDetails.length === cls.students.length) {
    return cls.studentDetails;
  }
  return cls.students.map((name) => ({ name, studentNo: '', note: '' }));
}

export function syncDetailsToStudents(cls: ClassRoster, details: StudentRecord[]): void {
  cls.studentDetails = details;
  cls.students = details.map((d) => d.name);
  cls.remaining = cls.remaining.filter((name) => cls.students.includes(name));
  if (cls.remaining.length === 0 && cls.students.length > 0) {
    cls.remaining = [...cls.students];
  }
}

export function loadClasses(): ClassRoster[] {
  try {
    const raw = localStorage.getItem(CLASSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    const legacy = localStorage.getItem(ROSTER_KEY);
    const students = legacy ? JSON.parse(legacy) : [...DEFAULT_ROSTER];
    const valid = Array.isArray(students) && students.length > 0 ? students : [...DEFAULT_ROSTER];
    return [
      {
        id: 'default-class',
        name: '示例班级',
        students: valid,
        studentDetails: valid.map((name: string) => ({ name, studentNo: '', note: '' })),
        remaining: [...valid],
      },
    ];
  } catch {
    return [
      {
        id: 'default-class',
        name: '示例班级',
        students: [...DEFAULT_ROSTER],
        studentDetails: DEFAULT_ROSTER.map((name) => ({ name, studentNo: '', note: '' })),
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
