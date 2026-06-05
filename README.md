# 毕业设计管理系统

江苏大学毕业设计（论文）全流程管理系统，支持学生、教师、管理员、专业负责人、教学秘书、系负责人、教学院长七种角色协同工作，覆盖从题目申报到成绩归档的完整业务流程。

## 功能概览

### 八阶段全流程覆盖

| 阶段 | 内容 | 学生 | 教师 | 专业负责人 | 管理员 |
|------|------|------|------|-----------|--------|
| 一、题目申报 | 教师出题 / 学生自拟，专业负责人审核 | 自荐题目 | 申报课题 | 审核题目 | 查看管理 |
| 二、选题 | 学生选题志愿，教师确认双选 | 浏览/选择 | 确认/拒绝 | 查看结果 | 查看管理 |
| 三、任务书 | 教师下达任务书，审核流转 | 查看任务书 | 编写/审核 | 查看管理 | 查看管理 |
| 四、外文翻译 | 学生提交外文翻译，教师审核 | 提交翻译 | 审核翻译 | 查看统计 | 查看统计 |
| 五、开题 | 学生提交开题报告，教师批阅评价 | 提交报告 | 批阅打分 | 组织评价 | 组织评价 |
| 六、过程管理 | 学生定期汇报，教师检查填表 | 提交周报 | 检查评分 | 集中检查 | 集中检查 |
| 七、论文提交 | 分版本提交，查重检测，教师评分 | 提交论文 | 审阅评分 | 查看管理 | 查看管理 |
| 八、答辩 | 安排答辩小组，评阅打分，答辩记录 | 答辩陈述 | 答辩评审 | 安排调度 | 安排调度 |
| 九、成绩归档 | 成绩合成发布，论文归档 | 查看成绩 | 录入分数 | 发布归档 | 发布归档 |

### 角色差异化视图

七种角色拥有各自独立的导航菜单和页面布局：

- **学生**：我的看板 → 选题大厅 → 任务书 → 外文翻译 → 开题报告 → 过程汇报 → 论文提交 → 答辩安排 → 成绩查看 → 归档记录
- **教师**：工作看板 → 课题管理 → 任务书 → 外文翻译 → 开题审阅 → 过程检查 → 论文评阅 → 答辩管理 → 成绩录入 → 归档记录
- **专业负责人**：专业全景 → 课题审核 → 任务书管理 → 过程评价 → 论文评阅 → 答辩管理 → 进度监控 → 材料归档
- **教学秘书**：全院监控 → 账号权限 → 时间节点 → 课题审核 → 通知中心
- **系负责人**：系部管理 → 课题审核 → 人员管理 → 统计分析
- **教学院长**：全院管理 → 统计报表 → 决策支持
- **管理员**：管理看板 → 系统管理 → 用户管理 → 统计数据 → 通知中心

### 核心功能模块

#### 1. 课题管理
- 教师申报课题（支持工程实践、理论研究、系统开发等类型）
- 学生自拟课题
- 专业负责人/管理员审核课题（通过/驳回）
- 学生自主选题（支持多志愿选择）
- 教师确认/拒绝学生选题申请
- 学生取消选题（未确认状态）

#### 2. 外文翻译管理
- 学生提交外文翻译（原文标题、源语言、翻译内容）
- 教师审核学生翻译（通过/驳回，填写反馈意见）
- 翻译状态管理（草稿、已提交、审核中、已通过、已驳回）
- 权限控制：
  - 学生只能看到自己的翻译记录
  - 教师只能看到自己指导学生的翻译记录
  - 专业负责人/管理员可以看到所有学生的翻译记录
- 统计卡片显示各状态翻译数量

#### 3. 任务书管理
- 教师编写任务书
- 专业负责人审核任务书
- 学生查看任务书

#### 4. 开题报告管理
- 学生提交开题报告
- 教师批阅开题报告
- 专业负责人组织开题评价

#### 5. 过程管理
- 学生提交周报/月报
- 教师检查评分
- 专业负责人集中检查

#### 6. 论文管理
- 学生分版本提交论文（初稿、修改稿、终稿）
- 查重检测
- 教师审阅评分
- 论文评阅（多维度评分）

#### 7. 答辩管理
- 答辩分组安排
- 答辩时间地点安排
- 答辩记录录入
- 答辩成绩统计

#### 8. 成绩管理
- 成绩录入（指导教师评分、评阅教师评分、答辩评分）
- 成绩合成
- 成绩发布
- 成绩统计图表

#### 9. 归档管理
- 论文归档
- 材料归档
- 归档记录查询

#### 10. 系统管理
- 用户 CRUD（创建、编辑、删除）
- 角色与权限管理
- 系统统计数据概览
- 通知消息管理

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
│   │   └── topics.js            # 课题管理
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
│   │   │   ├── AcademicProfile.tsx      # 个人中心/修改密码
│   │   │   ├── AdminPanel.tsx           # 系统管理（用户管理）
│   │   │   ├── ArchiveRecord.tsx        # 归档记录（树图）
│   │   │   ├── DefenseManagement.tsx    # 答辩管理
│   │   │   ├── ForeignTranslation.tsx   # 外文翻译管理
│   │   │   ├── GradeStatistics.tsx      # 成绩统计
│   │   │   ├── Login.tsx                # 登录/注册/忘记密码
│   │   │   ├── MajorLeaderPanel.tsx     # 专业负责人工作台
│   │   │   ├── MidtermInspection.tsx    # 中期检查
│   │   │   ├── NotificationCenter.tsx   # 通知中心
│   │   │   ├── OpeningReport.tsx        # 开题报告
│   │   │   ├── ProcessManagement.tsx    # 过程管理
│   │   │   ├── StudentDashboard.tsx     # 学生看板
│   │   │   ├── TeachingSecretaryPanel.tsx # 教学秘书工作台
│   │   │   ├── TaskBook.tsx             # 任务书
│   │   │   ├── TeacherDashboard.tsx     # 教师看板
│   │   │   ├── ThesisReview.tsx         # 论文评阅
│   │   │   └── TopicList.tsx            # 选题大厅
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

### 认证 (4)
- `POST /api/auth/login` — 登录
- `POST /api/auth/register` — 注册
- `PUT /api/auth/change-password` — 修改密码
- `GET /api/auth/me` — 获取当前用户

### 课题 (7)
- `GET /api/topics` — 课题列表（分页/筛选）
- `POST /api/topics` — 创建课题（教师）
- `PUT /api/topics/:id` — 更新课题
- `DELETE /api/topics/:id` — 删除课题
- `PUT /api/topics/:id/review` — 审核课题（管理员/专业负责人/教学秘书）
- `POST /api/topics/:id/select` — 选择课题（学生）

### 选题 (4)
- `GET /api/selections` — 选题列表
- `PUT /api/selections/:id/confirm` — 确认选题（教师）
- `PUT /api/selections/:id/reject` — 拒绝选题（教师）
- `DELETE /api/selections/:id` — 取消选题（学生）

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
| 系负责人 | dept_head | 123456 |
| 教学秘书 | secretary | 123456 |
| 教学院长 | dean | 123456 |
| 专业负责人 | major | 123456 |
| 教师 | wang | 123456 |
| 学生 | student1 | 123456 |

其他种子数据用户：`student2` / `student3` / `student4` / `student5` / `student6`（学生），`zhang` / `li` / `chen`（教师）。

## 权限说明

### 课题审核权限
- 管理员（admin）
- 系负责人（dept_head）
- 教学秘书（teaching_secretary）
- 专业负责人（major_leader）

### 外文翻译查看权限
- **学生**：只能看到自己的翻译记录
- **教师**：只能看到自己指导学生的翻译记录
- **专业负责人/管理员**：可以看到所有学生的翻译记录

### 选题权限
- **学生**：可以浏览所有课题，选择课题，取消未确认的选题
- **教师**：可以申报课题，确认/拒绝学生的选题申请
- **管理员/专业负责人**：可以审核课题，查看所有选题情况

## 设计理念

- **非对称布局**：左右栏使用 flex 比例分配（如 5:2、3:2），打破传统对称栅格
- **无卡片设计**：使用分隔线（border）、边框替代传统卡片容器
- **图表优先**：饼图展示状态分布、柱状图展示方向统计、面积图展示成绩分布、雷达图展示论文评阅维度、树图展示归档数据
- **动态交互**：可展开行、内联表单、Tab 切换、悬停状态变化
- **中文优先**：使用 `Microsoft YaHei`、`STSong`、`SimSun` 等中文字体，避免 Google Fonts CDN 不可访问问题
- **角色自适应**：根据用户角色动态显示不同的导航菜单和页面布局

## License

MIT