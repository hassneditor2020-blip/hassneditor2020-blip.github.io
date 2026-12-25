// Run after npm run build:github. Exercise the same static HTML that Pages serves.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const origin = "https://hassneditor.com";
const read = name => readFileSync(new URL("../out/" + name, import.meta.url), "utf8");
const entries = file => [...read(file).matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
const field = (entry, name) => entry.match(new RegExp("<" + name + "(?: [^>]*)?>([^<]+)</" + name + ">"))?.[1];
const pages = entries("sitemap.xml").map(entry => field(entry, "loc"));
const videos = entries("video-sitemap.xml");
const watchPages = new Set(videos.map(entry => field(entry, "loc")));
const htmlFor = url => read((new URL(url).pathname.slice(1) || "index") + ".html");
const objects = html => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .flatMap(([, data]) => JSON.parse(data)).flatMap(obj => obj["@graph"] || obj);

test("sitemaps and bilingual links resolve to unique, indexable apex pages", () => {
  const robots = read("robots.txt");
  for (const filename of ["sitemap.xml", "video-sitemap.xml"]) assert.ok(robots.includes("Sitemap: " + origin + "/" + filename));
  assert.equal(pages.length, new Set(pages).size);
  assert.ok(pages.length > 0);
  const seenTitles = new Set();
  const seenDescriptions = new Set();
  for (const url of pages) {
    assert.equal(new URL(url).origin, origin);
    const html = htmlFor(url);
    assert.ok(html.includes('rel="canonical" href="' + url + '"'), url);
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1, url);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, url);
    assert.ok(!/<meta[^>]+(?:robots|googlebot)[^>]+noindex/i.test(html), url);
    assert.ok(!/(?:href|src)="(?:https?:)?\/\/www\.hassneditor\.com\b/i.test(html), url);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !seenTitles.has(title), "Check title on " + url);
    assert.ok(description && !seenDescriptions.has(description), "Check description on " + url);
    seenTitles.add(title);
    seenDescriptions.add(description);
    const local = url.slice(origin.length).replace(/^\/en(\/|$)/, "$1");
    for (const [language, prefix] of [["ar", ""], ["en", "/en"], ["x-default", ""]]) {
      const alternate = origin + prefix + local;
      assert.ok(pages.includes(alternate), alternate);
      assert.ok(html.toLowerCase().includes('hreflang="' + language + '" href="' + alternate + '"'), url);
    }
    assert.equal(objects(html).filter(obj => obj["@type"] === "VideoObject").length, watchPages.has(url) ? 1 : 0, url);
  }
});

test("watch pages expose the same primary video, poster, date and duration as the video sitemap", () => {
  assert.ok(videos.length > 0);
  assert.equal(videos.length, watchPages.size);
  for (const entry of videos) {
    const url = field(entry, "loc");
    assert.ok(pages.includes(url), url);
    const html = htmlFor(url);
    const graph = objects(html);
    const video = graph.find(obj => obj["@type"] === "VideoObject");
    assert.ok(video && graph.some(obj => obj["@type"] === "WebPage" && obj.mainEntity?.["@id"] === video["@id"]), url);
    assert.equal(video.url, url);
    assert.equal(video.thumbnailUrl[0], field(entry, "video:thumbnail_loc"), url);
    assert.equal(video.uploadDate, field(entry, "video:publication_date"), url);
    assert.match(video.uploadDate, /T\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/, url);
    assert.ok(Number.isFinite(Date.parse(video.uploadDate)), url);
    const duration = Number(field(entry, "video:duration"));
    assert.ok(duration > 0 && Number.isInteger(duration), url);
    assert.equal(video.duration, "PT" + duration + "S", url);
    if (video.embedUrl) {
      assert.equal(video.embedUrl, field(entry, "video:player_loc"), url);
      const player = html.match(/<iframe\b[^>]*>/)?.[0];
      assert.ok(player?.includes('src="' + video.embedUrl + '"') && player.includes('loading="eager"'), url);
      assert.ok(html.indexOf(player) < html.indexOf("<h1"), url);
    } else {
      assert.equal(video.contentUrl, field(entry, "video:content_loc"), url);
      assert.ok(html.includes('<source src="' + new URL(video.contentUrl).pathname + '"'), url);
      assert.ok(html.includes('poster="' + new URL(video.thumbnailUrl[0]).pathname + '"'), url);
    }
  }
});

test("important service pages and videos are linked without JavaScript in both languages", () => {
  for (const prefix of ["", "/en"]) {
    for (const [from, to] of [
      ["", "/showreel"], ["/contact", "/videographer-dubai"], ["/contact", "/works"],
      ["/works", "/works/fm-restaurant-ajman-live-event-video"],
      ["/videographer-ajman", "/works/diamond-restaurant-ajman-cinematic-reel"],
    ]) {
      assert.ok(htmlFor(origin + prefix + from).includes('href="' + prefix + to + '"'), prefix + to);
    }
    for (const url of pages.filter(url => /\/(?:projects|works)\/[^/]+$/.test(url))) {
      assert.ok(watchPages.has(url), url);
    }
  }
});
