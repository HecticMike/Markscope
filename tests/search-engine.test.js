const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "search-engine.js"), "utf8");
const context = { URL };
context.globalThis = context;
vm.runInNewContext(source, context);
const engine = context.MarkscopeSearch;

const tree = [
  {
    id: "0",
    title: "",
    children: [
      {
        id: "1",
        parentId: "0",
        title: "Bookmarks bar",
        children: [
          {
            id: "10",
            parentId: "1",
            title: "Design",
            children: [
              {
                id: "11",
                parentId: "10",
                title: "Figma Help Centre",
                url: "https://help.figma.com/hc/en-us",
                dateAdded: 100
              }
            ]
          },
          {
            id: "12",
            parentId: "1",
            title: "Example",
            url: "https://example.com/design-notes",
            dateAdded: 200
          }
        ]
      }
    ]
  }
];

test("buildIndex creates domain and complete folder context", () => {
  const index = engine.buildIndex(tree);
  assert.equal(index.length, 2);
  assert.equal(index[0].domain, "help.figma.com");
  assert.equal(index[0].path, "Bookmarks bar / Design");
});

test("rank favours a title match over a URL-only match", () => {
  const index = engine.buildIndex(tree);
  const results = engine.rank(index, "design");
  assert.equal(results[0].title, "Figma Help Centre");
  assert.equal(results[1].title, "Example");
});

test("multi-word queries may match across fields", () => {
  const index = engine.buildIndex(tree);
  const results = engine.rank(index, "figma design");
  assert.equal(results.length, 1);
  assert.equal(results[0].title, "Figma Help Centre");
});

test("normalize makes accented searches forgiving", () => {
  assert.equal(engine.normalize("  São   Tomé "), "sao tome");
});
