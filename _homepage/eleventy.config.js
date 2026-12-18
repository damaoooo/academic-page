import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { parse as yaml } from "yaml";
import { initSync, parse } from "@retorquere/bibtex-parser";

const parser = new URL("bibtex_parser_bg.wasm", import.meta.resolve("@retorquere/bibtex-parser"));
initSync({ module: readFileSync(parser) });
const bibliography = "../_bibliography/papers.bib";
const assets = "../assets/profile";
const locales = ["en", "zh-Hans", "zh-Hant", "ja"];
const escape = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function translate(value) {
  if (typeof value === "string") return escape(value);
  if (!value?.en) throw Error("Missing English translation: " + JSON.stringify(value));
  return '<span data-i18n="' + escape(JSON.stringify(value)) + '">' + escape(value.en) + "</span>";
}

function papers() {
  const input = readFileSync(bibliography, "utf8");
  const { entries, errors } = parse(input);
  if (errors?.length) throw Error(JSON.stringify(errors));
  const result = {};
  for (const { key, fields, verbatim, input } of entries) {
    if (result[key]) throw Error("Duplicate citation key: " + key);
    result[key] = {
      ...fields,
      title: verbatim.title?.replace(/[{}]/g, ""),
      authors: (fields.author || []).map((a) => a.name || [a.firstName, a.lastName].filter(Boolean).join(" ")),
      download: "data:application/x-bibtex;base64," + Buffer.from(input + "\n").toString("base64"),
    };
  }
  return result;
}

export default function (config) {
  config.addDataExtension("yml", (text) => yaml(text));
  config.addWatchTarget(bibliography);
  config.addWatchTarget(assets);
  config.addPassthroughCopy({ [assets]: "assets/profile" });
  config.addGlobalData("citations", papers);
  config.addFilter("paper", (all, key) => {
    const paper = all[key];
    if (!paper?.title || !paper.doi || !paper.authors.length) throw Error("Check citation in papers.bib: " + key);
    return paper;
  });
  config.addFilter("asset", (file) => {
    const hash = createHash("sha256")
      .update(readFileSync(assets + "/" + file))
      .digest("hex")
      .slice(0, 10);
    return "assets/profile/" + file + "?v=" + hash;
  });
  config.addFilter("icon", (name) => {
    if (!/^[a-z0-9_-]+$/i.test(name)) throw Error("Invalid icon name: " + name);
    const path = "_includes/icons/" + name + ".svg";
    return readFileSync(existsSync(path) ? path : "_includes/icons/brand.svg", "utf8");
  });
  config.addFilter("t", translate);
  config.addFilter("card", (item, field) =>
    translate(
      Object.fromEntries(
        locales.map((lang) => {
          const row = item[lang] || item.en;
          const text = row[field] ?? (field === "title" ? row.tag : undefined);
          if (!text) throw Error("Missing " + item.id + "." + lang + "." + field);
          return [lang, text];
        })
      )
    )
  );
  config.addFilter("urlFor", (directory, label) => {
    const url = directory.find((link) => link.label === label)?.url;
    if (!url) throw Error("Unknown link: " + label);
    return url;
  });
  config.addFilter("settings", (profile, ui) =>
    JSON.stringify({ day: ui.day, night: ui.night, place: { day: profile.day, night: profile.night } }).replaceAll("<", "\\u003c")
  );
  return { templateFormats: ["liquid"], dir: { output: "_site" } };
}
