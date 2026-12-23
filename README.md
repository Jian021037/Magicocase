# MAGICOCASE · MagicoEV

MAGICOCASE 汽车钥匙套与配件双语官网，独立 WordPress 主题及产品/询价管理插件。

- 正式站点：https://magicoev.com/
- 管理入口：https://magicoev.com/wp-admin/
- 本版本：1.0.0（2026-12-23 已部署并验收）

## 源码结构

- `wp-content/themes/magicoev-theme/`：官网主题，包含首页、双语交互、全站导航、产品目录、询价表单、品牌 Logo 和设计图片素材。
- `wp-content/plugins/magicoev-catalogue/`：独立产品管理、产品分类、材质、品牌/车型与私有询价管理，包含初始 JSON 数据。

安装时将以上两个目录分别复制到目标 WordPress 的 themes 和 plugins 中，先激活 MAGICOCASE 产品管理插件，再激活 MAGICOCASE · MagicoEV 主题。已有站点请先备份数据库和文件，再按需启用插件与主题。独立 WordPress 核心与运行时数据库不在此仓库中。

## 发布和管理

通过 WordPress 后台页面管理、产品管理、产品分类、产品材质及汽车品牌/车型进行维护。初始数据是 12 件示例产品、3 个产品分类、5 种材质、17 个品牌与 53 个车型。示例图片、适配信息及产品描述需由业务方核实并替换为经授权的正式内容。询价收件邮箱为 info@magicocase.com；发送依赖 WordPress 邮件服务，恢复后应单独验证邮箱投递。无在线支付。

## 本次部署验收

正式首页、关于我们、联系我们、产品目录 REST 接口已通过 HTTPS HTTP 200 检查；后台登录 HTTPS 正常，HTTP 跳转 HTTPS，WWW 跳转主域名。SSL 与 DNS 属于 Hostinger/域名服务商配置，不写入此仓库。

## 安全

此仓库只保存应用源码和初始示例数据，不包含真实客户询价、WordPress 数据库、wp-config.php、FTP/SSH/API 密钥、后台密码、主机访问令牌或运行时上传目录。不要在公开仓库加入上述信息。
