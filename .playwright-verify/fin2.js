async (page) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const c = document.getElementById("bg");
    if (c) c.style.display = "none";
    const g = document.querySelector(".grain");
    if (g) g.style.display = "none";
  });

  const errs = [];
  page.on("pageerror", e => errs.push(e.message));

  await page.screenshot({ path: ".playwright-verify/r3-desktop.png", animations: "disabled", timeout: 10000 });

  // Scroll down & verify all .rv reveal
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(200);
  const unrevealed = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter(el => getComputedStyle(el).opacity === "0").length);

  // Scroll to specialty & click real mouse buttons
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#especialidad").offsetTop - 80, behavior: "instant" }));
  await page.click("#especialidad .btn.pri");
  await page.click("#especialidad .btn.gho");
  const afterEsp = await page.textContent("#cnt");

  // Scroll to catalog & verify category labels are NOT NaN and click category filter
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#catalogo").offsetTop - 80, behavior: "instant" }));
  await page.waitForTimeout(200);
  const catLabels = await page.evaluate(() => [...document.querySelectorAll("#cats .cat")].map(b => b.textContent));
  await page.click("#cats .cat[data-c=\"Cítricos\"]");
  const citrusCount = await page.locator("#cards .card").count();
  await page.click("#cats .cat[data-c=\"Todos\"]");
  await page.screenshot({ path: ".playwright-verify/r3-catalog.png", animations: "disabled", timeout: 10000 });

  // Click product card photo to open modal (real pointer click!)
  await page.click("#cards .card:first-child .ph");
  await page.waitForTimeout(400);
  const modalOpen = await page.evaluate(() => document.querySelector("#md").classList.contains("on"));
  await page.screenshot({ path: ".playwright-verify/r3-modal.png", animations: "disabled", timeout: 10000 });
  await page.click("#md .btn.pri");
  await page.waitForTimeout(300);

  // Open cart drawer & test +/- and #zsel and #go
  await page.click("#cartBtn");
  await page.waitForTimeout(500);
  await page.click("#items .q button:nth-child(2)"); // +
  const afterPlus = await page.textContent("#cnt");
  await page.screenshot({ path: ".playwright-verify/r3-drawer.png", animations: "disabled", timeout: 10000 });
  await page.click("#cx");
  await page.waitForTimeout(300);

  // Coverage zone & pin real clicks
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#cobertura").offsetTop - 80, behavior: "instant" }));
  await page.click("#zones .zone:nth-child(3)");
  await page.click("#map .pin:nth-of-type(4)");
  await page.waitForTimeout(200);
  const zoneText = await page.textContent("#zdesc b");
  await page.screenshot({ path: ".playwright-verify/r3-coverage.png", animations: "disabled", timeout: 10000 });

  // Tracking
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#seguimiento").offsetTop - 100, behavior: "instant" }));
  await page.fill("#code", "DT-2026");
  await page.click("#trk");
  await page.waitForTimeout(300);
  const trkVisible = await page.evaluate(() => getComputedStyle(document.querySelector("#tl")).display);
  await page.screenshot({ path: ".playwright-verify/r3-tracking.png", animations: "disabled", timeout: 10000 });

  // Mobile view
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: ".playwright-verify/r3-mobile.png", animations: "disabled", timeout: 10000 });

  return { errs, unrevealed, afterEsp, catLabels, citrusCount, modalOpen, afterPlus, zoneText, trkVisible };
}
