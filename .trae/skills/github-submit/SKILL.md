---
name: github-submit
description: 将项目 commit 并 push 到指定 GitHub 仓库. Use when the user asks to 提交代码, 推送代码, commit and push, push to github. Do not use for Gitee or other git hosts.
---

# GitHub 提交技能

将当前项目提交并推送到 GitHub 仓库 `git@github.com:Maben621/maben911.git`，使用已配置的 SSH 公钥认证。

## 步骤

1. **检查仓库状态**
   ```powershell
   git status --short
   ```

2. **检查远程仓库配置**
   ```powershell
   git remote -v
   ```
   如果远程仓库 `origin` 不存在或不是目标仓库，先添加或更新：
   ```powershell
   git remote add origin git@github.com:Maben621/maben911.git
   # 或
   git remote set-url origin git@github.com:Maben621/maben911.git
   ```

3. **添加所有变更文件**
   ```powershell
   git add -A
   ```

4. **执行 commit**
   - 如果用户提供了 commit message，使用用户提供的内容
   - 否则生成简洁的 commit message，格式如：`feat: 简要描述` 或 `fix: 修复描述`
   ```powershell
   git commit -m "commit message here"
   ```

5. **推送到 GitHub**
   自动检测当前分支名称，然后 push：
   ```powershell
   $branch = git rev-parse --abbrev-ref HEAD
   git push -u origin $branch
   ```

## 注意事项

- 全程使用 SSH URL（`git@github.com:...`），依赖本机已配置的 SSH 公钥
- 如果 `git status` 显示没有任何变更，提示用户无需提交
- 如果 push 失败（权限问题、网络问题等），输出错误信息并停止
- 不要使用 `--force` 推送，除非用户明确要求
