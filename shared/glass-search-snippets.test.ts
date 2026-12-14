import { describe, expect, it } from "vitest";
import { correctGlassSearchTitle, excludeServiceUtilitySnippets } from "./glass-search-snippets";
import { getGlassServiceSeoOverride } from "./glass-seo";

describe("scoped search listing cleanup", () => {
  it.each(["services", "services-window-repair", "services-door-installation"])(
    "removes only Monroe from the requested title: %s",
    (slug) => {
      expect(
        correctGlassSearchTitle(slug, "Service in Charlotte & Monroe, NC | Glass & Door Pro"),
      ).toBe("Service in Charlotte, NC | Glass & Door Pro");
    },
  );

  it("uses local repair and installation copy while preserving the frameless listing", () => {
    expect(getGlassServiceSeoOverride("services-window-repair")?.description).toBe(
      "Get window repair in Charlotte, NC for foggy panes, broken seals, cracked glass, and faulty hardware. Ask Doug if your window can be repaired.",
    );
    expect(getGlassServiceSeoOverride("services-door-installation")?.description).toBe(
      "Need a new entry, patio, or storm door in Charlotte, NC? Doug measures the opening and installs your door for a secure fit and smooth operation.",
    );
    expect(getGlassServiceSeoOverride("services-frameless-showers")).toEqual({
      title: "Frameless Glass Shower Door Installation Charlotte NC",
      description:
        "Custom frameless glass shower doors measured, built and installed by Doug, with 15+ years of experience. Serving Charlotte, Matthews, Indian Trail, Waxhaw & Monroe.",
      unbrandedTitle: true,
    });
  });

  it("does not affect frameless, window installation, or other routes", () => {
    for (const path of [
      "/",
      "/services/frameless-showers",
      "/services/window-installation",
      "/service-areas",
    ]) {
      expect(excludeServiceUtilitySnippets(path)).toBe(false);
    }
    expect(excludeServiceUtilitySnippets("/services/")).toBe(true);
    expect(excludeServiceUtilitySnippets("/service-areas/monroe")).toBe(true);
    expect(excludeServiceUtilitySnippets("/service-areas/wesley-chapel/")).toBe(true);
    expect(excludeServiceUtilitySnippets("/service-areas/waxhaw?source=search")).toBe(true);
    expect(correctGlassSearchTitle("services-frameless-showers", "Charlotte & Monroe, NC")).toBe(
      "Charlotte & Monroe, NC",
    );
  });
});
