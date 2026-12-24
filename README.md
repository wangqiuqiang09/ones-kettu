# ONES for Kettu

The work items of [ONES](https://ones.ai) beside your sessions in [Kettu](https://github.com/KettuAI/Kettu), and tools for agents. A community plugin for the Kettu Marketplace, written after the official [Jira plugin](https://github.com/KettuAI/plugins/tree/main/jira).

[简体中文](./README.zh-CN.md) · [The plugin's own README](./ones/README.md)

## What it brings

- A panel beside the session: the work item the branch is named after, yours by how far they are, the current sprint, the open work items of the project, a search, and the projects.
- A page for each work item: fields, description, related items and comments. Move it to another status, take it over, write a comment, or start a session on it.
- Mention a work item in a message, and the agent reads it.
- Tools for agents: `search_issues`, `read_issue`, `create_issue`, `update_issue`, `move_issue`, `add_comment`.
- Markdown on both sides: what agents write becomes the HTML of the editor of ONES, and what they read is Markdown.

## Install

1. In Kettu, sign in and open **Marketplace › Publish**, choose **GitHub repo** and enter `wangqiuqiang09/ones-kettu`. The repository has to be public for this.
2. On the page of the plugin, enter the address of your ONES and a personal API key. [What the plugin may do and what to keep in mind](./ones/README.md).

## Develop

The plugin is the `ones/` folder, as the Marketplace reads it:

```
ones/
  plugin.json        The manifest: settings, tools, views, mentions, permissions
  sh.kettu/main.js   The one script, checked with tsc in strict mode, under 256 KiB
  assets/icon.png    512 x 512, opaque
  README.md          Plain text, for the listing; README.zh-CN.md with it
```

`types/` and `test-support/` are copied from [KettuAI/plugins](https://github.com/KettuAI/plugins) (MIT): the plugin API as types, and the harness the tests load the plugin in.

```sh
npm install                        # TypeScript, for the type check
npm run typecheck                   # tsc -p tsconfig.json
npm test                            # node --test "test/*.test.mjs"
```

The tests load the plugin into the harness of the plugin API and answer it as the Open API v2 of ONES does by its documentation: a fake ONES, not a live one. The first time the plugin meets a real ONES, look at what it sends: [the calls it makes](./ones/sh.kettu/main.js) are all under `/openapi/v2`.

## License

[MIT](./LICENSE), with the notices of what was taken from elsewhere: `types/` and `test-support/` are © Kettu, and `test-support/plugin-api/` is © Amigoer.

ONES is a trademark of its owner. The name is used here only to identify the service. This plugin is not made by ONES.
