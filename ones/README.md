Work with the work items of ONES from Kettu, on ones.ai or on a server of your own.

What you get
- A panel beside the session. At the top is the work item your branch is named after, such as fix/SHOP-12-total. Below are the work items assigned to you by how far they are, the current sprint, the open work items of the project, a search that takes words or an ID, and your projects.
- A page for each work item with its fields, description, related items and comments. Move it to another status, take it over, or write a comment.
- Start a session on a work item: a new session begins in the project you have open, with the work item as its first message.
- New work items, with a type and a description in Markdown.
- Mention one: type @ in the message box and pick it. The agent reads its fields, text and comments.
- Tools for agents: search, read, create, change and move work items, and add a comment. Kettu asks you before an agent uses them, as it does for any tool.
- Markdown on both sides: what agents write becomes the HTML of the editor of ONES, with code, tables and lists, and what they read is Markdown.

Set it up
1. Enter the address of your ONES on the page of this plugin in the Marketplace, such as https://your-team.ones.ai or that of your own server. An address in your own network works. One copied from the browser brings its team along.
2. Enter a personal API key, from Personal settings under Personal API keys, with the scopes for work items, comments, projects, work item types, statuses and fields. Where the key may use ONESQL, it searches everything with it. The access token of an organization credential works too.
3. In several teams? Enter the ID of one under Team, such as 2oF4mAeA. It is found on its own otherwise.
4. Open ONES in the sidebar or beside a session, and pick a project under Projects. It is remembered for the project you have open in Kettu. A default project can be named on the page of the plugin.

What it may do
It talks to the one ONES you entered, and your key goes nowhere else: in a header, never in an address. It reads the branch of the project in front to find its work item, and the folder of the project to start a session there. It starts a session only when you press the button, and adds to a message only what you mention. It cannot run commands or change your files.

Keep in mind
- It sees and does what your account may.
- The title, text and comments of a work item go to the agent you mention it to. They are marked as written by others.
- Pictures and other attachments are named and not shown.
- It needs an ONES from 3.14.117, which has the Open API v2.
- The lists are read by pages of a hundred. In a project of many thousands of work items, a search without ONESQL looks through the newest ones only.
- When a change of status asks for more, such as a comment or working hours, it says which. Do the rest in ONES.
- Comments are plain text: Markdown in them goes as written.
- Addresses of work items are not drawn as cards with a title. Mentions and tools do work with them.

ONES is a trademark of its owner. The name is used here only to identify the service. This plugin is not made by ONES.
