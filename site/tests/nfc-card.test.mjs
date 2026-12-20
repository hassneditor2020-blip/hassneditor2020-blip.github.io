import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";

const output = new URL("../out/", import.meta.url);

test("contact file uses interoperable vCard 3 with real CRLF and approved public data", async () => {
  const bytes = await fs.readFile(new URL("Hassn-Editor.vcf", output));
  const text = bytes.toString("utf8");
  assert.doesNotMatch(text, /\\r|\\n|(?<!\r)\n|\r(?!\n)/);
  const lines = text.split("\r\n");
  assert.equal(lines.at(-1), "", "The final content line must end with CRLF");
  assert.deepEqual(lines.slice(0, 2), ["BEGIN:VCARD", "VERSION:3.0"]);
  assert.equal(lines.at(-2), "END:VCARD");
  for (const line of lines) assert.ok(Buffer.byteLength(line) <= 75, line);
  for (const line of ["FN:Hassn Editor", "N:Editor;Hassn;;;", "TEL;TYPE=CELL,VOICE:+971505918238", "EMAIL;TYPE=INTERNET,WORK:hassneditor2020@gmail.com", "URL:https://hassneditor.com", "item1.URL:https://hassneditor.com/works", "item2.URL:https://www.instagram.com/hassn.editor/"]) assert.ok(lines.includes(line), line);
});

test("both exported contact pages keep the form and SEO while exposing the NFC actions", async () => {
  for (const prefix of ["", "en/"]) {
    const html = await fs.readFile(new URL(`${prefix}contact.html`, output), "utf8");
    const card = html.match(/<section[^>]*id="business-card"[\s\S]*?<\/section>/)?.[0];
    assert.ok(card, prefix);
    assert.ok(html.indexOf('id="business-card"') < html.indexOf('id="contact-content"'));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    for (const href of ["/Hassn-Editor.vcf", "https://wa.me/971505918238", "tel:+971505918238", "https://www.instagram.com/hassn.editor/", `/${prefix}works`, "mailto:hassneditor2020@gmail.com"]) assert.ok(card.includes(`href="${href}"`), href);
    assert.match(card, /type="text\/vcard"/);
    assert.match(card, /role="status" aria-live="polite"/);
    assert.match(card, /Video Editor · Motion Designer · Videographer/);
    assert.match(card, /<button[^>]*>.*?<svg/);
    assert.doesNotMatch(card, /<iframe|<video|backdrop-filter|loading="lazy"/);
    const form = html.match(/<form id="project-brief-form"[\s\S]*?<\/form>/)?.[0];
    assert.ok(form);
    assert.equal((form.match(/\brequired=""/g) || []).length, 3);
    assert.match(form, /<details class="optional-brief">/);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://hassneditor.com/${prefix}contact"`));
    for (const code of ["ar", "en", "x-default"]) assert.ok(html.includes(`hrefLang="${code}"`) || html.includes(`hreflang="${code}"`));
    assert.match(html, /name="google-site-verification"/);
    assert.match(html, /"@type":"ContactPage"/);
    assert.match(html, /"@type":"BreadcrumbList"/);
  }
});
