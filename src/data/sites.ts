export type BadgeTone = 'emerald' | 'indigo' | 'amber' | 'sky';

export interface SiteItem {
  id: string;
  name: string;
  url: string;
  category: CategoryId;
  badge: string;
  badgeTone: BadgeTone;
  description: string;
}

export type CategoryId =
  | 'official'
  | 'prep'
  | 'material'
  | 'exam'
  | 'classroom'
  | 'ai'
  | 'growth';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
}

export interface SearchEngine {
  id: string;
  label: string;
  placeholder: string;
  buildUrl: (q: string) => string;
}

export const SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'metaso',
    label: '秘塔AI搜索',
    placeholder: '用秘塔 AI 搜索教学设计、政策或学术资料（无广告）...',
    buildUrl: (q) => `https://metaso.cn/?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'smartedu',
    label: '智慧教育',
    placeholder: '在国家中小学智慧教育平台站内检索...',
    buildUrl: (q) => `https://www.bing.com/search?q=${encodeURIComponent(`site:smartedu.cn ${q}`)}`,
  },
  {
    id: 'bing',
    label: '必应',
    placeholder: '必应搜索课件、教案或教学资源...',
    buildUrl: (q) => `https://cn.bing.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'baidu',
    label: '百度',
    placeholder: '百度全网搜索...',
    buildUrl: (q) => `https://www.baidu.com/s?wd=${encodeURIComponent(q)}`,
  },
];

export const CATEGORIES: CategoryMeta[] = [
  { id: 'official', label: '官方教材' },
  { id: 'prep', label: '备课课件' },
  { id: 'material', label: 'PPT与素材' },
  { id: 'exam', label: '试题组卷' },
  { id: 'classroom', label: '课堂仿真' },
  { id: 'ai', label: 'AI 提效' },
  { id: 'growth', label: '教研文献' },
];

export const SITES: SiteItem[] = [
  {
    id: 'smartedu',
    name: '国家中小学智慧教育平台',
    url: 'https://basic.smartedu.cn',
    category: 'official',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '教育部官方总站，电子教材、名师微课、教学设计齐全。',
  },
  {
    id: 'eduyun',
    name: '国家教育资源公共服务平台',
    url: 'https://www.eduyun.cn',
    category: 'official',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '汇集各学段教学设计、课堂实录与多媒体课件资源。',
  },
  {
    id: 'pep',
    name: '人民教育出版社（人教网）',
    url: 'https://www.pep.com.cn',
    category: 'official',
    badge: '官方权威',
    badgeTone: 'indigo',
    description: '最新版人教教材、教师用书及听力音频官方指引。',
  },
  {
    id: 'dzkbw',
    name: '电子课本网',
    url: 'http://www.dzkbw.com',
    category: 'official',
    badge: '免费查阅',
    badgeTone: 'emerald',
    description: '各版本中小学电子课本在线翻阅，备课查页码极快。',
  },
  {
    id: 'jszg',
    name: '中国教师资格网',
    url: 'https://www.jszg.edu.cn',
    category: 'official',
    badge: '官方入口',
    badgeTone: 'indigo',
    description: '教师资格认定、证书查询与政策公告唯一官方入口。',
  },
  {
    id: 'zxxk',
    name: '学科网',
    url: 'https://www.zxxk.com',
    category: 'prep',
    badge: '部分付费',
    badgeTone: 'amber',
    description: 'K12 教案、学案、试卷体量庞大，Word 文档可直接编辑。',
  },
  {
    id: 'jiaoxi',
    name: '教习网',
    url: 'https://www.51jiaoxi.com',
    category: 'prep',
    badge: '部分付费',
    badgeTone: 'amber',
    description: '同步新教材更新速度快，配套 PPT 课件排版较美观。',
  },
  {
    id: 'bakclass',
    name: '贝壳网',
    url: 'https://www.bakclass.com',
    category: 'prep',
    badge: '免费+付费',
    badgeTone: 'amber',
    description: '提供同步备课资源、优课微课与在线虚拟实验室。',
  },
  {
    id: '1kejian',
    name: '第一课件网',
    url: 'http://www.1kejian.com',
    category: 'prep',
    badge: '免费为主',
    badgeTone: 'emerald',
    description: '各学科、各教材版本免费课件、教案与试题打包下载。',
  },
  {
    id: 'cooco',
    name: '备课网',
    url: 'http://bk.cooco.net.cn',
    category: 'prep',
    badge: '免费资源',
    badgeTone: 'emerald',
    description: '覆盖中小学各年级主流教材版本的日常备课资源站。',
  },
  {
    id: 'jyeoo',
    name: '菁优网',
    url: 'https://www.jyeoo.com',
    category: 'exam',
    badge: '部分付费',
    badgeTone: 'amber',
    description: '按知识点和难度智能选题组卷，自带详细答案解析。',
  },
  {
    id: 'examcoo',
    name: '考试酷',
    url: 'https://www.examcoo.com',
    category: 'exam',
    badge: '免费测评',
    badgeTone: 'emerald',
    description: '在线创建班级并发布随堂测验，支持自动批阅与统计。',
  },
  {
    id: 'seewo',
    name: '希沃白板 (Seewo)',
    url: 'https://easinote.seewo.com',
    category: 'classroom',
    badge: '免费软件',
    badgeTone: 'sky',
    description: '一线课堂互动备授课软件，内置学科工具与竞赛小游戏。',
  },
  {
    id: '101ppt',
    name: '101教育PPT',
    url: 'https://ppt.ndhy.com',
    category: 'classroom',
    badge: '免费软件',
    badgeTone: 'sky',
    description: '教师专用 PPT 插件，内置 3D 实验与动态课件素材。',
  },
  {
    id: 'geogebra',
    name: 'GeoGebra 动态数学',
    url: 'https://www.geogebra.org',
    category: 'classroom',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '数学与物理必备的动态几何、函数图像交互演示工具。',
  },
  {
    id: 'phet',
    name: 'PhET 科学仿真实验',
    url: 'https://phet.colorado.edu',
    category: 'classroom',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '理化生交互式虚拟仿真实验，支持中文界面直接投屏。',
  },
  {
    id: 'classtool',
    name: '课堂工具箱 ClassTool',
    url: 'https://classtool.cn',
    category: 'classroom',
    badge: '免登录投屏',
    badgeTone: 'sky',
    description: '网页端大屏辅助工具，含点名、计时、抢答与分组。',
  },
  {
    id: 'kimi',
    name: 'Kimi 智能助手',
    url: 'https://kimi.moonshot.cn',
    category: 'ai',
    badge: '免费长文本',
    badgeTone: 'emerald',
    description: '可上传整本教材或长文档，快速提炼重难点与教学设计。',
  },
  {
    id: 'doubao',
    name: '豆包 AI',
    url: 'https://www.doubao.com',
    category: 'ai',
    badge: '免费使用',
    badgeTone: 'emerald',
    description: '高效辅助撰写教案初稿、随堂练习题与家校沟通文案。',
  },
  {
    id: 'metaso',
    name: '秘塔 AI 搜索',
    url: 'https://metaso.cn',
    category: 'ai',
    badge: '无广告搜索',
    badgeTone: 'sky',
    description: '无广告直达结果的 AI 搜索，查政策文件与文献极快。',
  },
  {
    id: 'canva',
    name: 'Canva 可画',
    url: 'https://www.canva.cn',
    category: 'ai',
    badge: '部分付费',
    badgeTone: 'amber',
    description: '快速制作公开课封面、班级海报、电子奖状与精美课件。',
  },
  {
    id: 'ai910',
    name: 'AI 师辅',
    url: 'https://ai910.cn',
    category: 'ai',
    badge: '教育 AI',
    badgeTone: 'indigo',
    description: '专注于教师场景的一句话生成课件、教学绘图与课堂素材。',
  },
  {
    id: 'icourse163',
    name: '中国大学 MOOC',
    url: 'https://www.icourse163.org',
    category: 'growth',
    badge: '免费慕课',
    badgeTone: 'emerald',
    description: '汇集高校精品课程，适合学科拓展与教师专业素养提升。',
  },
  {
    id: 'open163',
    name: '网易公开课',
    url: 'https://open.163.com',
    category: 'growth',
    badge: '免费公开课',
    badgeTone: 'emerald',
    description: '国内外名校公开课与 TED 演讲，拓展课堂延伸素材。',
  },
  {
    id: 'officeplus',
    name: '微软 OfficePLUS',
    url: 'https://www.officeplus.cn',
    category: 'material',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '微软官方免费模板库，含大量学术汇报、公开课与主题班会 PPT。',
  },
  {
    id: 'ypppt',
    name: '优品 PPT',
    url: 'https://www.ypppt.com',
    category: 'material',
    badge: '免登录下载',
    badgeTone: 'emerald',
    description: '老牌免费 PPT 模板站，设有专门的中小学各学科教师课件分类。',
  },
  {
    id: '1ppt',
    name: '第一 PPT',
    url: 'http://www.1ppt.com',
    category: 'material',
    badge: '免费课件模板',
    badgeTone: 'emerald',
    description: '海量中小学各年级、各学科教学幻灯片模板，免登录直接下载。',
  },
  {
    id: 'pixabay',
    name: 'Pixabay 无版权图库',
    url: 'https://pixabay.com',
    category: 'material',
    badge: '免费商用',
    badgeTone: 'emerald',
    description: '全中文界面，海量水墨古风插画、教学配图与视频，无版权纠纷。',
  },
  {
    id: 'pexels',
    name: 'Pexels 高清素材',
    url: 'https://www.pexels.com',
    category: 'material',
    badge: '免费商用',
    badgeTone: 'emerald',
    description: '高质量自然与人文摄影图库及短视频素材，支持中文搜索。',
  },
  {
    id: 'unsplash',
    name: 'Unsplash 摄影图库',
    url: 'https://unsplash.com',
    category: 'material',
    badge: '免费商用',
    badgeTone: 'emerald',
    description: '高质感艺术摄影背景图库，适合做公开课封面与文学课件配图。',
  },
  {
    id: 'gushiwen',
    name: '古诗文网',
    url: 'https://www.gushiwen.cn',
    category: 'prep',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '覆盖中小学全部古诗文原文、注释、译文、赏析与名家点评。',
  },
  {
    id: 'zdic',
    name: '汉典',
    url: 'https://www.zdic.net',
    category: 'prep',
    badge: '完全免费',
    badgeTone: 'emerald',
    description: '权威汉字、词语、成语、康熙字典与说文解字查询工具。',
  },
  {
    id: 'nobook',
    name: 'NOBOOK 虚拟实验',
    url: 'https://www.nobook.com',
    category: 'classroom',
    badge: '部分付费',
    badgeTone: 'amber',
    description: '中小学物理、化学、生物 H5 仿真实验平台，支持自由组装器材。',
  },
  {
    id: 'judao',
    name: '矩道虚拟实验室',
    url: 'https://www.judaoedu.com',
    category: 'classroom',
    badge: '部分付费',
    badgeTone: 'amber',
    description: '3D/VR 学科探究实验室，覆盖理化生、小学科学与地理。',
  },
  {
    id: 'ilabx',
    name: '实验空间 (国家仿真)',
    url: 'https://www.ilab-x.com',
    category: 'classroom',
    badge: '官方免费',
    badgeTone: 'indigo',
    description: '国家级虚拟仿真实验共享平台，汇集高校高水平 3D/VR 实验课。',
  },
  {
    id: 'wedulab',
    name: 'WeduLab 交互实验室',
    url: 'https://wedulab.com',
    category: 'classroom',
    badge: '学科仿真',
    badgeTone: 'sky',
    description: '轻量化理化生与数学交互式原理演示工具，适合课堂投屏讲解。',
  },
  {
    id: 'ncpssd',
    name: '国家哲学社会科学文献中心',
    url: 'https://www.ncpssd.org',
    category: 'growth',
    badge: '免费论文',
    badgeTone: 'emerald',
    description: '国家级公益学术平台，免费检索与下载教育学及社科期刊论文。',
  },
];
