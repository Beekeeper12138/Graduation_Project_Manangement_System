# 毕业设计管理系统

江苏大学毕业设计（论文）全流程管理系统，支持学生、教师、管理员三种角色协同工作，覆盖从题目申报到成绩归档的完整业务流程。

## 功能概览

### 八阶段全流程覆盖

| 阶段 | 内容 | 学生 | 教师 | 管理员 |
|------|------|------|------|--------|
| 一、题目申报 | 教师出题 / 学生自拟，管理员审核 | 自荐题目 | 申报课题 | 审核题目 |
| 二、选题 | 学生选题志愿，教师确认双选 | 浏览选题 | 确认/拒绝 | 查看结果 |
| 三、任务书 | 教师下达任务书，审核流转 | 查看任务书 | 编写/审核 | 查看管理 |
| 四、开题 | 学生提交开题报告，教师批阅评价 | 提交报告 | 批阅打分 | 组织评价 |
| 五、过程管理 | 学生定期汇报，教师检查填表 | 提交周报 | 检查评分 | 集中检查 |
| 六、论文提交 | 分版本提交，查重检测，教师评分 | 提交论文 | 审阅评分 | 查看管理 |
| 七、答辩 | 安排答辩小组，评阅打分，答辩记录 | 答辩陈述 | 答辩评审 | 安排调度 |
| 八、成绩归档 | 成绩合成发布，论文归档 | 查看成绩 | 录入分数 | 发布归档 |

### 角色差异化视图

三种角色拥有各自独立的导航菜单和页面布局：

- **学生**：我的看板 → 选题大厅 → 任务书 → 开题报告 → 过程汇报 → 论文提交 → 答辩安排 → 成绩查看 → 归档记录
- **教师**：工作看板 → 课题管理 → 任务书 → 开题审阅 → 过程检查 → 论文评阅 → 答辩管理 → 成绩录入 → 归档记录
- **管理员**：管理看板 → 课题审核 → 系统管理 → 过程管理 → 答辩安排 → 成绩发布 → 归档记录 → 通知中心

### 系统管理

- 用户 CRUD（创建、编辑、删除）
- 角色与权限管理
- 系统统计数据概览

### 账户安全

- 用户自主注册（学生/教师）
- JWT Token 认证
- 修改密码
- 登录状态持久化

## 技术栈

### 前端

| 技术 | 用途 |
|------|------|
| React 19 | UI 框架 |
| TypeScript | 类型安全 |
| Vite 6 | 构建工具 |
| Tailwind CSS 4 | 样式系统 |
| React Router 7 | 前端路由 |
| Recharts | 数据可视化 |
| Lucide React | 图标库 |

### 后端

| 技术 | 用途 |
|------|------|
| Express 4 | Web 框架 |
| better-sqlite3 | 数据库（SQLite） |
| jsonwebtoken | JWT 认证 |
| bcryptjs | 密码哈希 |
| multer | 文件上传 |
| cors | 跨域处理 |

### 设计风格

- 非对称布局（flex 比例分配）
- 无传统信息卡片，采用边框/分隔线区分内容区
- 数据优先使用图表展示（饼图、柱状图、面积图、雷达图）
- 动态交互元素（可展开行、Tab 切换、内联表单）

## 项目结构

```
Graduation_Project_Manangement_System/
├── backend/                     # 后端服务
│   ├── middleware/
│   │   └── auth.js              # JWT 认证中间件
│   ├── routes/
│   │   ├── admin.js             # 系统管理（用户CRUD）
│   │   ├── archives.js          # 归档记录
│   │   ├── auth.js              # 登录/注册/改密
│   │   ├── defense.js           # 答辩管理
│   │   ├── grades.js            # 成绩管理
│   │   ├── notifications.js     # 通知消息
│   │   ├── openingReports.js    # 开题报告
│   │   ├── progress.js          # 过程管理
│   │   ├── selections.js        # 选题管理
│   │   ├── statistics.js        # 统计数据
│   │   ├── taskBooks.js         # 任务书
│   │   ├── theses.js            # 论文管理
│   │   ├── topics.js            # 课题管理
│   │   └── upload.js            # 文件上传
│   ├── db.js                    # 数据库初始化与种子数据
│   ├── server.js                # 服务入口
│   └── package.json
├── frontend/                    # 前端应用
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       └── AppLayout.tsx  # 角色自适应布局
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx    # 认证上下文
│   │   ├── lib/
│   │   │   └── utils.ts          # 工具函数
│   │   ├── pages/
│   │   │   ├── AcademicProfile.tsx    # 个人中心/修改密码
│   │   │   ├── AdminPanel.tsx         # 系统管理（用户管理）
│   │   │   ├── ArchiveRecord.tsx      # 归档记录（树图）
│   │   │   ├── DefenseManagement.tsx  # 答辩管理
│   │   │   ├── GradeStatistics.tsx    # 成绩统计
│   │   │   ├── Login.tsx              # 登录/注册/忘记密码
│   │   │   ├── MidtermInspection.tsx  # 中期检查
│   │   │   ├── NotificationCenter.tsx # 通知中心
│   │   │   ├── OpeningReport.tsx      # 开题报告
│   │   │   ├── ProcessManagement.tsx  # 过程管理
│   │   │   ├── StudentDashboard.tsx   # 学生看板
│   │   │   ├── TaskBook.tsx           # 任务书
│   │   │   ├── TeacherDashboard.tsx   # 教师看板
│   │   │   ├── ThesisReview.tsx       # 论文评阅
│   │   │   └── TopicList.tsx          # 选题大厅
│   │   ├── services/
│   │   │   └── api.ts            # API 客户端
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript 类型定义
│   │   ├── App.tsx               # 路由配置
│   │   ├── index.css             # 全局样式 + Tailwind
│   │   └── main.tsx              # 应用入口
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── package.json                 # 根 package.json（concurrently 启动）
└── .gitignore
```

## 数据库设计

12 张核心数据表：

| 表名 | 说明 | 关键字段 |
|------|------|----------|
| users | 用户表 | username, password_hash, role, department |
| topics | 课题表 | title, status(pending/approved/rejected), max_students |
| topic_selections | 选题关系表 | topic_id, student_id, status |
| task_books | 任务书表 | topic_id, content, version, status |
| opening_reports | 开题报告表 | topic_id, content, defense_score |
| progress_reports | 过程汇报表 | week_number, type(weekly/monthly), content |
| theses | 论文表 | version(draft/revision/final), plagiarism_rate |
| thesis_reviews | 论文评阅表 | dimension_scores, comment |
| defense_schedules | 答辩安排表 | time, room, panel_members |
| defense_records | 答辩记录表 | scores, comments |
| grades | 成绩表 | guide_score, review_score, defense_score, total_score |
| notifications | 通知表 | title, content, type, is_read |

## API 接口

共 45 个 RESTful 端点：

### 认证 (3)
- `POST /api/auth/login` — 登录
- `POST /api/auth/register` — 注册
- `PUT /api/auth/change-password` — 修改密码
- `GET /api/auth/me` — 获取当前用户

### 课题 (7)
- `GET /api/topics` — 课题列表（分页/筛选）
- `POST /api/topics` — 创建课题（教师）
- `PUT /api/topics/:id` — 更新课题
- `DELETE /api/topics/:id` — 删除课题
- `PUT /api/topics/:id/review` — 审核课题（管理员）
- `POST /api/topics/:id/select` — 选择课题（学生）

### 选题 (3)
- `GET /api/selections` — 选题列表
- `PUT /api/selections/:id/confirm` — 确认选题（教师）
- `PUT /api/selections/:id/reject` — 拒绝选题（教师）

### 任务书 (3)
- `GET /api/task-books/:topicId` — 获取任务书
- `POST /api/task-books` — 创建任务书（教师）
- `PUT /api/task-books/:id/review` — 审核任务书

### 开题报告 (3)
- `GET /api/opening-reports/:topicId` — 获取开题报告
- `POST /api/opening-reports` — 提交开题报告（学生）
- `PUT /api/opening-reports/:id/feedback` — 审阅反馈（教师）

### 过程管理 (3)
- `GET /api/progress-reports` — 汇报列表
- `POST /api/progress-reports` — 提交汇报（学生）
- `PUT /api/progress-reports/:id/check` — 检查评分（教师）

### 论文 (4)
- `GET /api/theses` — 论文列表
- `POST /api/theses` — 提交论文（学生）
- `PUT /api/theses/:id/score` — 教师评分
- `POST /api/theses/:id/review` — 评阅

### 答辩 (4)
- `GET /api/defense/schedules` — 答辩安排
- `POST /api/defense/schedules` — 创建安排（管理员）
- `PUT /api/defense/schedules/:id` — 更新安排
- `POST /api/defense/records` — 录入答辩记录

### 成绩 (3)
- `GET /api/grades` — 成绩列表
- `POST /api/grades` — 录入成绩（教师）
- `PUT /api/grades/:id/publish` — 发布成绩（管理员）

### 通知 (2)
- `GET /api/notifications` — 通知列表
- `PUT /api/notifications/:id/read` — 标记已读

### 归档 (2)
- `GET /api/archives` — 归档列表
- `POST /api/archives` — 提交归档

### 统计 (2)
- `GET /api/statistics/dashboard` — 看板数据
- `GET /api/statistics/grades` — 成绩统计

### 系统管理 (5)
- `GET /api/admin/users` — 用户列表
- `POST /api/admin/users` — 创建用户
- `PUT /api/admin/users/:id` — 编辑用户
- `DELETE /api/admin/users/:id` — 删除用户
- `GET /api/admin/stats` — 系统统计

### 文件上传 (1)
- `POST /api/upload` — 文件上传

## 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装依赖

```bash
# 安装根目录依赖（concurrently）
npm install

# 安装前后端依赖
npm run install:all
```

### 启动开发环境

```bash
# 同时启动前端和后端
npm run dev
```

- 前端：http://localhost:5173
- 后端：http://localhost:3001

也可单独启动：

```bash
npm run dev:backend   # 仅后端
npm run dev:frontend  # 仅前端
```

### 生产构建

```bash
# 构建前端
cd frontend && npm run build

# 构建产物在 frontend/dist/
# 部署时将 dist/ 配置为静态资源目录，
# 后端 server.js 通过 Express 提供服务
```

### 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 教师 | wang | 123456 |
| 学生 | student1 | 123456 |

其他种子数据用户：`student2` / `student3`（学生），`zhang` / `li` / `chen`（教师），`dept_head1`（系负责人）。

## 设计理念

- **非对称布局**：左右栏使用 flex 比例分配（如 5:2、3:2），打破传统对称栅格
- **无卡片设计**：使用分隔线（border）、边框替代传统卡片容器
- **图表优先**：饼图展示状态分布、柱状图展示方向统计、面积图展示成绩分布、雷达图展示论文评阅维度、树图展示归档数据
- **动态交互**：可展开行、内联表单、Tab 切换、悬停状态变化
- **中文优先**：使用 `Microsoft YaHei`、`STSong`、`SimSun` 等中文字体，避免 Google Fonts CDN 不可访问问题

## License

MIT
