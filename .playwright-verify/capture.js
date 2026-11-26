async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1400);
  await page.screenshot({ path: ".playwright-verify/r1-desktop.png", animations: "disabled" });

  // Scroll to bottom to verify all .rv reveal
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(400);
  const unrevealed = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter(el => getComputedStyle(el).opacity === "0").length);

  // Scroll to catalog & open modal
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#catalogo").offsetTop - 80, behavior: "instant" }));
  await page.waitForTimeout(400);
  await page.click("#cards .ph");
  await page.waitForTimeout(400);
  await page.screenshot({ path: ".playwright-verify/r1-modal.png", animations: "disabled" });
  await page.click("#md .btn.pri");
  await page.waitForTimeout(300);

  // Open drawer
  await page.click("#cartBtn");
  await page.waitForTimeout(400);
  await page.screenshot({ path: ".playwright-verify/r1-drawer.png", animations: "disabled" });
  await page.click("#cx");
  await page.waitForTimeout(300);

  // Scroll to tracking and test
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#seguimiento").offsetTop - 100, behavior: "instant" }));
  await page.fill("#code", "DT-2026");
  await page.click("#trk");
  await page.waitForTimeout(800);
  await page.screenshot({ path: ".playwright-verify/r1-tracking.png", animations: "disabled" });

  // Mobile view
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: ".playwright-verify/r1-mobile.png", animations: "disabled" });

  return { unrevealed };
}
