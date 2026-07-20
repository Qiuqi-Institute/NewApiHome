# NEWAPI Pig Homepage

一个可 Docker 部署的 NEWAPI 外部主页资源页。默认通过：

```text
http://你的服务器:34176/pig-home
```

访问互动页面，然后把该地址用 iframe 写入 NEWAPI 首页 Markdown/HTML 设置。

## 配置

编辑 `.env`：

```env
PORT=34176
RESOURCE_PATH=pig-home
SITE_NAME=猪娘免费短剧
ANNOUNCEMENT=余额请联系管理员获取
```

- `PORT`：容器监听和宿主机映射端口。
- `RESOURCE_PATH`：资源后缀，访问路径为 `/${RESOURCE_PATH}`。
- `SITE_NAME`：页面站名。
- `ANNOUNCEMENT`：公告板文字。

## 启动

```bash
docker compose up -d --build
```

查看健康状态：

```bash
curl http://127.0.0.1:34176/healthz
```

本机开发可直接运行：

```bash
npm start
```

## NEWAPI 设置内容

如果 NEWAPI 本身是 HTTPS，建议把本服务也通过反向代理套上 HTTPS，避免浏览器拦截 HTTP iframe。

```html
<iframe
  src="https://你的域名/pig-home"
  style="width:100%;height:680px;border:0;border-radius:18px;overflow:hidden;display:block;margin-top:72px;margin-bottom:18px;"
  loading="lazy"
  referrerpolicy="no-referrer"
></iframe>
```

如果你的 NEWAPI 和这个服务都在内网 HTTP 环境，也可以临时使用：

```html
<iframe
  src="http://你的服务器IP:34176/pig-home"
  style="width:100%;height:680px;border:0;border-radius:18px;overflow:hidden;display:block;margin-top:72px;margin-bottom:18px;"
  loading="lazy"
  referrerpolicy="no-referrer"
></iframe>
```

`margin-top:72px` 是给 NEWAPI 顶部导航栏留的区域；这个高度会让 NEWAPI 原本的 footer 继续留在页面底部，不建议把 iframe 设置成固定全屏或覆盖式定位。
