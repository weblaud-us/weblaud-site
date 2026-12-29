import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { SERVICE_LINKS } from "~/data/home-content";
import CoreCapabilities from "./coreCapabilities";

it("offers cybersecurity on both the desktop strips and mobile accordion", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <CoreCapabilities />
    </MemoryRouter>,
  );

  expect(html).toContain('aria-label="Show Cybersecurity"');
  expect(html).toMatch(/aria-controls="[^"]+-cybersecurity"/);
  expect(SERVICE_LINKS.cybersecurity.to).toBe("/solutions/cybersecurity");
});
