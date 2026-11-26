async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1400);

  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const c = document.getElementById("bg");
    if (c) c.style.display = "none";
    const g = document.querySelector(".grain");
    if (g) g.style.display = "none";
  });
  await page.waitForTimeout(100);
  await page.screenshot({ path: ".playwright-verify/r1-desktop.png", animations: "disabled", timeout: 10000 });

  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(200);
  const unrevealed = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter(el => getComputedStyle(el).opacity === "0").length);

  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#catalogo").offsetTop - 80, behavior: "instant" }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: ".playwright-verify/r1-catalog.png", animations: "disabled", timeout: 10000 });

  await page.click("#cards .ph");
  await page.waitForTimeout(300);
  await page.screenshot({ path: ".playwright-verify/r1-modal.png", animations: "disabled", timeout: 10000 });
  await page.click("#md .btn.pri");
  await page.waitForTimeout(200);

  await page.click("#cartBtn");
  await page.waitForTimeout(350);
  await page.screenshot({ path: ".playwright-verify/r1-drawer.png", animations: "disabled", timeout: 10000 });
  await page.click("#cx");
  await page.waitForTimeout(200);

  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#cobertura").offsetTop - 80, behavior: "instant" }));
  await page.click("#zones .zone:nth-child(3)");
  await page.waitForTimeout(250);
  await page.screenshot({ path: ".playwright-verify/r1-coverage.png", animations: "disabled", timeout: 10000 });

  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#seguimiento").offsetTop - 100, behavior: "instant" }));
  await page.fill("#code", "DT-2026");
  await page.click("#trk");
  await page.waitForTimeout(250);
  await page.screenshot({ path: ".playwright-verify/r1-tracking.png", animations: "disabled", timeout: 10000 });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: ".playwright-verify/r1-mobile.png", animations: "disabled", timeout: 10000 });

  return { ok: true, unrevealed };
}
