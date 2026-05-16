# 龙猫域名管理系统 (Longmao Domain Manager)

基于 Laravel 11, React 19 和 Docker 构建的现代化域名管理系统。

## 功能特性

- **主域名管理**: 添加、查看和删除主域名。
- **子域名管理**: 管理子域名及其状态。
- **实时更新**: 集成 WebSocket (Laravel Reverb + Echo) 实现实时通知。
- **现代化 UI**: 使用 React, Tailwind CSS 和自定义 UI 组件 (Toast 通知, 模态框) 构建。
- **安全认证**: 基于 Laravel Sanctum (SPA 模式) 的 CSRF 安全保护。
- **容器化部署**: 全栈 (Nginx, PHP-FPM, MySQL, Redis, Node.js) 容器化支持。

## 技术栈

- **后端**: Laravel 11, PHP 8.2, MySQL 8.0, Redis 7.0
- **前端**: React 19, Vite, Tailwind CSS (WindiCSS), TypeScript
- **实时通信**: Laravel Reverb
- **运维**: Docker Compose

## 快速开始

### 前置要求

- 安装 Docker Desktop
- 安装 Git

### 安装步骤

**启动应用**
   ```bash
   # 构建并后台启动容器
   docker compose up --build -d
   ```
   *注意：首次启动可能需要几分钟时间来安装依赖和构建镜像。*

**访问应用**
   - 前端地址: [http://localhost:3000](http://localhost:3000)
   - 默认登录账号:
     - 邮箱: `admin@example.com`
     - 密码: `123456`

### Docker 服务说明

| 服务名 | 内部端口 | 外部端口 | 说明 |
|---------|---------------|---------------|-------------|
| `web` | 80 | 8000 | Nginx 网关 |
| `app` | 9000 | - | PHP-FPM 后端应用 |
| `db` | 3306 | 3306 | MySQL 数据库 |
| `redis` | 6379 | 6379 | Redis 缓存服务 |
| `reverb`| 8080 | 8080 | WebSocket 实时服务 |
| `frontend`| 5173 | 3000 | React 前端开发服务器 |

## 开发指南

### 后端命令 (在容器内执行)
```bash
# 进入后端容器
docker compose exec app bash

# 运行数据库迁移
php artisan migrate

# 清除缓存
php artisan optimize:clear
```

### 前端开发
前端容器运行着带有热更新 (HMR) 功能的 Vite 服务。修改 `frontend/src` 目录下的代码会立即生效。

## 常见问题排查

- **502 Bad Gateway**: 通常表示 PHP-FPM 尚未准备好或未监听 9000 端口。查看日志: `docker logs longmao-app`。
- **CSRF Token Mismatch**: 确保你通过 `localhost:3000` 访问，以便 cookie 能正确共享。
- **WebSocket 连接失败**: 确保 8080 端口已开放且未被防火墙拦截。

## 许可证

MIT
