import { test } from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { JSDOM } from "jsdom";
import { portfolio } from "../src/data/portfolio.js";

function setupDom() {
  const dom = new JSDOM('<div id="root"></div>');
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.HTMLMediaElement.prototype.play = function () {
    return Promise.resolve();
  };
  window.HTMLMediaElement.prototype.pause = () => {};
  return createRoot(document.getElementById("root"));
}

test("portfolio videos render as vertical frames with posters, no controls, no autoplay", async () => {
  const { VideoCard } = await import("../.test-build/VideoCard.js");
  const videos = [...portfolio.chapters.flatMap(chapter => chapter.videos), ...portfolio.universe.videos];
  for (const video of videos) {
    const html = renderToStaticMarkup(React.createElement(VideoCard, { video }));
    assert.ok(html.includes('class="video-card reel-frame'), video.title);
    assert.ok(video.poster && html.includes(video.poster), `${video.title} poster`);
    assert.ok(html.includes('muted=""'), `${video.title} muted`);
    assert.ok(html.includes('preload="none"'), `${video.title} preload`);
    assert.ok(!html.includes("controls"), `${video.title} controls`);
    assert.ok(!html.toLowerCase().includes("autoplay"), `${video.title} autoplay`);
    assert.equal(html.includes("reel-square"), video.shape === "square", `${video.title} shape`);
  }
  assert.ok(videos.some((video) => video.shape === "square"));
});

test("clicking a frame opens the fullscreen player with sound and controls", async () => {
  const { VideoCard, VideoModalProvider } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  await act(async () =>
    root.render(
      React.createElement(VideoModalProvider, null,
        React.createElement(VideoCard, { video: { title: "Meu projeto", src: "/videos/projeto.mp4" } }),
      ),
    ),
  );
  await act(async () => document.querySelector("button.reel-open").click());
  const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute("aria-label"), "Meu projeto");
  const player = dialog.querySelector("video[controls]");
  assert.ok(player.getAttribute("src").endsWith("/videos/projeto.mp4"));
  assert.equal(player.muted, false);
  assert.ok(dialog.textContent.includes("FECHAR ✕"));
  await act(async () => root.unmount());
});

test("escape closes the player and returns focus to the frame", async () => {
  const { VideoCard, VideoModalProvider } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  await act(async () =>
    root.render(
      React.createElement(VideoModalProvider, null,
        React.createElement(VideoCard, { video: { title: "Meu projeto", src: "/videos/projeto.mp4" } }),
      ),
    ),
  );
  const opener = document.querySelector("button.reel-open");
  await act(async () => { opener.focus(); opener.click(); });
  await act(async () =>
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })),
  );
  assert.equal(document.querySelector('[role="dialog"]'), null);
  assert.equal(document.activeElement, opener);
  await act(async () => root.unmount());
});

test("missing videos render a reserved slot, never a broken player", async () => {
  const module = await import("../.test-build/VideoCard.js").catch(() => null);
  assert.ok(module?.VideoCard, "The video component must exist");
  const html = renderToStaticMarkup(
    React.createElement(module.VideoCard, {
      video: { title: "Projeto", src: "" },
    }),
  );
  assert.ok(!html.includes("<video"));
  assert.ok(!html.includes("reel-open"));
  assert.ok(html.includes("Vídeo em breve"));
});

test("unsupported paths and missing files fall back to a reserved slot", async () => {
  const { VideoCard } = await import("../.test-build/VideoCard.js");
  const invalid = renderToStaticMarkup(
    React.createElement(VideoCard, {
      video: { title: "Projeto", src: "javascript:alert(1)" },
    }),
  );
  assert.ok(!invalid.includes("<video"));
  const dom = new JSDOM('<div id="root"></div>');
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(document.getElementById("root"));
  await act(async () =>
    root.render(
      React.createElement(VideoCard, {
        video: { title: "Projeto", src: "/videos/ausente.mp4" },
      }),
    ),
  );
  await act(async () =>
    document.querySelector("video").dispatchEvent(new window.Event("error")),
  );
  assert.equal(document.querySelector("video"), null);
  assert.ok(document.body.textContent.includes("Vídeo em breve"));
  await act(async () => root.unmount());
});

test("closing a contents folder pauses its video", async () => {
  const { VideoCard } = await import("../.test-build/VideoCard.js");
  const dom = new JSDOM('<div id="root"></div>');
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let pauses = 0;
  window.HTMLMediaElement.prototype.pause = () => {
    pauses++;
  };
  const root = createRoot(document.getElementById("root"));
  await act(async () =>
    root.render(
      React.createElement(
        "div",
        { className: "ftp-band-fold" },
        React.createElement(VideoCard, {
          video: { title: "Projeto", src: "/videos/video.mp4" },
        }),
      ),
    ),
  );
  await act(async () => {
    document.querySelector(".ftp-band-fold").hidden = true;
  });
  assert.equal(pauses, 1);
  await act(async () => root.unmount());
});

test("a folder stage switches videos from its list", async () => {
  const { StageCollection } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  const videos = [1, 2, 3].map((n) => ({ id: String(n), title: `Projeto ${n}`, src: `/videos/p${n}.mp4` }));
  await act(async () => root.render(React.createElement(StageCollection, { videos, title: "Projetos" })));
  assert.equal(document.querySelectorAll(".stage-reel").length, 1);
  const items = document.querySelectorAll(".stage-item");
  assert.equal(items.length, 3);
  assert.equal(items[0].getAttribute("aria-pressed"), "true");
  await act(async () => items[2].click());
  assert.equal(document.querySelectorAll(".stage-item")[2].getAttribute("aria-pressed"), "true");
  assert.equal(document.querySelectorAll(".stage-item")[0].getAttribute("aria-pressed"), "false");
  assert.ok(document.querySelector(".stage-reel video").getAttribute("src").endsWith("/videos/p3.mp4"));
  await act(async () => root.unmount());
});

test("a folder with one video shows the stage and a single list item", async () => {
  const { StageCollection } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  await act(async () =>
    root.render(React.createElement(StageCollection, { videos: [{ id: "1", title: "Único", src: "/videos/u.mp4" }], title: "Projetos" })),
  );
  assert.equal(document.querySelectorAll(".stage-reel").length, 1);
  assert.equal(document.querySelectorAll(".stage-item").length, 1);
  await act(async () => root.unmount());
});

test("marquee repeats the words and stays hidden from screen readers", async () => {
  const { Marquee } = await import("../.test-build/VideoCard.js");
  const html = renderToStaticMarkup(React.createElement(Marquee, { words: ["CRIAÇÃO", "NARRATIVA"] }));
  assert.ok(html.includes('class="marquee"'));
  assert.ok(html.includes('aria-hidden="true"'));
  assert.ok(html.split("CRIAÇÃO").length - 1 >= 4);
});

test("play cursor stays off without a fine pointer", async () => {
  const { PlayCursor } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  await act(async () => root.render(React.createElement(PlayCursor)));
  assert.equal(document.querySelector(".play-cursor"), null);
  window.matchMedia = (q) => ({ matches: q === "(pointer: fine)", addEventListener() {}, removeEventListener() {} });
  await act(async () => root.render(React.createElement("div", null, React.createElement(PlayCursor, { key: "b" }))));
  assert.ok(document.querySelector(".play-cursor"));
  await act(async () => root.unmount());
});

test("a fullscreen file that fails shows the coming-soon state instead of a broken player", async () => {
  const { VideoCard, VideoModalProvider } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  await act(async () =>
    root.render(React.createElement(VideoModalProvider, null,
      React.createElement(VideoCard, { video: { title: "Sumiu", src: "/videos/sumiu.mp4" } }))),
  );
  await act(async () => document.querySelector("button.reel-open").click());
  await act(async () => document.querySelector(".video-modal video").dispatchEvent(new window.Event("error")));
  const dialog = document.querySelector('[role="dialog"]');
  assert.ok(!dialog.querySelector("video"), "no broken player");
  assert.ok(dialog.textContent.includes("Vídeo em breve"));
  await act(async () => root.unmount());
});

test("the page behind the fullscreen player is inert and does not scroll", async () => {
  const { VideoCard, VideoModalProvider } = await import("../.test-build/VideoCard.js");
  const root = setupDom();
  await act(async () =>
    root.render(React.createElement(VideoModalProvider, null,
      React.createElement(VideoCard, { video: { title: "P", src: "/videos/p.mp4" } }))),
  );
  const page = document.querySelector(".video-modal-page");
  assert.ok(page && !page.hasAttribute("inert"));
  await act(async () => document.querySelector("button.reel-open").click());
  assert.ok(page.hasAttribute("inert"));
  assert.equal(document.documentElement.style.overflow, "hidden");
  await act(async () => document.querySelector(".video-modal-close").click());
  assert.ok(!page.hasAttribute("inert"));
  assert.equal(document.documentElement.style.overflow, "");
  await act(async () => root.unmount());
});
