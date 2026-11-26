async (page) => {
  const out = {};
  const errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });

  // Scroll bottom & check unrevealed
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(200);
  out.unrevealed = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter(el => getComputedStyle(el).opacity === "0").length);

  // Specialty clicks
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#especialidad").offsetTop - 80, behavior: "instant" }));
  await page.click("#especialidad .btn.pri", { timeout: 3000 });
  await page.click("#especialidad .btn.gho", { timeout: 3000 });
  out.afterEsp = await page.textContent("#cnt");

  // Catalog categories & search
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#catalogo").offsetTop - 80, behavior: "instant" }));
  await page.waitForTimeout(200);
  out.catLabels = await page.evaluate(() => [...document.querySelectorAll("#cats .cat")].map(b => b.textContent));
  await page.click("#cats .cat[data-c=\"Cítricos\"]", { timeout: 3000 });
  out.citrusCount = await page.locator("#cards .card").count();
  await page.click("#cats .cat[data-c=\"Todos\"]", { timeout: 3000 });

  // Card photo real mouse click -> modal
  await page.click("#cards .card:first-child .ph", { timeout: 3000 });
  await page.waitForTimeout(400);
  out.modalOpen = await page.evaluate(() => document.querySelector("#md").classList.contains("on"));
  await page.click("#md .btn.pri", { timeout: 3000 });
  await page.waitForTimeout(200);
  out.modalClosed = await page.evaluate(() => !document.querySelector("#md").classList.contains("on"));

  // Drawer open, +, -, zone select, close
  await page.click("#cartBtn", { timeout: 3000 });
  await page.waitForTimeout(400);
  out.drawerOpen = await page.evaluate(() => document.querySelector("#dr").classList.contains("on"));
  await page.click("#items .q button:nth-child(2)", { timeout: 3000 });
  out.afterPlus = await page.textContent("#cnt");
  await page.click("#cx", { timeout: 3000 });
  await page.waitForTimeout(200);
  out.drawerClosed = await page.evaluate(() => !document.querySelector("#dr").classList.contains("on"));

  // Coverage zone + pin clicks
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#cobertura").offsetTop - 80, behavior: "instant" }));
  await page.click("#zones .zone:nth-child(3)", { timeout: 3000 });
  await page.click("#map .pin:nth-of-type(4)", { timeout: 3000 });
  out.zoneText = await page.textContent("#zdesc b");

  // Tracking
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#seguimiento").offsetTop - 100, behavior: "instant" }));
  await page.fill("#code", "DT-2026");
  await page.click("#trk", { timeout: 3000 });
  out.trkDisplay = await page.evaluate(() => getComputedStyle(document.querySelector("#tl")).display);

  out.errs = errs;
  return out;
}
