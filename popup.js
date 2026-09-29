/* global chrome, MarkscopeSearch */

"use strict";

const els = {
  search: document.getElementById("search"),
  clear: document.getElementById("clear-search"),
  status: document.getElementById("status"),
  resultCount: document.getElementById("result-count"),
  bookmarkCount: document.getElementById("bookmark-count"),
  resultsHeading: document.getElementById("results-heading"),
  resultsRegion: document.getElementById("results-region"),
  results: document.getElementById("results"),
  empty: document.getElementById("empty-state"),
  template: document.getElementById("result-template"),
  manage: document.getElementById("manage-bookmarks")
};

const state = {
  bookmarks: [],
  visible: [],
  activeIndex: -1,
  renderTimer: null
};

function pluralize(count, singular, plural = `${singular}s`) {
  return `${count.toLocaleString()} ${count === 1 ? singular : plural}`;
}

function initialsFor(domain) {
  const name = domain.split(".").filter(Boolean)[0] || "bookmark";
  return name.slice(0, 2).toLocaleUpperCase();
}

function colorFor(value) {
  let hash = 0;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return `hsl(${Math.abs(hash) % 360} 44% 37%)`;
}

function appendHighlighted(container, text, rawQuery) {
  const query = MarkscopeSearch.normalize(rawQuery);
  const normalizedText = MarkscopeSearch.normalize(text);
  const index = query && !query.includes(" ") ? normalizedText.indexOf(query) : -1;

  if (index < 0) {
    container.textContent = text;
    return;
  }

  container.append(document.createTextNode(text.slice(0, index)));
  const mark = document.createElement("mark");
  mark.textContent = text.slice(index, index + query.length);
  container.append(mark, document.createTextNode(text.slice(index + query.length)));
}

function setActive(index, shouldScroll = false) {
  const options = [...els.results.querySelectorAll(".result")];
  if (!options.length) {
    state.activeIndex = -1;
    els.search.removeAttribute("aria-activedescendant");
    return;
  }

  state.activeIndex = (index + options.length) % options.length;
  options.forEach((option, optionIndex) => {
    option.setAttribute("aria-selected", String(optionIndex === state.activeIndex));
  });

  const active = options[state.activeIndex];
  els.search.setAttribute("aria-activedescendant", active.id);
  if (shouldScroll) active.scrollIntoView({ block: "nearest" });
}

function render(items) {
  state.visible = items;
  state.activeIndex = -1;
  els.results.replaceChildren();
  els.empty.hidden = items.length > 0;
  els.resultsRegion.classList.toggle("is-empty", items.length === 0);
  els.search.setAttribute("aria-expanded", String(items.length > 0));

  const query = els.search.value.trim();
  const fragment = document.createDocumentFragment();

  items.forEach((item, index) => {
    const node = els.template.content.firstElementChild.cloneNode(true);
    node.id = `bookmark-result-${index}`;
    node.dataset.index = String(index);
    node.dataset.url = item.url;
    node.setAttribute("aria-label", `${item.title}, ${item.domain}, in ${item.path}`);

    const glyph = node.querySelector(".site-glyph");
    glyph.textContent = initialsFor(item.domain);
    glyph.style.setProperty("--site-color", colorFor(item.domain));

    appendHighlighted(node.querySelector(".result-title"), item.title, query);
    node.querySelector(".result-domain").textContent = item.domain;
    node.querySelector(".result-path").textContent = item.path;
    fragment.appendChild(node);
  });

  els.results.appendChild(fragment);
  if (items.length) setActive(0);

  if (items.length) {
    els.status.textContent = "Best matches";
    els.resultCount.textContent = pluralize(items.length, "result");
  } else {
    els.status.textContent = "No matches";
    els.resultCount.textContent = "";
  }
}

function updateResults() {
  const query = els.search.value.trim();
  els.clear.hidden = !query;
  els.resultsHeading.hidden = !query;
  els.resultsRegion.hidden = !query;
  if (!query) {
    state.visible = [];
    state.activeIndex = -1;
    els.results.replaceChildren();
    els.empty.hidden = true;
    els.search.setAttribute("aria-expanded", "false");
    els.search.removeAttribute("aria-activedescendant");
    return;
  }
  render(MarkscopeSearch.rank(state.bookmarks, query));
}

function scheduleUpdate() {
  window.clearTimeout(state.renderTimer);
  state.renderTimer = window.setTimeout(updateResults, 45);
}

function openBookmark(url, active = true) {
  if (url) chrome.tabs.create({ url, active });
}

function clearSearch() {
  els.search.value = "";
  updateResults();
  els.search.focus();
}

els.search.addEventListener("input", scheduleUpdate);
els.search.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    const direction = event.key === "ArrowDown" ? 1 : -1;
    setActive(state.activeIndex + direction, true);
    event.preventDefault();
  } else if (event.key === "Enter" && state.activeIndex >= 0) {
    openBookmark(state.visible[state.activeIndex]?.url, !event.altKey);
    event.preventDefault();
  } else if (event.key === "Escape" && els.search.value) {
    clearSearch();
    event.preventDefault();
  }
});

els.clear.addEventListener("click", clearSearch);

els.results.addEventListener("pointermove", (event) => {
  const result = event.target.closest(".result");
  if (result) setActive(Number(result.dataset.index));
});

els.results.addEventListener("click", (event) => {
  const result = event.target.closest(".result");
  if (result) openBookmark(result.dataset.url);
});

els.results.addEventListener("auxclick", (event) => {
  const result = event.target.closest(".result");
  if (result && event.button === 1) openBookmark(result.dataset.url, false);
});

els.manage.addEventListener("click", () => chrome.tabs.create({ url: "chrome://bookmarks/" }));

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === "k") {
    els.search.focus();
    els.search.select();
    event.preventDefault();
  }
});

async function init() {
  try {
    const tree = await chrome.bookmarks.getTree();
    state.bookmarks = MarkscopeSearch.buildIndex(tree);
    els.bookmarkCount.textContent = state.bookmarks.length.toLocaleString();
    els.bookmarkCount.setAttribute("aria-label", pluralize(state.bookmarks.length, "bookmark"));
    updateResults();
  } catch (error) {
    console.error("Could not index bookmarks", error);
    els.status.textContent = "Could not load bookmarks";
    els.resultCount.textContent = "Check extension permissions";
  } finally {
    els.search.focus();
  }
}

init();
