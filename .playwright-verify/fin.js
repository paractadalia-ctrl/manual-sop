async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const c = document.getElementById("bg");
    if (c) c.style.display = "none";
    const g = document.querySelector(".grain");
    if (g) g.style.display = "none";
  });
  await page.screenshot({ path: ".playwright-verify/r2-desktop.png", animations: "disabled", timeout: 10000 });

  // Scroll down & verify all .rv reveal
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(150);
  const unrevealed = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter(el => getComputedStyle(el).opacity === "0").length);

  // Catalog + Modal
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#catalogo").offsetTop - 80, behavior: "instant" }));
  await page.screenshot({ path: ".playwright-verify/r2-catalog.png", animations: "disabled", timeout: 10000 });

  await page.click("#cards .ph");
  await page.waitForTimeout(200);
  await page.screenshot({ path: ".playwright-verify/r2-modal.png", animations: "disabled", timeout: 10000 });
  await page.click("#md .btn.pri");
  await page.waitForTimeout(150);

  // Drawer
  await page.click("#cartBtn");
  await page.waitForTimeout(250);
  await page.screenshot({ path: ".playwright-verify/r2-drawer.png", animations: "disabled", timeout: 10000 });
  await page.click("#cx");

  // Coverage
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#cobertura").offsetTop - 80, behavior: "instant" }));
  await page.click("#zones .zone:nth-child(3)");
  await page.waitForTimeout(150);
  await page.screenshot({ path: ".playwright-verify/r2-coverage.png", animations: "disabled", timeout: 10000 });

  // Tracking
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#seguimiento").offsetTop - 100, behavior: "instant" }));
  await page.fill("#code", "DT-2026");
  await page.click("#trk");
  await page.waitForTimeout(150);
  await page.screenshot({ path: ".playwright-verify/r2-tracking.png", animations: "disabled", timeout: 10000 });

  // Mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(150);
  await page.screenshot({ path: ".playwright-verify/r2-mobile.png", animations: "disabled", timeout: 10000 });

  return { ok: true, unrevealed };
}
