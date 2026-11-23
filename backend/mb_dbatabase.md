# 数据库 SQL 记录

> 记录格式：按执行顺序追加 SQL 语句（含建库、建表、测试数据），**要求仅凭本文件即可在新机器上完整重建数据库**。
> 执行方式：把本文件内容粘贴到 MySQL 命令行或 Navicat / DBeaver 等工具的查询窗口，选中全部执行。

---

## 2026-11-19 15:00 | 建库 + 三张表 + 测试数据

**前置条件**：已使用 root 账号登录 MySQL，密码见 `backend/.env` 中的 `DB_PASSWORD`。

### 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS `mb_grade_system`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `mb_grade_system`;
```

### 2. 学生表

```sql
CREATE TABLE IF NOT EXISTS mb_student (
  mb_id          INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  mb_student_no  VARCHAR(20)  NOT NULL COMMENT '学号',
  mb_name        VARCHAR(32)  NOT NULL COMMENT '姓名',
  mb_gender      TINYINT      NOT NULL DEFAULT 1 COMMENT '性别 1-男 2-女',
  mb_class_name  VARCHAR(32)  NOT NULL COMMENT '班级',
  mb_major       VARCHAR(64)  NOT NULL COMMENT '专业',
  mb_enroll_date DATE         NOT NULL COMMENT '入学日期',
  mb_create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (mb_id),
  UNIQUE KEY uk_mb_student_no (mb_student_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学生表';
```

### 3. 课程表

```sql
CREATE TABLE IF NOT EXISTS mb_course (
  mb_id          INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  mb_course_no   VARCHAR(20)  NOT NULL COMMENT '课程编号',
  mb_course_name VARCHAR(64)  NOT NULL COMMENT '课程名称',
  mb_credit      DECIMAL(3,1) NOT NULL COMMENT '学分',
  mb_hours       INT UNSIGNED NOT NULL COMMENT '学时',
  mb_teacher     VARCHAR(32)  NOT NULL COMMENT '授课教师',
  mb_create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (mb_id),
  UNIQUE KEY uk_mb_course_no (mb_course_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程表';
```

### 4. 成绩表

```sql
CREATE TABLE IF NOT EXISTS mb_score (
  mb_id          INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  mb_student_id  INT UNSIGNED NOT NULL COMMENT '学生 id',
  mb_course_id   INT UNSIGNED NOT NULL COMMENT '课程 id',
  mb_score       DECIMAL(5,2) NOT NULL COMMENT '分数 0-100',
  mb_exam_date   DATE         NOT NULL COMMENT '考试日期',
  mb_create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (mb_id),
  UNIQUE KEY uk_mb_stu_course (mb_student_id, mb_course_id),
  CONSTRAINT fk_mb_score_student FOREIGN KEY (mb_student_id) REFERENCES mb_student(mb_id),
  CONSTRAINT fk_mb_score_course  FOREIGN KEY (mb_course_id)  REFERENCES mb_course(mb_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='成绩表';
```

### 5. 插入学生数据（9 条）

```sql
INSERT INTO mb_student (mb_student_no, mb_name, mb_gender, mb_class_name, mb_major, mb_enroll_date) VALUES
  ('2023010101', '李明',   1, '软工2301', '软件工程',       '2023-09-01'),
  ('2023010102', '王晓雯', 2, '软工2301', '软件工程',       '2023-09-01'),
  ('2023010103', '张伟',   1, '软工2301', '软件工程',       '2023-09-01'),
  ('2023010104', '赵雨晴', 2, '软工2302', '软件工程',       '2023-09-01'),
  ('2023010105', '刘宇航', 1, '软工2302', '软件工程',       '2023-09-01'),
  ('2023020101', '陈一凡', 2, '计科2301', '计算机科学与技术','2023-09-01'),
  ('2023020102', '周子轩', 1, '计科2301', '计算机科学与技术','2023-09-01'),
  ('2023020103', '孙若溪', 2, '计科2302', '计算机科学与技术','2023-09-01'),
  ('2023030101', '吴昊',   1, '数据2301', '数据科学与大数据','2023-09-01');
```

### 6. 插入课程数据（9 条）

```sql
INSERT INTO mb_course (mb_course_no, mb_course_name, mb_credit, mb_hours, mb_teacher) VALUES
  ('CS101', '高等数学（上）', 5.0, 80, '王建国'),
  ('CS102', '大学英语',     4.0, 64, 'Linda'),
  ('CS103', '线性代数',     3.0, 48, '张明华'),
  ('CS201', 'C 语言程序设计',3.5, 56, '李建军'),
  ('CS202', '数据结构',     4.0, 64, '赵鹏飞'),
  ('CS203', '计算机组成原理',3.5, 56, '孙海涛'),
  ('CS301', '操作系统',     4.0, 64, '周志强'),
  ('CS302', '数据库原理',   3.5, 56, '吴雅琴'),
  ('CS303', '计算机网络',   3.5, 56, '郑博文');
```

### 7. 插入成绩数据（27 条，每个学生 3 门课）

```sql
INSERT INTO mb_score (mb_student_id, mb_course_id, mb_score, mb_exam_date) VALUES
  (1, 1, 85.5, '2024-01-12'),  (1, 2, 78.0, '2024-01-15'),  (1, 4, 91.0, '2024-06-20'),
  (2, 1, 92.0, '2024-01-12'),  (2, 2, 88.5, '2024-01-15'),  (2, 5, 86.0, '2024-06-22'),
  (3, 1, 68.0, '2024-01-12'),  (3, 3, 72.5, '2024-01-18'),  (3, 4, 75.0, '2024-06-20'),
  (4, 2, 90.0, '2024-01-15'),  (4, 5, 94.5, '2024-06-22'),  (4, 6, 82.0, '2024-06-25'),
  (5, 4, 88.0, '2024-06-20'),  (5, 6, 79.5, '2024-06-25'),  (5, 7, 83.0, '2024-06-28'),
  (6, 1, 95.0, '2024-01-12'),  (6, 3, 90.5, '2024-01-18'),  (6, 8, 87.0, '2024-06-30'),
  (7, 3, 76.0, '2024-01-18'),  (7, 5, 70.5, '2024-06-22'),  (7, 9, 81.0, '2024-07-02'),
  (8, 2, 84.0, '2024-01-15'),  (8, 8, 92.5, '2024-06-30'),  (8, 9, 89.0, '2024-07-02'),
  (9, 1, 77.5, '2024-01-12'),  (9, 5, 80.0, '2024-06-22'),  (9, 7, 74.0, '2024-06-28');
```

---

## 2026-11-19 15:10 | 科技新闻表 mb_news + 10 条测试数据

### 8. 科技新闻表

```sql
USE `mb_grade_system`;

CREATE TABLE IF NOT EXISTS mb_news (
  mb_id            INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  mb_title         VARCHAR(120) NOT NULL COMMENT '新闻标题',
  mb_summary       VARCHAR(255) NOT NULL COMMENT '新闻摘要',
  mb_content       MEDIUMTEXT   NOT NULL COMMENT '新闻正文',
  mb_source        VARCHAR(64)  NOT NULL COMMENT '新闻来源',
  mb_category      VARCHAR(32)  NOT NULL DEFAULT '科技' COMMENT '分类',
  mb_author        VARCHAR(32)  DEFAULT NULL COMMENT '作者',
  mb_publish_time  DATETIME     NOT NULL COMMENT '发布时间',
  mb_create_time   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  PRIMARY KEY (mb_id),
  KEY idx_mb_publish_time (mb_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科技新闻表';
```

### 9. 插入科技新闻数据（10 条）

```sql
INSERT INTO mb_news (mb_title, mb_summary, mb_content, mb_source, mb_category, mb_author, mb_publish_time) VALUES
  (
    '国产大模型 DeepSeek-V4 在多项基准测试中超越 GPT-4o',
    '国产开源大模型 DeepSeek-V4 发布，在推理、代码、数学等多项权威基准测试中全面超越 GPT-4o，开源社区反响热烈。',
    'DeepSeek 团队于 2026 年 11 月发布新一代旗舰模型 DeepSeek-V4，参数量约 670B，采用稀疏激活架构。在 HumanEval、MATH、GPQA 等十项主流基准中，V4 有七项超越 GPT-4o，综合能力跻身全球第一梯队。官方同时宣布 V4 将完全开源，允许商用，这将极大推动国内 AI 应用生态的发展。',
    '36氪', '人工智能', '张伟', '2026-11-15 09:30:00'
  ),
  (
    '嫦娥七号成功着陆月球南极 传回首份阴影区影像',
    '中国探月工程嫦娥七号探测器成功着陆月球南极艾特肯盆地阴影区，传回了人类历史上首份月壤阴影区高分辨率影像。',
    '11 月 12 日凌晨 2 时 14 分，嫦娥七号着陆器携月球车"玉兔三号"在月球南极阴影区成功软着陆。随后"玉兔三号"下驶至月面，利用搭载的红外光谱仪和质谱仪对永久阴影区水冰含量开展原位探测。国家航天局表示，嫦娥七号任务圆满成功，为后续月球科研站建设奠定了关键基础。',
    '科技日报', '航天科技', '赵雨晴', '2026-11-12 08:05:00'
  ),
  (
    '全球首条高温超导磁悬浮线路在成都投入商业运营',
    '设计时速 650km/h 的高温超导磁悬浮商业示范线在成都正式开通，标志着我国在高速交通领域达到世界领先水平。',
    '该线路连接成都天府国际机场与资阳，全长 120km，采用西南交通大学自主研发的第二代高温超导带材，悬浮高度 15mm，牵引功率比同轮轨高铁提升 40% 以上。全程运行时间仅 22 分钟，票价约为民航机票的三分之一。项目总投资 320 亿元，预计年客流量超 1200 万人次。',
    '界面新闻', '轨道交通', '李明', '2026-11-10 14:20:00'
  ),
  (
    '华为发布麒麟 9020 处理器：3nm 制程，AI 算力提升 3 倍',
    '华为海思发布新一代旗舰手机处理器麒麟 9020，采用台积电 3nm 工艺，NPU AI 算力较上代提升 3 倍。',
    '麒麟 9020 采用 12 核异构 CPU 架构，其中 1 颗超大核主频达 4.2GHz，GPU 升级至 Maleoon 910。最引人注目的是自研 DaVinci NPU 4.0，INT8 算力达 80 TOPS，支持 70B 参数大模型在端侧流畅运行。搭载该芯片的 Mate 70 系列预计下月开售。',
    'IT 之家', '芯片', '王晓雯', '2026-11-08 19:00:00'
  ),
  (
    '苹果确认 2027 年推出首款 Apple Car，合作方为宁德时代',
    '苹果公司在财报电话会上首次公开确认 Apple Car 将于 2027 年正式发布，电池供应商锁定宁德时代。',
    '苹果 CEO Tim Cook 在最新财报会上透露，Apple Car 项目团队已扩充至 1200 人，首款车型定位高端智能电动车，售价约 12 万美元起。核心卖点包括全场景 CarPlay 车机系统、L4 级自动驾驶能力以及 1200km 超长续航。宁德时代将独家供应其 4680 结构电池。',
    '新浪科技', '智能汽车', '陈一凡', '2026-11-05 22:30:00'
  ),
  (
    '中国量子计算机"祖冲之三号"实现 1024 比特超导计算',
    '中科院量子信息与量子科技创新研究院宣布，"祖冲之三号"量子计算机成功实现 1024 比特超导量子计算，再次刷新世界纪录。',
    '研究团队在《自然·物理》杂志发表论文称，祖冲之三号采用全新的三维量子比特堆叠架构，使量子比特密度提升了 6 倍。在随机线路采样任务中，该机器 0.3 秒完成的计算，当前最快的经典超算需要 20 万年。这意味着量子计算的实用化进程比预期提前了 3-5 年。',
    '澎湃新闻', '量子科技', '周子轩', '2026-11-03 10:15:00'
  ),
  (
    '字节跳动豆包大模型通过工信部可信 AI 评估',
    '国内首个通过工信部"可信大模型"标准评估的通用大模型诞生，为后续行业应用准入打通道路。',
    '工信部人工智能产业发展联盟今日公布首批通过"可信大模型"标准评估的产品名单，字节跳动豆包大模型位列第一。评估内容覆盖数据来源合规性、模型可解释性、安全护栏、偏见检测等 128 项指标。据悉，通过评估的大模型将获得金融、医疗、教育等行业的优先准入资质。',
    '经济观察报', '人工智能', '孙若溪', '2026-10-30 16:40:00'
  ),
  (
    'SpaceX 星舰第 15 次试飞成功完成 6 小时轨道飞行',
    'SpaceX 星舰在第 15 次综合试飞中首次实现完整轨道飞行并成功回收一级和二级，标志着可重复使用重型运载火箭技术成熟。',
    '本次试飞从德州博卡奇卡发射场升空，一级助推器升空后 7 分钟内精准返场并被机械臂空中捕获，二级飞船则进入近地轨道飞行 6 小时，绕地一周后在印度洋精确溅落。整个任务 100% 成功。马斯克在直播中表示，2027 年将启动载人绕月任务。',
    '观察者网', '商业航天', '吴昊', '2026-10-28 23:55:00'
  ),
  (
    '宁德时代发布 2027 电池：能量密度突破 500Wh/kg',
    '宁德时代发布新一代凝聚态电池"2027"，能量密度突破 500Wh/kg，循环寿命达到 2000 次。',
    '在全球动力电池创新大会上，宁德时代董事长曾毓群展示了名为"2027"的凝聚态电池样品。该电池采用硅碳负极+富锂锰基正极+固态电解质的混合方案，单体能量密度达 512Wh/kg，装车后可实现单充电续航超 1000 公里。预计 2027 年下半年量产装车。',
    '财新网', '新能源', '刘宇航', '2026-10-25 11:30:00'
  ),
  (
    'Meta 开源 Llama 4：4050 亿参数，免费商用',
    'Meta 发布开源大模型 Llama 4，最大参数量 405B，所有规模全部免费商用，直接对标 GPT-5。',
    'Meta AI 实验室发布 Llama 4 系列，包含 7B、70B、405B 三个规模。官方数据显示 405B 版本在 MMLU 上达到 93.2 分，超过了 GPT-5 的 92.8。模型权重、训练配方、推理代码全部以 MIT 协议开源。这一动作预计将彻底重塑全球开源大模型的竞争格局。',
    'InfoQ', '人工智能', '吴昊', '2026-10-20 15:00:00'
  );
```

---

## 2026-11-19 15:20 | 图文表 mb_article + 10 条图文数据（网络图片）

### 10. 图文表

```sql
USE `mb_grade_system`;

CREATE TABLE IF NOT EXISTS mb_article (
  mb_id           INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  mb_title        VARCHAR(120) NOT NULL COMMENT '标题',
  mb_summary      VARCHAR(255) NOT NULL COMMENT '摘要',
  mb_content      MEDIUMTEXT   NOT NULL COMMENT '正文',
  mb_image_url    VARCHAR(500) NOT NULL COMMENT '封面图片 URL（网络图片）',
  mb_tag          VARCHAR(32)  NOT NULL DEFAULT '推荐' COMMENT '标签',
  mb_author       VARCHAR(32)  DEFAULT NULL COMMENT '作者',
  mb_view_count   INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  mb_publish_time DATETIME     NOT NULL COMMENT '发布时间',
  mb_create_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '入库时间',
  PRIMARY KEY (mb_id),
  KEY idx_mb_publish_time (mb_publish_time),
  KEY idx_mb_tag (mb_tag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图文表';
```

### 11. 插入图文数据（10 条，图片使用网络图片生成服务）

```sql
INSERT INTO mb_article (mb_title, mb_summary, mb_content, mb_image_url, mb_tag, mb_author, mb_view_count, mb_publish_time) VALUES
  (
    '高等数学期末冲刺：这 5 类题型必考',
    '高等数学期末考试临近，本文梳理极限、导数、积分、级数、微分方程五大高频考点，附典型例题与解题思路。',
    '高数上学期期末通常覆盖极限与连续、导数与微分、中值定理、不定积分、定积分、定积分应用六大章节。本文选取 12 道历年真题进行归类解析，并配套一份 3 小时冲刺模拟卷（含答案），建议在考前 3 天独立完成，对照错题逐一补漏。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E9%AB%98%E7%AD%89%E6%95%B0%E5%AD%A6%20%E5%85%AC%E5%BC%8F%E9%BB%91%E6%9D%BF%20%E6%95%99%E5%AE%A4%20%E8%93%9D%E8%89%B2%E8%B0%83%20%E5%AD%A6%E6%9C%AF%E9%A3%8E&image_size=landscape_4_3',
    '学习方法', '王建国', 1286, '2026-11-18 10:00:00'
  ),
  (
    'Python 数据分析入门：Pandas 常用技巧 20 则',
    '从 CSV 读取到 groupby 聚合，20 个 Pandas 实战技巧让你数据处理效率翻倍。',
    'Pandas 是 Python 数据分析的核心库。本文从读取 CSV/Excel、缺失值处理、类型转换、条件筛选、groupby 分组聚合、透视表、时间序列处理、多表合并等维度，精选 20 个高频使用场景，每个技巧配一段可直接运行的代码和真实数据示例。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Python%20%E4%BB%A3%E7%A0%81%20%E7%AC%94%E8%AE%B0%E6%9C%AC%E7%94%B5%E8%84%91%20%E6%95%B0%E6%8D%AE%E5%88%86%E6%9E%90%E7%95%8C%E9%9D%A2%20%E6%B7%B1%E8%89%B2%E7%A7%91%E6%8A%80%E9%A3%8E&image_size=landscape_4_3',
    '编程', '李建军', 2415, '2026-11-17 16:30:00'
  ),
  (
    '线性代数太难？一张思维导图带你串起全书',
    '行列式、矩阵、向量空间、特征值——一张图搞定线性代数全部知识点的关联与考点。',
    '很多同学觉得线代零散难记，其实整本教材围绕「线性变换」一个核心概念展开。本文先给出一张覆盖八大章节的思维导图，再按「定义—定理—典型题型—考研真题」四步走，把每年必考的 18 个考点一一突破。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%80%9D%E7%BB%B4%E5%AF%BC%E5%9B%BE%20%E6%95%B0%E5%AD%A6%E5%85%AC%E5%BC%8F%20%E7%BD%91%E7%8A%B6%E7%BB%93%E6%9E%84%20%E6%9A%96%E8%89%B2%20%E5%AD%A6%E6%9C%AF&image_size=landscape_4_3',
    '学习方法', '张明华', 982, '2026-11-15 09:10:00'
  ),
  (
    'C 语言指针其实不难：图解 10 种常见用法',
    '指针是 C 语言的灵魂，也是初学者的噩梦。本文用图解方式讲清 10 种最常见的指针用法。',
    '本文覆盖：一级/二级指针、数组指针、函数指针、指针数组、const 指针、void 指针、野指针与内存泄漏、链表指针操作、结构体指针与 ->、指针与数组名的区别。每种用法配内存示意图、示例代码和常见面试题。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=C%E8%AF%AD%E8%A8%80%20%E4%BB%A3%E7%A0%81%20%E5%86%85%E5%AD%98%E5%9B%BE%E7%A4%BA%20%E6%B5%81%E7%A8%8B%E5%9B%BE%20%E8%93%9D%E8%89%B2&image_size=landscape_4_3',
    '编程', '赵鹏飞', 1733, '2026-11-14 11:45:00'
  ),
  (
    '大学生如何高效记笔记？3 种主流方法对比',
    '康奈尔笔记法、思维导图法、费曼学习法——哪种最适合大学生？本文用一学期的使用数据说话。',
    '笔者对同一门课连续使用三种笔记法各 4 周，记录了每篇笔记的回顾率、期末对应章节得分和主观体验。结论是：理科课程优先费曼+思维导图组合，文科课程康奈尔法综合效果最好。文末附三种方法的模板文件。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E7%AC%94%E8%AE%B0%E6%9C%AC%20%E8%8D%A7%E5%85%89%E7%AC%94%20%E5%BD%A9%E8%89%B2%E4%BE%BF%E7%AD%BE%20%E5%AD%A6%E4%B9%A0%E6%A1%8C%20%E6%B8%A9%E6%9A%96&image_size=landscape_4_3',
    '学习方法', 'Linda', 2001, '2026-11-12 20:20:00'
  ),
  (
    '数据结构：二叉搜索树 BST 的完整实现与题型汇总',
    '从插入、删除、查找四大操作，到平衡化、AVL 树、红黑树的演变——BST 是数据结构的必考题。',
    '本文给出一份完整、可编译运行的 C++ BST 模板实现，涵盖前中后序遍历、层序遍历、节点删除的三种情况、查找第 K 小元素等 12 种常见操作，并附上考研/校招中 BST 高频题型 15 道及详解。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%BA%8C%E5%8F%89%E6%A0%91%20%E6%95%B0%E6%8D%AE%E7%BB%93%E6%9E%84%E5%9B%BE%20%E8%8A%82%E7%82%B9%E8%BF%9E%E7%BA%BF%20%E6%B7%B1%E8%89%B2%20%E7%A7%91%E6%8A%80&image_size=landscape_4_3',
    '编程', '孙海涛', 1567, '2026-11-10 14:50:00'
  ),
  (
    '英语六级冲刺：30 天高分复习计划表',
    '距离六级考试还有 30 天？别慌，这份按天拆解的复习计划帮你稳步提分到 550+。',
    '计划分为基础强化（Day 1-10）、专项突破（Day 11-22）、真题冲刺（Day 23-30）三个阶段，每天精确到小时安排听力、阅读、写作、翻译和背词任务。文末附作文万能模板 10 套和高频词组 500 个。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E8%8B%B1%E8%AF%AD%E5%85%AD%E7%BA%A7%20%E8%AF%95%E5%8D%B7%20%E8%80%B3%E6%9C%BA%20%E5%92%96%E5%95%A1%20%E4%B9%A6%E6%A1%8C%20%E9%98%B3%E5%85%89&image_size=landscape_4_3',
    '英语', 'Linda', 3108, '2026-11-08 08:00:00'
  ),
  (
    '操作系统：进程与线程的 8 个面试高频问题',
    '进程和线程有什么区别？上下文切换发生了什么？为什么要有协程？——8 个经典面试题逐个击破。',
    '本文精选进程线程章节在大厂面试中出现频率最高的 8 个问题，每个问题给出参考答案、延伸追问和一个真实代码 demo。涉及进程与线程区别、上下文切换、调度算法、死锁、信号量、生产者-消费者模型、协程 vs 线程、用户态与内核态。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%93%8D%E4%BD%9C%E7%B3%BB%E7%BB%9F%20%E5%86%85%E6%A0%B8%20%E8%BF%9B%E7%A8%8B%E7%BA%BF%E7%A8%8B%E5%9B%BE%20%E6%9E%B6%E6%9E%84%E5%9B%BE%20%E6%B7%B1%E8%89%B2&image_size=landscape_4_3',
    '编程', '周志强', 1899, '2026-11-05 21:00:00'
  ),
  (
    '大学生时间管理：四象限法的落地实践',
    '知道四象限但做不到？本文用一个真实案例展示如何把四象限法真正用在大学生活里。',
    '四象限法（重要紧急 / 重要不紧急 / 紧急不重要 / 不重要不紧急）人人都听过，但真正落地需要和大学生的具体场景结合：上课、作业、社团、考证、实习、娱乐。本文以一名大三软工学生一周的时间分配为例，展示从原始日程到四象限分类再到优化后的完整过程。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%97%B6%E9%97%B4%E7%AE%A1%E7%90%86%20%E6%97%A5%E5%8E%86%20%E8%AE%A1%E5%88%92%E8%A1%A8%20%E4%BE%BF%E7%AD%BE%20%E6%A1%8C%E9%9D%A2%20%E9%AB%98%E6%95%88&image_size=landscape_4_3',
    '学习方法', '吴雅琴', 1423, '2026-11-02 13:30:00'
  ),
  (
    '数据库原理：SQL 优化实战 15 例',
    '索引失效、慢查询、全表扫描——15 个真实慢 SQL 案例，带你从 explain 到优化。',
    '本文从线上业务中挑选 15 条典型慢 SQL，逐条展示 explain 结果、问题定位过程、索引调整或 SQL 改写方案，以及优化前后的性能对比。覆盖联合索引最左前缀、覆盖索引、避免回表、子查询改 join、分页优化等高频考点。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%95%B0%E6%8D%AE%E5%BA%93%20SQL%20%E6%9F%A5%E8%AF%A2%20%E5%9B%BE%E8%A1%A8%E5%88%86%E6%9E%90%20%E6%B7%B1%E8%89%B2%20terminal&image_size=landscape_4_3',
    '编程', '郑博文', 2278, '2026-10-30 17:15:00'
  );
```

---

## 2026-11-19 15:30 | 图文画廊 mb_gallery（字段：id/title/description/img_url/category/create_time）

> 说明：项目规则要求字段名以 `mb_` 开头，故实际建表用 `mb_id / mb_title / mb_description / mb_img_url / mb_category / mb_create_time`，后端 model 用 `AS` 别名映射成需求字段名返回给前端。

### 12. 图文画廊表

```sql
USE `mb_grade_system`;

CREATE TABLE IF NOT EXISTS mb_gallery (
  mb_id           INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'id',
  mb_title        VARCHAR(100) NOT NULL COMMENT 'title',
  mb_description  VARCHAR(255) NOT NULL COMMENT 'description',
  mb_img_url      VARCHAR(500) NOT NULL COMMENT 'img_url',
  mb_category     VARCHAR(32)  NOT NULL DEFAULT '其他' COMMENT 'category',
  mb_create_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'create_time',
  PRIMARY KEY (mb_id),
  KEY idx_mb_category (mb_category),
  KEY idx_mb_create_time (mb_create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图文画廊';
```

### 13. 插入图文数据（10 条，图片使用网络图片生成服务）

```sql
INSERT INTO mb_gallery (mb_title, mb_description, mb_img_url, mb_category, mb_create_time) VALUES
  (
    '黄山云海',
    '黄山日出时分，云海翻涌，奇松、怪石在云雾中若隐若现，是中国山水的经典之作。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E9%BB%84%E5%B1%B1%20%E4%BA%91%E6%B5%B7%20%E6%97%A5%E5%87%BA%20%E5%A5%87%E6%9D%BE%20%E4%B8%AD%E5%9B%BD%E5%B1%B1%E6%B0%B4%20%E6%B0%B4%E5%A2%A8%E9%A3%8E%20%E5%A3%AE%E4%B8%BD&image_size=landscape_4_3',
    '自然风光', '2026-11-01 08:00:00'
  ),
  (
    '樱花盛开',
    '东京四月，樱花如雪般飘落，目黑川两岸粉花倒映水面，浪漫至极。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%A8%B1%E8%8A%B1%20%E6%98%A5%E5%A4%A9%20%E7%B2%89%E8%89%B2%E8%8A%B1%E7%93%A3%20%E4%B8%9C%E4%BA%AC%20%E7%9B%AE%E9%BB%91%E5%B7%9D%20%E6%B0%B4%E9%9D%A2%E5%80%92%E5%BD%B1%20%E6%B5%AA%E6%BC%AB&image_size=landscape_4_3',
    '自然风光', '2026-11-02 09:00:00'
  ),
  (
    '城市夜景',
    '上海外滩夜色璀璨，东方明珠与陆家嘴摩天楼群交相辉映，黄浦江畔流光溢彩。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%8A%E6%B5%B7%20%E5%A4%96%E6%BB%A9%20%E5%A4%9C%E6%99%AF%20%E4%B8%9C%E6%96%B9%E6%98%8E%E7%8F%A0%20%E6%91%A9%E5%A4%A9%E6%A5%BC%20%E7%81%AF%E5%85%89%20%E9%BB%84%E6%B5%A6%E6%B1%9F%20%E5%9F%8E%E5%B8%82%E9%A3%8E%E5%85%89&image_size=landscape_4_3',
    '城市风光', '2026-11-03 20:30:00'
  ),
  (
    '星空银河',
    '在青海茶卡盐湖的高原夜空，银河横贯天际，繁星点点，人间罕见。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%98%9F%E7%A9%BA%20%E9%93%B6%E6%B2%B3%20%E9%AB%98%E5%8E%9F%20%E5%A4%9C%E7%A9%BA%20%E7%B9%81%E6%98%9F%20%E5%AE%87%E5%AE%99%20%E5%AE%81%E9%9D%99%20%E6%B7%B1%E8%93%9D%E8%89%B2%E8%B0%83&image_size=landscape_4_3',
    '自然风光', '2026-11-04 23:00:00'
  ),
  (
    '美食甜品',
    '精致的法式马卡龙摆放在甜品店的玻璃橱窗里，色彩斑斓，令人垂涎。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E9%A9%AC%E5%8D%A1%E9%BE%99%20%E7%94%9C%E5%93%81%E5%BA%97%20%E6%B3%95%E5%BC%8F%E7%94%9C%E7%82%B9%20%E7%B2%89%E8%89%B2%20%E6%A9%B1%E7%AA%97%20%E7%B2%BE%E8%87%B4%20%E7%BE%8E%E9%A3%9F%20%E6%9F%94%E5%92%8C%E5%85%89%E7%BA%BF&image_size=landscape_4_3',
    '美食', '2026-11-05 14:00:00'
  ),
  (
    '古老建筑',
    '北京故宫太和殿，红墙黄瓦、龙柱鎏金，巍峨壮丽，展现六百年皇家气派。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%95%85%E5%AE%AB%20%E5%A4%AA%E5%92%8C%E6%AE%BF%20%E7%BA%A2%E5%A2%99%E9%BB%84%E7%93%A6%20%E9%BE%99%E6%9F%B1%20%E4%B8%AD%E5%9B%BD%E5%8F%A4%E4%BB%A3%E5%BB%BA%E7%AD%91%20%E9%9B%84%E4%BC%9F%20%E9%87%91%E8%89%B2&image_size=landscape_4_3',
    '人文古迹', '2026-11-06 10:00:00'
  ),
  (
    '现代科技',
    '实验室里，科研人员正在调试一台量子计算机，周围是复杂的线路和低温设备。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E5%AE%9E%E9%AA%8C%E5%AE%A4%20%E9%87%8F%E5%AD%90%E8%AE%A1%E7%AE%97%E6%9C%BA%20%E7%A7%91%E7%A0%94%20%E7%A7%91%E6%8A%80%20%E8%93%9D%E8%89%B2%20%E7%BA%BF%E8%B7%AF%20%E8%AE%BE%E5%A4%87%20%E6%9C%AA%E6%9D%A5%E6%84%9F&image_size=landscape_4_3',
    '科技', '2026-11-07 16:00:00'
  ),
  (
    '运动健身',
    '晨跑的年轻人在公园的林荫道上奔跑，阳光透过树叶洒下斑驳光影。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%99%A8%E8%B7%91%20%E8%BF%90%E5%8A%A8%20%E5%85%AC%E5%9B%AD%20%E6%9E%97%E8%8D%AB%E9%81%93%20%E9%98%B3%E5%85%89%20%E5%B9%B4%E8%BD%BB%E4%BA%BA%20%E5%81%A5%E5%BA%B7%20%E6%B4%BB%E5%8A%9B&image_size=landscape_4_3',
    '生活', '2026-11-08 07:00:00'
  ),
  (
    '动物萌宠',
    '一只橘色的小猫蜷在窗台上打盹，午后阳光洒在它毛茸茸的身上。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%A9%98%E7%8C%AB%20%E7%AA%97%E5%8F%B0%20%E9%98%B3%E5%85%89%20%E6%89%93%E7%9B%B9%20%E7%8C%AB%E5%92%AA%20%E5%AE%A0%E7%89%A9%20%E6%AF%9B%E8%8C%B8%E8%8C%B8%20%E6%B8%A9%E6%9A%96&image_size=landscape_4_3',
    '动物', '2026-11-09 15:30:00'
  ),
  (
    '抽象艺术',
    '一幅色彩鲜艳的抽象画，几何形状与流动色块交织，充满现代艺术感。',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E6%8A%BD%E8%B1%A1%E7%94%BB%20%E8%89%B2%E5%BD%A9%20%E5%87%A0%E4%BD%95%E5%BD%A2%E7%8A%B6%20%E7%8E%B0%E4%BB%A3%E8%89%BA%E6%9C%AF%20%E9%B2%9C%E8%89%B3%E8%89%B2%E5%9D%97%20%E5%88%9B%E6%84%8F&image_size=landscape_4_3',
    '艺术', '2026-11-10 11:00:00'
  );
```
