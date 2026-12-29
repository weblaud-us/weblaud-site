import { describe, expect, it } from "vitest";
import { optimizeMediaUrl, teamPortraitUrl, teamShareImage } from "./media";

const AVATAR =
  "https://res.cloudinary.com/dh3gacfhp/image/upload/v1786385535/team-avatars/abc-shoaib.png";

describe("team images", () => {
  it("uses the studio crop for only its exact upload and leaves candids alone", () => {
    const original = AVATAR.replace("abc-shoaib.png", "cb7a064a-afc5-45af-bdc1-f5dbe98fa0d8-portrait.png");
    const portrait = teamPortraitUrl(original, 320);
    expect(portrait).toContain("/c_crop,g_north_west,x_406,y_338,w_292,h_365/f_auto,q_auto,c_limit,w_320/");
    expect(teamPortraitUrl(portrait, 480)).toBe(portrait);
    expect(teamShareImage(original, "/fallback")).toContain("w_292,h_365/f_auto,q_auto,c_pad");
    expect(optimizeMediaUrl(original, 720)).not.toContain("c_crop");
    expect(teamPortraitUrl(original.replace("team-avatars", "team-stories"), 320)).not.toContain("c_crop");
    expect(teamPortraitUrl(original.replace("cb7a064a-afc5-45af-bdc1-f5dbe98fa0d8", "replacement"), 320)).toContain("g_face");
  });

  it("crops original portraits at 4:5 and pads the social preview", () => {
    const portrait = teamPortraitUrl(AVATAR, 480);
    expect(portrait).toContain("/f_auto,q_auto,c_thumb,g_face,z_0.22,w_480,h_600/");
    expect(teamShareImage(AVATAR, "/fallback")).toContain("w_1200,h_630");
    expect(teamPortraitUrl(portrait, 720)).toBe(portrait);
    expect(teamShareImage(portrait, "/fallback")).toBe("/fallback");
  });

  it("leaves other hosts unchanged and provides a fallback for missing portraits", () => {
    const url = "https://photos.example.org/image/upload/person.png";
    expect(teamPortraitUrl(url, 480)).toBe(url);
    expect(teamShareImage(undefined, "/fallback")).toBe("/fallback");
  });
});

describe("optimizeMediaUrl", () => {
  it("adds format, quality and a width cap to Cloudinary upload URLs", () => {
    expect(optimizeMediaUrl(AVATAR, 640)).toBe(
      "https://res.cloudinary.com/dh3gacfhp/image/upload/f_auto,q_auto,c_limit,w_640/v1786385535/team-avatars/abc-shoaib.png",
    );
  });

  it("handles URLs without a version segment", () => {
    expect(
      optimizeMediaUrl("https://res.cloudinary.com/x/image/upload/projects/a.jpg", 800),
    ).toBe("https://res.cloudinary.com/x/image/upload/f_auto,q_auto,c_limit,w_800/projects/a.jpg");
  });

  it("leaves already-transformed URLs alone", () => {
    const transformed =
      "https://res.cloudinary.com/x/image/upload/w_300,c_fill/v1/projects/a.jpg";
    expect(optimizeMediaUrl(transformed, 800)).toBe(transformed);
  });

  it("passes non-Cloudinary and empty URLs through unchanged", () => {
    expect(optimizeMediaUrl("http://127.0.0.1:4000/uploads/a.png", 640)).toBe(
      "http://127.0.0.1:4000/uploads/a.png",
    );
    expect(optimizeMediaUrl("https://res.cloudinary.com/x/raw/upload/v1/cv.pdf", 640)).toBe(
      "https://res.cloudinary.com/x/raw/upload/v1/cv.pdf",
    );
    expect(optimizeMediaUrl("", 640)).toBe("");
  });
});
