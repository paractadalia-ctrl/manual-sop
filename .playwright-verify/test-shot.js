async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const t0 = Date.now();
  const cdp = await page.context().newCDPSession(page);
  const res = await cdp.send("Page.captureScreenshot", { format: "png" });
  const fs = require("fs");
  fs.writeFileSync(".playwright-verify/r1-desktop.png", Buffer.from(res.data, "base64"));

  // Check unrevealed after scroll
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(300);
  const unrevealed = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter(el => getComputedStyle(el).opacity === "0").length);

  // Catalog + Modal
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#catalogo").offsetTop - 80, behavior: "instant" }));
  await page.waitForTimeout(400);
  await page.click("#cards .ph");
  await page.waitForTimeout(400);
  const resModal = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(".playwright-verify/r1-modal.png", Buffer.from(resModal.data, "base64"));
  await page.click("#md .btn.pri");
  await page.waitForTimeout(300);

  // Drawer
  await page.click("#cartBtn");
  await page.waitForTimeout(500);
  const resDrawer = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(".playwright-verify/r1-drawer.png", Buffer.from(resDrawer.data, "base64"));
  await page.click("#cx");
  await page.waitForTimeout(300);

  // Tracking
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#seguimiento").offsetTop - 100, behavior: "instant" }));
  await page.fill("#code", "DT-2026");
  await page.click("#trk");
  await page.waitForTimeout(900);
  const resTrk = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(".playwright-verify/r1-tracking.png", Buffer.from(resTrk.data, "base64"));

  // Mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
  const resMob = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(".playwright-verify/r1-mobile.png", Buffer.from(resMob.data, "base64"));

  return { elapsedMs: Date.now() - t0, unrevealed };
}
