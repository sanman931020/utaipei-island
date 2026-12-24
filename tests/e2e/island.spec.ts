import { expect, test } from '@playwright/test';

const artifactDir = 'test-results/visual';

test('stage sculpture stays on its pedestal and the illustrated 2D map opens venue details', async ({ page }) => {
  test.setTimeout(75000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./?scene-inspect', { waitUntil: 'domcontentloaded' });
  const canvas = page.locator('canvas:not([aria-hidden])');
  await expect(canvas).toHaveAttribute('data-scene-inspection', /citizens/, { timeout: 25000 });
  const sample = async () => JSON.parse((await canvas.getAttribute('data-scene-inspection'))!);
  await expect.poll(async () => (await sample()).citizens.total).toBe(34);
  const first = await sample();
  expect(first.citizens.walking).toBeGreaterThan(10);
  await expect.poll(async () => (await sample()).installations).toEqual([
    'campus-logo-installation', 'golden-mailbox-installation', 'foreground-campus-emblem-face',
  ]);
  const { emblemProjection } = await sample();
  expect(emblemProjection.height).toBeCloseTo(.216, 3);
  expect(emblemProjection.upward).toBeCloseTo(1);
  expect((await sample()).coastalPierLabels).toEqual(['誠信', '求實', '博學', '創新']);
  expect(Object.values((await sample()).accentLighting)).toEqual([0, 0, 0, 0, 0]);
  await page.screenshot({ path: `${artifactDir}/foreground-emblem.png` });
  await expect.poll(async () => (await sample()).sculptureRotation).toBeGreaterThan(first.sculptureRotation + .15);
  const later = await sample();
  expect(later.sculpturePosition).toEqual(first.sculpturePosition);
  expect(later.citizens.counseling).toHaveLength(3);
  expect(later.citizens.counseling).not.toEqual(first.citizens.counseling);
  for (const [name, file, targetX] of [
    [/博愛核心．教務選課/, 'campus-mark', -4.95],
    [/微光學輔 × 中正藝文/, 'zone-06-stage', -9.9],
    [/雙校區交通快線樞紐/, 'golden-mailbox', 4.95],
  ] as const) {
    const index = page.getByRole('complementary', { name: '新生導覽索引清單' });
    await index.getByRole('button', { name }).click();
    await expect.poll(async () => {
      const state = await sample();
      return !state.tweening && Math.abs(state.target[0] - targetX) < .1;
    }).toBe(true);
    await page.screenshot({ path: `${artifactDir}/${file}.png` });
    await page.getByRole('button', { name: /返回導覽清單/ }).click();
  }
  await page.getByRole('button', { name: '2D', exact: true }).click();
  await expect(page.getByRole('heading', { name: '2D AI島導覽圖' })).toBeVisible();
  await expect(page.locator('canvas[aria-hidden="true"]')).toBeVisible();
  const map = page.getByLabel('雙校區主題地圖');
  await expect(map.getByRole('button')).toHaveCount(10);
  await expect(map.getByRole('img', { name: '前景小島的北市大圓形校徽' })).toBeVisible();
  await page.screenshot({ path: `${artifactDir}/map-2d.png` });
  await page.getByRole('button', { name: '天母群島', exact: true }).click();
  await expect(page.getByLabel('校園地標清單').getByRole('button')).toHaveCount(3);
  await map.getByRole('button', { name: /08 天母運動/ }).click();
  const detail = page.getByRole('complementary', { name: '主題區詳細資訊' });
  await expect(detail).toBeVisible();
  await expect(detail.getByText('本區整合細項', { exact: false })).toBeVisible();
  await detail.getByRole('button', { name: /領取地標印章/ }).click();
  await expect(detail.getByText(/已收集印章/)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await detail.getByRole('button', { name: /收合側邊欄/ }).click();
  await expect(map).toBeVisible();
  const heading = await page.getByRole('heading', { name: '2D AI島導覽圖' }).boundingBox();
  const header = await page.locator('main > header').boundingBox();
  expect(heading!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 12);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: `${artifactDir}/map-2d-mobile.png` });
  expect(errors).toEqual([]);
});

test('UTAIPEI ISLAND unified HEART-parity diorama flow', async ({ page }) => {
  test.setTimeout(90000);
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => (pageErrors.push(err.message), console.log('PAGE ERROR', err.message)));
  page.on('console', msg => { if (msg.type() === 'error') { pageErrors.push(msg.text()); console.log('CONSOLE ERROR', msg.text()); } });

  await page.goto('./?scene-inspect', { waitUntil: 'networkidle' });

  // 1. Direct panoramic view + Right-hand Freshman Index sidebar visible
  await expect(page.getByText('THE FRESHMAN INDEX')).toBeVisible();
  await page.getByRole('button', { name: '自動時光', exact: true }).click();
  await expect(page.locator('canvas')).toHaveAttribute('data-scene-inspection', /trees/);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${artifactDir}/30_heart_parity_overview.png` });

  // 2. Click zone 01 in the index -> zooms in & shows multiple clickable sub-items!
  await page.getByRole('button', { name: /博愛核心．教務選課/ }).first().click();
  await page.waitForTimeout(1300);
  await expect(page.getByText('本區整合細項')).toBeVisible();
  const subitems = page.getByTestId('zone-subitems');
  for (const button of await subitems.getByRole('button').all()) {
    await expect(button).toBeVisible();
    expect(await button.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    })).toBe(true);
  }
  await page.getByRole('button', { name: '每日名額釋出機制' }).first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${artifactDir}/31_zone_subitems_zoom.png` });

  // 3. Collect stamp & return to index list inside the unified right sidebar
  await page.getByRole('button', { name: /領取地標印章/ }).click();
  await expect(page.getByText(/已收集印章/)).toBeVisible();
  await page.getByRole('button', { name: /返回導覽清單/ }).click();

  // 4. Test Collaborations tab (`協作關係`)
  await page.getByRole('button', { name: /協作關係/ }).click();
  await page.getByRole('button', { name: /選課 × 通識志願序連動/ }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${artifactDir}/32_collaborations_view.png` });

  // 5. Test Role Quiz (`角色`)
  await page.getByRole('button', { name: /角色/ }).first().click();
  await expect(page.getByRole('heading', { name: '你是北市大的哪一種新生？' })).toBeVisible();
  await page.screenshot({ path: `${artifactDir}/33_role_quiz.png` });
  await page.locator('button').filter({ hasText: '搶到最酷的通識課' }).click();
  await page.getByRole('button', { name: '關閉角色測驗' }).click();

  // 6. Test Unrestricted Safety (`校園求助`)
  await page.getByRole('button', { name: /校園求助/ }).click();
  await expect(page.getByText('02-2371-4063', { exact: true })).toBeVisible();
  await expect(page.getByText('1953', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '關閉校安視窗' }).click();

  // 7. Sunset and night remain available without the removed scene control row.
  await page.getByRole('button', { name: '↗ 全景' }).click();
  const canvas = page.locator('canvas');
  const inspectLighting = async () => JSON.parse((await canvas.getAttribute('data-scene-inspection'))!);
  const beforeDusk = (await inspectLighting()).background;
  await page.getByTitle('黃昏', { exact: true }).click();
  await expect.poll(async () => (await inspectLighting()).background, { timeout: 8000 }).not.toBe(beforeDusk);
  await page.waitForTimeout(1800);
  const midway = JSON.parse((await canvas.getAttribute('data-scene-inspection'))!).background;
  expect(midway).not.toBe('f0ccb3');
  await page.waitForTimeout(10200);
  const duskLevels = Object.values<number>((await inspectLighting()).accentLighting);
  expect(duskLevels).toHaveLength(5);
  expect(Math.min(...duskLevels)).toBeGreaterThan(.5);
  await page.screenshot({ path: `${artifactDir}/34_sunset.png` });

  await page.getByTitle('夜景', { exact: true }).click();
  await page.waitForTimeout(12000);
  const nightLevels = Object.values<number>((await inspectLighting()).accentLighting);
  expect(nightLevels).toHaveLength(5);
  expect(Math.min(...nightLevels)).toBeGreaterThan(Math.max(...duskLevels));
  await page.screenshot({ path: `${artifactDir}/35_night.png` });
  await page.getByRole('button', { name: '2D', exact: true }).click();
  await expect(page.locator('canvas:not([aria-hidden])')).toHaveCount(0);
  await page.getByRole('button', { name: '3D', exact: true }).click();
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(1000);
  expect(pageErrors).toEqual([]);
});


test('all miniature zones, time presets and 360 camera boundaries', async ({ page }) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('./?scene-inspect', { waitUntil: 'networkidle' });
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-scene-inspection', /trees/);
  const sample = async () => JSON.parse((await canvas.getAttribute('data-scene-inspection'))!);
  expect((await sample()).trees).toBeGreaterThanOrEqual(480);
  await page.getByRole('button', { name: '自動時光', exact: true }).click();
  const zones = ['圖書殿堂 × 數位深耕', '微光學輔 × 中正藝文', '社團博覽 × 學生會祭典', '天母運動 × 詩欣健康灣', '計網雲端與科資安全島', '百年師培與職涯紅磚園'];
  for (let i = 0; i < zones.length; i++) {
    await page.getByRole('button', { name: new RegExp(zones[i]) }).first().click();
    await page.waitForTimeout(1100);
    await expect(page.getByRole('complementary', { name: '主題區詳細資訊' })).toBeVisible();
    await page.screenshot({ path: `${artifactDir}/detail-${i}.png` });
    await page.getByRole('button', { name: /返回導覽清單/ }).click();
  }
  for (const title of ['清晨', '日間', '黃昏', '夜景', '日間']) {
    await page.getByTitle(title, { exact: true }).click();
    await page.waitForTimeout(12000);
    await page.screenshot({ path: `${artifactDir}/time-${title}.png` });
  }
  // Starting a manual gesture during a flight must cancel both GSAP tweens.
  await page.getByRole('button', { name: /博愛核心．教務選課/ }).first().click();
  await page.mouse.move(450, 680); await page.mouse.down();
  await page.mouse.move(620, 710, { steps: 5 }); await page.mouse.up();
  await page.waitForTimeout(300);
  expect((await sample()).tweening).toBe(false);
  await page.getByRole('button', { name: /返回導覽清單/ }).click();
  await page.waitForTimeout(1200);
  await page.mouse.move(500, 350); await page.mouse.wheel(0, 12000);
  await page.waitForTimeout(400);
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(350, 350); await page.mouse.down();
    await page.mouse.move(800, 370, { steps: 12 }); await page.mouse.up();
    await page.waitForTimeout(250);
    const state = await sample();
    expect(state.bayNorm).toBeLessThanOrEqual(1.00001);
    expect(state.camera[1]).toBeGreaterThanOrEqual(7.5);
    if (i % 4 === 0) await page.screenshot({ path: `${artifactDir}/orbit-${i}.png` });
  }
  await page.mouse.move(500, 600); await page.mouse.down();
  await page.mouse.move(500, 480, { steps: 10 }); await page.mouse.up();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${artifactDir}/basin-low-angle.png` });
  for (const [dx, dy] of [[600, 0], [-600, 0], [0, 450], [0, -450]]) {
    await page.mouse.move(550, 400); await page.mouse.down({ button: 'right' });
    await page.mouse.move(550 + dx, 400 + dy, { steps: 10 }); await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(250);
    const state = await sample();
    expect(state.bayNorm).toBeLessThanOrEqual(1.00001);
    expect(Math.abs(state.target[0])).toBeLessThanOrEqual(22);
    expect(state.target[2]).toBeGreaterThanOrEqual(-14);
    expect(state.target[2]).toBeLessThanOrEqual(16);
  }
  await page.mouse.move(500, 400); await page.mouse.wheel(0, -12000);
  await page.waitForTimeout(400);
  expect((await sample()).bayNorm).toBeLessThanOrEqual(1.00001);
  await page.getByRole('button', { name: /全景/ }).first().click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${artifactDir}/final-day.png` });
  await page.waitForTimeout(2500);
  console.log('Scene inspection:', await sample());
  console.log('WebGL renderer:', await page.evaluate(() => {
    const gl = document.querySelector('canvas')?.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return gl && ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unavailable';
  }));
  expect(errors).toEqual([]);
});


test('automatic four-period cycle and manual dwell controls', async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.clock.install();
  await page.goto('./', { waitUntil: 'networkidle' });
  const automatic = page.getByRole('button', { name: '自動時光', exact: true });
  await expect(automatic).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTitle('日間', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  for (const title of ['黃昏', '夜景', '清晨', '日間']) {
    await page.clock.fastForward(25001);
    await expect(page.getByTitle(title, { exact: true })).toHaveAttribute('aria-pressed', 'true');
  }
  await page.clock.fastForward(20000);
  await page.getByTitle('日間', { exact: true }).click();
  await page.clock.fastForward(15000);
  await expect(page.getByTitle('日間', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.clock.fastForward(10001);
  await expect(page.getByTitle('黃昏', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  await automatic.click();
  await expect(automatic).toHaveAttribute('aria-pressed', 'false');
  await page.clock.fastForward(180000);
  await expect(page.getByTitle('黃昏', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  await automatic.click();
  await page.clock.fastForward(25001);
  await expect(page.getByTitle('夜景', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '校園求助', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});


test('background school song playback and simplified scene controls', async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('./?scene-inspect', { waitUntil: 'networkidle' });
  const audio = page.getByTestId('background-music');
  await expect(audio).toHaveCount(1);
  await expect(audio).toHaveJSProperty('loop', true);
  await expect.poll(() => audio.evaluate(el => (el as HTMLAudioElement).duration)).toBeGreaterThan(0);
  await expect(page.getByLabel('島嶼互動控制')).toHaveCount(0);
  for (const label of ['名牌', '搬運', '協作線', '暫停', '鳥瞰', '日誌']) {
    await expect(page.getByRole('button', { name: label, exact: true })).toHaveCount(0);
  }
  // A normal scene interaction unlocks browser audio, without an extra welcome prompt.
  await page.getByRole('button', { name: /全景/ }).first().click();
  await expect.poll(() => audio.evaluate(el => !(el as HTMLAudioElement).paused && (el as HTMLAudioElement).currentTime > 0)).toBe(true);
  const progress = await audio.evaluate(el => (el as HTMLAudioElement).currentTime);
  await expect.poll(() => audio.evaluate(el => (el as HTMLAudioElement).currentTime)).toBeGreaterThan(progress);
  const volume = await audio.evaluate(el => (el as HTMLAudioElement).volume);
  expect(volume).toBeGreaterThan(0); expect(volume).toBeLessThan(.5);
  await page.getByRole('button', { name: '關閉背景音樂', exact: true }).click();
  await expect(audio).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: /全景/ }).first().click();
  await expect(audio).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: '播放背景音樂', exact: true }).click();
  await expect(audio).toHaveJSProperty('paused', false);
  await page.getByRole('button', { name: '2D', exact: true }).click();
  await expect(audio).toHaveJSProperty('paused', false);
  await expect(audio).toHaveCount(1);
  await page.getByRole('button', { name: '3D', exact: true }).click();
  await expect(audio).toHaveJSProperty('paused', false);
  await expect(page.locator('canvas')).toHaveAttribute('data-scene-inspection', /trees/);
  await page.screenshot({ path: `${artifactDir}/music-and-simplified-hud.png` });
  expect(errors).toEqual([]);
});
