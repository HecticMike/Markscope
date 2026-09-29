/* global globalThis */

(function exposeSearchEngine(root) {
  "use strict";

  const ROOT_LABELS = {
    "0": "All bookmarks",
    "1": "Bookmarks bar",
    "2": "Other bookmarks",
    "3": "Mobile bookmarks"
  };

  const compactWhitespace = (value) => String(value || "").trim().replace(/\s+/g, " ");

  function normalize(value) {
    return compactWhitespace(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase();
  }

  function labelFor(node) {
    return compactWhitespace(node.title) || ROOT_LABELS[node.id] || "Untitled";
  }

  function safeUrlDetails(url) {
    try {
      const parsed = new URL(url);
      return {
        domain: parsed.hostname.replace(/^www\./, "") || parsed.protocol.replace(":", ""),
        searchableUrl: decodeURIComponent(url)
      };
    } catch (_error) {
      return { domain: "bookmark", searchableUrl: url };
    }
  }

  function buildIndex(treeNodes) {
    const bookmarks = [];
    const visit = (node, folders) => {
      const title = labelFor(node);

      if (node.url) {
        const { domain, searchableUrl } = safeUrlDetails(node.url);
        const path = folders.length ? folders.join(" / ") : ROOT_LABELS["0"];
        bookmarks.push({
          id: node.id,
          title,
          url: node.url,
          domain,
          path,
          dateAdded: Number(node.dateAdded) || 0,
          search: {
            title: normalize(title),
            domain: normalize(domain),
            path: normalize(path),
            url: normalize(searchableUrl)
          }
        });
      }

      const nextFolders = node.parentId === undefined ? folders : [...folders, title];
      for (const child of node.children || []) {
        visit(child, nextFolders);
      }
    };

    for (const rootNode of treeNodes || []) {
      visit(rootNode, []);
    }
    return bookmarks;
  }

  function tokenScore(token, item) {
    let score = 0;
    const title = item.search.title;
    const domain = item.search.domain;
    const path = item.search.path;
    const url = item.search.url;

    if (title === token) score = Math.max(score, 500);
    if (title.startsWith(token)) score = Math.max(score, 280);
    if (new RegExp(`(^|\\s)${escapeRegExp(token)}`).test(title)) score = Math.max(score, 220);
    if (title.includes(token)) score = Math.max(score, 150);
    if (domain === token) score = Math.max(score, 200);
    if (domain.startsWith(token)) score = Math.max(score, 160);
    if (domain.includes(token)) score = Math.max(score, 110);
    if (path.includes(token)) score = Math.max(score, 70);
    if (url.includes(token)) score = Math.max(score, 45);

    return score;
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function rank(bookmarks, rawQuery, limit = 60) {
    const query = normalize(rawQuery);
    if (!query) return [];

    const tokens = query.split(" ").filter(Boolean);
    const matches = [];

    for (const item of bookmarks) {
      let score = 0;
      let matched = true;
      for (const token of tokens) {
        const nextScore = tokenScore(token, item);
        if (!nextScore) {
          matched = false;
          break;
        }
        score += nextScore;
      }

      if (!matched) continue;
      if (item.search.title === query) score += 650;
      else if (item.search.title.startsWith(query)) score += 240;
      else if (item.search.title.includes(query)) score += 100;
      score += Math.min(item.dateAdded / 1e13, 18);
      matches.push({ item, score });
    }

    return matches
      .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
      .slice(0, limit)
      .map(({ item }) => item);
  }

  root.MarkscopeSearch = { buildIndex, normalize, rank };
})(globalThis);
