import { describe, expect, it } from "vitest";
import { extractGeneric, extractInstagramEmbed, extractYouTube, instagramCaption, instagramCode, isVideoCdn, videoPlatform, youtubeId } from "../video";

describe("videoPlatform", () => {
  it("herkent de bekende platforms", () => {
    expect(videoPlatform("https://vm.tiktok.com/ZM123/")).toBe("tiktok");
    expect(videoPlatform("https://www.youtube.com/shorts/abc123DEF45")).toBe("youtube");
    expect(videoPlatform("https://youtu.be/abc123DEF45")).toBe("youtube");
    expect(videoPlatform("https://www.instagram.com/reel/C1abcDEF/")).toBe("instagram");
    expect(videoPlatform("https://fb.watch/abc/")).toBe("facebook");
    expect(videoPlatform("https://nl.pinterest.com/pin/123/")).toBe("pinterest");
    expect(videoPlatform("https://www.kookfilmpjes.nl/v/1")).toBe("other");
    expect(videoPlatform("geen link")).toBeNull();
    expect(videoPlatform("ftp://x.nl")).toBeNull();
  });
  it("laat nep-domeinen niet door", () => {
    expect(videoPlatform("https://tiktok.com.evil.nl/x")).toBe("other");
  });
});

describe("ids", () => {
  it("youtube", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=abc123DEF45&t=1")).toBe("abc123DEF45");
    expect(youtubeId("https://youtube.com/shorts/abc123DEF45?si=x")).toBe("abc123DEF45");
    expect(youtubeId("https://youtu.be/abc123DEF45")).toBe("abc123DEF45");
  });
  it("instagram", () => {
    expect(instagramCode("https://www.instagram.com/reel/C1abcDEF/?igsh=x")).toBe("C1abcDEF");
    expect(instagramCode("https://www.instagram.com/p/Cx-y_z12/")).toBe("Cx-y_z12");
  });
});

describe("uitlezen", () => {
  it("YouTube-beschrijving uit de pagina", () => {
    const html = `<meta property="og:title" content="Snelle pasta"><script>var x={"videoDetails":{"title":"Snelle pasta","shortDescription":"Ingrediënten:\\n200 g pasta\\n1 ui","author":"KokKanaal"}}</script>`;
    const v = extractYouTube(html, "abc123DEF45")!;
    expect(v.title).toBe("Snelle pasta");
    expect(v.caption).toBe("Ingrediënten:\n200 g pasta\n1 ui");
    expect(v.author).toBe("KokKanaal");
    expect(v.thumbnail).toBe("https://i.ytimg.com/vi/abc123DEF45/hqdefault.jpg");
  });
  it("Instagram og:description zonder likes ervoor", () => {
    expect(instagramCaption('1,234 likes, 56 comments - koken.met.sam on March 1, 2024: "Pasta pesto\n200 g pasta". ')).toEqual({ author: "koken.met.sam", caption: "Pasta pesto\n200 g pasta" });
    expect(instagramCaption("Gewoon tekst")).toEqual({ author: "", caption: "Gewoon tekst" });
  });
  it("Instagram embed-pagina", () => {
    const html = `<img class="EmbeddedMediaImage" src="https://scontent.cdninstagram.com/a.jpg?x=1&amp;y=2"><div class="Caption"><a class="CaptionUsername" href="#">sam</a> Pasta pesto<br/>200 g pasta<br />1 ui<div class="CaptionComments">`;
    const v = extractInstagramEmbed(html)!;
    expect(v.caption).toBe("Pasta pesto\n200 g pasta\n1 ui");
    expect(v.thumbnail).toBe("https://scontent.cdninstagram.com/a.jpg?x=1&y=2");
  });
  it("algemene meta-tags", () => {
    const v = extractGeneric(`<meta property="og:title" content="Taart &amp; zo"><meta name="description" content="Lekker">`)!;
    expect(v).toEqual({ title: "Taart & zo", caption: "Lekker", author: "", thumbnail: "" });
    expect(extractGeneric("<p>niets</p>")).toBeNull();
  });
  it("plaatjes alleen van bekende servers", () => {
    expect(isVideoCdn("https://i.ytimg.com/vi/x/hq.jpg")).toBe(true);
    expect(isVideoCdn("https://scontent-ams2-1.cdninstagram.com/a.jpg")).toBe(true);
    expect(isVideoCdn("https://evil.nl/ytimg.com.jpg")).toBe(false);
  });
});
