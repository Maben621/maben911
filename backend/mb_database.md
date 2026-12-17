# 数据库文档（mb_database.md）

姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

本文件按执行顺序记录了数据库、数据表与测试数据的 SQL。仅凭本文件即可在新机器上完整重建数据库。

## 一、数据库概览

| 表名 | 说明 | 主要字段 |
| --- | --- | --- |
| mb_user | 用户表 | mb_id、mb_name、mb_phone、mb_password（sha256 加盐）、mb_avatar、mb_company、mb_signature、mb_role（admin 管理员 / guest 游客） |
| mb_conversation | 会话表 | mb_id、mb_user_id（所属用户）、mb_title、mb_type、mb_avatar、mb_last_msg、mb_last_time、mb_unread、mb_member_count、mb_tag |
| mb_message | 聊天消息表 | mb_id、mb_conv_id、mb_sender、mb_content、mb_msg_type、mb_time |
| mb_contact | 联系人表 | mb_id、mb_name、mb_position、mb_dept、mb_phone、mb_status |
| mb_app | 工作台应用表 | mb_id、mb_name、mb_desc、mb_icon、mb_color、mb_category、mb_sort |

测试数据量：mb_user 8 条、mb_conversation 10 条、mb_message 32 条、mb_contact 10 条、mb_app 10 条，均满足每表不少于 8 条的要求。

## 二、初始化 SQL（按执行顺序）

```sql
-- 姓名：马奔 | 学号：24001010911 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 钉钉仿站数据库初始化脚本（MySQL 8.0）
-- 说明：按执行顺序执行本文件即可在新机器上完整重建数据库及测试数据。

CREATE DATABASE IF NOT EXISTS `mb_dingtalk`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE `mb_dingtalk`;

DROP TABLE IF EXISTS `mb_message`;
DROP TABLE IF EXISTS `mb_conversation`;
DROP TABLE IF EXISTS `mb_contact`;
DROP TABLE IF EXISTS `mb_app`;
DROP TABLE IF EXISTS `mb_user`;

-- 1. 用户表
CREATE TABLE `mb_user` (
  `mb_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `mb_name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `mb_phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `mb_password` CHAR(64) NOT NULL COMMENT '密码（sha256加盐）',
  `mb_avatar` VARCHAR(30) NOT NULL DEFAULT 'blue' COMMENT '头像配色',
  `mb_company` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '所属组织',
  `mb_signature` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '个性签名',
  `mb_created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`mb_id`),
  UNIQUE KEY `uk_mb_phone` (`mb_phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 2. 会话表
CREATE TABLE `mb_conversation` (
  `mb_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '会话ID',
  `mb_title` VARCHAR(100) NOT NULL COMMENT '会话名称',
  `mb_type` VARCHAR(20) NOT NULL DEFAULT '单聊' COMMENT '会话类型：单聊/群聊/外部群/服务号',
  `mb_avatar` VARCHAR(30) NOT NULL DEFAULT 'blue' COMMENT '头像配色',
  `mb_last_msg` VARCHAR(255) NOT NULL DEFAULT '' COMMENT '最后一条消息摘要',
  `mb_last_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '最后消息时间',
  `mb_unread` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '未读数',
  `mb_member_count` INT UNSIGNED NOT NULL DEFAULT 2 COMMENT '成员数',
  `mb_tag` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '会话标签',
  `mb_created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`mb_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会话表';

-- 3. 聊天消息表（会话详情内容）
CREATE TABLE `mb_message` (
  `mb_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '消息ID',
  `mb_conv_id` INT UNSIGNED NOT NULL COMMENT '所属会话ID',
  `mb_sender` VARCHAR(50) NOT NULL COMMENT '发送人',
  `mb_content` VARCHAR(500) NOT NULL COMMENT '消息内容',
  `mb_msg_type` VARCHAR(20) NOT NULL DEFAULT 'text' COMMENT '消息类型：text/image/file',
  `mb_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (`mb_id`),
  KEY `idx_mb_conv_id` (`mb_conv_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='聊天消息表';

-- 4. 联系人表
CREATE TABLE `mb_contact` (
  `mb_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '联系人ID',
  `mb_name` VARCHAR(50) NOT NULL COMMENT '姓名',
  `mb_position` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '职位',
  `mb_dept` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '部门',
  `mb_phone` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  `mb_status` VARCHAR(10) NOT NULL DEFAULT '离线' COMMENT '在线状态：在线/忙碌/离线',
  `mb_created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '添加时间',
  PRIMARY KEY (`mb_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='联系人表';

-- 5. 工作台应用表
CREATE TABLE `mb_app` (
  `mb_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '应用ID',
  `mb_name` VARCHAR(50) NOT NULL COMMENT '应用名称',
  `mb_desc` VARCHAR(100) NOT NULL DEFAULT '' COMMENT '应用简介',
  `mb_icon` VARCHAR(30) NOT NULL DEFAULT 'app' COMMENT '图标标识',
  `mb_color` VARCHAR(20) NOT NULL DEFAULT '#1677ff' COMMENT '图标底色',
  `mb_category` VARCHAR(20) NOT NULL DEFAULT '协同' COMMENT '分类',
  `mb_sort` INT NOT NULL DEFAULT 0 COMMENT '排序值',
  `mb_created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`mb_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工作台应用表';

-- ==================== 测试数据 ====================

-- 用户测试数据（默认密码均为 123456，存储为 sha256(密码+盐)）
INSERT INTO `mb_user` (`mb_name`, `mb_phone`, `mb_password`, `mb_avatar`, `mb_company`, `mb_signature`, `mb_created_at`) VALUES
('马奔', '13800138000', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'orange', '大连东软信息学院', 'basi 中', '2026-01-08 09:00:00'),
('吕珍珍', '13800138001', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'blue', '大连东软信息学院', '班主任，负责24级计算机789班', '2026-01-10 09:00:00'),
('徐子涵', '13800138002', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'cyan', '大连东软信息学院', '学习委员，认真做事', '2026-01-12 10:30:00'),
('孙博聪', '13800138003', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'green', '大连东软信息学院', '操作系统课代表', '2026-02-01 14:20:00'),
('徐丹', '13800138004', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'pink', '钉钉（中国）信息技术有限公司', '产品经理，专注协同办公', '2026-02-15 11:00:00'),
('韩明', '13800138005', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'purple', '钉钉（中国）信息技术有限公司', '前端工程师', '2026-03-02 09:40:00'),
('王雨', '13800138006', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'orange', '钉钉（中国）信息技术有限公司', 'UI 设计师', '2026-03-18 16:10:00'),
('陈晨', '13800138007', SHA2(CONCAT('123456','mb_dingtalk_2026'),256), 'cyan', '大连东软信息学院', '测试工程师方向', '2026-04-06 08:50:00');

-- 会话测试数据
INSERT INTO `mb_conversation` (`mb_title`, `mb_type`, `mb_avatar`, `mb_last_msg`, `mb_last_time`, `mb_unread`, `mb_member_count`, `mb_tag`, `mb_created_at`) VALUES
('26春毛概24级计算机789', '群聊', 'orange', '[@所有人]吕珍珍（班主任）：@所有人', '2026-12-07 10:20:00', 4, 128, '师生', '2026-02-20 09:00:00'),
('钉钉云盘', '服务号', 'blue', '徐子涵在“26春毛概24级计算机789”上传了2个文件', '2026-12-07 09:40:00', 0, 2, '', '2026-02-20 09:10:00'),
('钉钉管理助手', '服务号', 'cyan', 'AI 钉钉 2.0 年度新品发布会', '2026-12-06 18:05:00', 1, 2, '', '2026-02-20 09:20:00'),
('钉钉小秘书', '服务号', 'blue', '欢迎加入 26春毛概24级计算机789', '2026-12-05 16:30:00', 0, 2, '', '2026-02-20 09:30:00'),
('操作系统-25-26-1', '外部群', 'green', '孙博聪：[图片]', '2026-12-04 21:15:00', 2, 46, '外部群', '2026-03-01 10:00:00'),
('戏剧鉴赏004周五56（第3组）', '群聊', 'purple', '齐宸才：收到，谢谢老师', '2026-12-03 14:20:00', 0, 88, '普通群', '2026-03-05 13:00:00'),
('徐丹', '单聊', 'pink', '你和对方不是好友，也没有交换名片，不能发消息。', '2026-11-14 09:10:00', 0, 2, '', '2026-04-10 10:00:00'),
('孙博聪', '单聊', 'green', '[已读]我请假了老师', '2026-11-10 19:45:00', 0, 2, '', '2026-04-12 15:30:00'),
('马奔创建的群', '群聊', 'blue', '你发起了群聊，身边的朋友可通过数字“5478”加入', '2026-11-07 08:30:00', 0, 5, '普通群', '2026-11-07 08:30:00'),
('钉钉应用中心', '服务号', 'orange', '2025 钉钉 AI 生态创新大会震撼启幕', '2026-03-20 12:00:00', 0, 2, '', '2026-03-20 12:00:00');

-- 聊天消息测试数据（近 7 天，供仪表盘统计）
INSERT INTO `mb_message` (`mb_conv_id`, `mb_sender`, `mb_content`, `mb_msg_type`, `mb_time`) VALUES
(1, '吕珍珍', '同学们注意，明天上午8:00的毛概课调整到 A3-201 教室。', 'text', '2026-12-07 08:30:00'),
(1, '韩明', '收到，谢谢老师。', 'text', '2026-12-07 08:32:00'),
(1, '王雨', '收到 +1', 'text', '2026-12-07 08:33:00'),
(1, '徐子涵', '上传了2个复习资料到钉钉云盘', 'file', '2026-12-07 09:40:00'),
(1, '马奔', '好的老师，会准时到。', 'text', '2026-12-07 10:15:00'),
(1, '李思', '请问实践作业的提交截止时间是什么时候？', 'text', '2026-12-07 10:18:00'),
(1, '吕珍珍', '本周五 23:59 前提交到学习圈，注意格式要求。', 'text', '2026-12-07 10:20:00'),
(1, '张一凡', '收到，谢谢老师。', 'text', '2026-12-07 10:22:00'),
(5, '孙博聪', '有人一起做实验三吗？今晚实验室见。', 'text', '2026-12-04 19:00:00'),
(5, '陈晨', '我我我，七点准时到。', 'text', '2026-12-04 19:05:00'),
(5, '孙博聪', '[图片] 实验拓扑结构已发群里', 'image', '2026-12-04 21:15:00'),
(5, '刘洋', '这个 OSPF 包怎么配置？', 'text', '2026-12-05 09:10:00'),
(5, '孙博聪', '私聊发你配置模板。', 'text', '2026-12-05 09:20:00'),
(5, '陈晨', '好的，今晚线上再讨论一下。', 'text', '2026-12-05 18:00:00'),
(5, '赵磊', '收到，我整理一下测试用例。', 'text', '2026-12-06 10:30:00'),
(5, '孙博聪', '收到，大家辛苦了。', 'text', '2026-12-06 18:05:00'),
(7, '徐丹', '你好，在吗？', 'text', '2026-11-14 08:40:00'),
(7, '马奔', '在的，徐老师好。', 'text', '2026-11-14 08:45:00'),
(7, '徐丹', '麻烦把上次的课程资料发我一份。', 'text', '2026-11-14 08:50:00'),
(7, '马奔', '稍等，我整理一下。', 'text', '2026-11-14 08:55:00'),
(7, '马奔', '已经发到钉钉云盘了。', 'text', '2026-11-14 09:05:00'),
(7, '徐丹', '谢谢。', 'text', '2026-11-14 09:08:00'),
(7, '马奔', '不客气。', 'text', '2026-11-14 09:10:00'),
(7, '徐丹', '[点赞]', 'text', '2026-11-14 09:11:00'),
(8, '孙博聪', '老师，我有点发烧，想请假一天。', 'text', '2026-11-10 18:30:00'),
(8, '马奔', '好的，注意休息。', 'text', '2026-11-10 18:35:00'),
(8, '孙博聪', '谢谢老师。', 'text', '2026-11-10 18:36:00'),
(8, '马奔', '记得把落下的作业补上。', 'text', '2026-11-10 18:40:00'),
(8, '孙博聪', '收到。', 'text', '2026-11-10 18:41:00'),
(8, '马奔', '周末愉快。', 'text', '2026-11-10 19:40:00'),
(8, '孙博聪', '周末愉快！', 'text', '2026-11-10 19:45:00'),
(3, '钉钉管理助手', 'AI 钉钉 2.0 年度新品发布会将于本周四 14:00 直播。', 'text', '2026-12-06 18:05:00');

-- 联系人测试数据
INSERT INTO `mb_contact` (`mb_name`, `mb_position`, `mb_dept`, `mb_phone`, `mb_status`, `mb_created_at`) VALUES
('吕珍珍', '班主任', '计算机学院', '13800138001', '在线', '2026-01-10 09:00:00'),
('徐子涵', '学习委员', '计算机学院', '13800138002', '在线', '2026-01-12 10:30:00'),
('孙博聪', '课代表', '计算机学院', '13800138003', '忙碌', '2026-02-01 14:20:00'),
('韩明', '前端工程师', '技术部', '13800138005', '在线', '2026-03-02 09:40:00'),
('王雨', 'UI设计师', '设计部', '13800138006', '离线', '2026-03-18 16:10:00'),
('陈晨', '测试工程师', '技术部', '13800138007', '忙碌', '2026-04-06 08:50:00'),
('刘洋', '运营专员', '市场部', '13800138008', '在线', '2026-04-20 10:00:00'),
('李思', '产品助理', '产品部', '13800138009', '离线', '2026-05-06 11:20:00'),
('赵磊', '后端工程师', '技术部', '13800138010', '在线', '2026-05-18 15:00:00'),
('张一凡', '市场专员', '市场部', '13800138011', '在线', '2026-06-01 09:30:00');

-- 工作台应用测试数据
INSERT INTO `mb_app` (`mb_name`, `mb_desc`, `mb_icon`, `mb_color`, `mb_category`, `mb_sort`) VALUES
('AI 表格', '数据自动处理', 'table', '#1677ff', 'AI办公', 1),
('AI 听记', '语音秒变文字', 'audio', '#9254de', 'AI办公', 2),
('审批', '流程极速审批', 'approve', '#fa8c16', '管理', 3),
('待办', '任务不遗漏', 'todo', '#1677ff', '协同', 4),
('文档', '实时协同创作', 'doc', '#1677ff', '协同', 5),
('视频会议', '高清流畅沟通', 'video', '#1677ff', '协同', 6),
('日历', '高效时间管理', 'calendar', '#52c41a', '协同', 7),
('考勤打卡', '人脸/指纹打卡', 'checkin', '#1677ff', '人事', 8),
('智能人事', '入转调离一站式', 'staff', '#13c2c2', '人事', 9),
('公告', '组织消息触达', 'notice', '#fa541c', '管理', 10);

```

## 三、重建步骤

1. 启动 MySQL 8.0，确认服务可用。
2. 在 backend/.env 中填好 DB_HOST、DB_USER、DB_PASSWORD、DB_NAME（课程环境默认库名 mb_dingtalk）。
3. 方式一：在 backend 目录执行 `node scripts/mb_init_db.js`。
4. 方式二：使用 MySQL 客户端执行 `source backend/sql/mb_init.sql`（或 `mysql -u root -p < backend/sql/mb_init.sql`）。
5. 执行完成后，五张表及其测试数据即创建完毕；默认账号为 13800138000 / 123456。

## 四、变更记录（按执行顺序追加）

### 2026-12-16 会话表关联联系人字段

```sql
-- 会话表增加关联联系人字段：后台新增联系人时自动生成同名单聊会话，供前端消息列表展示
ALTER TABLE `mb_conversation`
  ADD COLUMN `mb_contact_id` INT UNSIGNED NULL DEFAULT NULL COMMENT '关联联系人ID（单聊）' AFTER `mb_tag`,
  ADD KEY `idx_mb_contact_id` (`mb_contact_id`);
```

### 2026-12-17 用户表增加角色字段（管理员 / 游客）

```sql
-- 用户表增加角色字段：原有管理员账号 13800138000 保持为 admin，其余账号均为 guest 游客
ALTER TABLE `mb_user`
  ADD COLUMN `mb_role` VARCHAR(20) NOT NULL DEFAULT 'guest' COMMENT '角色：admin 管理员 / guest 游客' AFTER `mb_signature`;

UPDATE `mb_user` SET `mb_role` = 'admin' WHERE `mb_phone` = '13800138000';
UPDATE `mb_user` SET `mb_role` = 'guest' WHERE `mb_phone` <> '13800138000';
```

### 2026-12-17 会话表增加所属用户字段（账号内容隔离）

```sql
-- 会话表增加所属用户字段：原有 10 条会话全部归属管理员（mb_id=1），其他账号只看到自己的会话
ALTER TABLE `mb_conversation`
  ADD COLUMN `mb_user_id` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT '所属用户ID' AFTER `mb_id`,
  ADD KEY `idx_mb_user_id` (`mb_user_id`);

UPDATE `mb_conversation` SET `mb_user_id` = 1;
```
