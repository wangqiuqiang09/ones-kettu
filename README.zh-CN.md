# ONES for Kettu

在 [Kettu](https://github.com/KettuAI/Kettu) 的会话旁处理 [ONES](https://ones.ai) 工作项，并给智能体提供工具。这是一个面向 Kettu Marketplace 的社区插件，参照官方的 [Jira 插件](https://github.com/KettuAI/plugins/tree/main/jira) 编写。

[English](./README.md) · [插件说明](./ones/README.zh-CN.md)

## 能做什么

- 会话旁边的面板：当前分支对应的工作项、按进度分组的“指派给你”、当前迭代、项目里未完成的工作项、搜索和项目。
- 每个工作项有单独的页面：字段、描述、相关工作项和评论。可以流转状态、指派给自己、写评论，或用它新建会话。
- 在消息里提及一个工作项，智能体就能读到它。
- 给智能体的工具：`search_issues`、`read_issue`、`create_issue`、`update_issue`、`move_issue`、`add_comment`。
- 两边都用 Markdown：智能体写的内容会转换成 ONES 编辑器的 HTML，智能体读到的也是 Markdown。

## 安装

1. 在 Kettu 里登录，打开 **Marketplace › Publish**，选择 **GitHub repo**，填写 `wangqiuqiang09/ones-kettu`。这要求仓库是公开的。
2. 在插件页面填写 ONES 的地址和个人 API 密钥。[插件能做什么、需要留意什么](./ones/README.zh-CN.md)。

## 开发

插件就是 `ones/` 文件夹，Marketplace 按它来读取：

```
ones/
  plugin.json        清单：设置、工具、视图、提及、权限
  sh.kettu/main.js   唯一的脚本，用 tsc 严格模式检查，小于 256 KiB
  assets/icon.png    512 x 512，不透明
  README.md          纯文本，用于列表展示；README.zh-CN.md 是其中文版
```

`types/` 和 `test-support/` 复制自 [KettuAI/plugins](https://github.com/KettuAI/plugins)（MIT）：插件 API 的类型定义，以及测试用来加载插件的工具。

```sh
npm install                        # 安装类型检查用的 TypeScript
npm run typecheck                   # tsc -p tsconfig.json
npm test                            # node --test "test/*.test.mjs"
```

测试把插件加载到插件 API 的测试工具里，并按照 ONES Open API v2 的文档来回应：这是一个模拟的 ONES，不是真实的。第一次在真实 ONES 上使用时，请留意它发出的请求：[它发起的调用](./ones/sh.kettu/main.js) 都在 `/openapi/v2` 之下。

## 许可证

[MIT](./LICENSE)，并保留了取自别处的部分的通知：`types/` 和 `test-support/` 版权归 Kettu，`test-support/plugin-api/` 版权归 Amigoer。

ONES 是其所有者的商标，这里仅用于说明所连接的服务。本插件并非 ONES 出品。
