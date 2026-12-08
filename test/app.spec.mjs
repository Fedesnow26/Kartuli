import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const startLesson = 'Continue learning';

async function open(page, route = '/') {
  await page.goto(`/#${route}`);
  const main = page.getByRole('main');
  await expect(main).toBeVisible();
  return main;
}

async function completeGuidedConversation(main) {
  await main.getByRole('button', { name: 'Start conversation' }).click();
  for (let turn = 0; turn < 8; turn += 1) {
    const reply = main.getByRole('group', { name: 'Possible replies' }).getByRole('button').first();
    await reply.click();
    await expect(main.getByRole('heading', { name: 'Response feedback' })).toBeVisible();
    const next = main.getByRole('button', { name: /^(Continue|Finish) conversation$/ });
    const finishing = (await next.innerText()).includes('Finish');
    await next.click();
    if (finishing) break;
  }
  await expect(main.getByRole('heading', { name: 'Conversation complete' })).toBeVisible();
}

test('opens the recommended lesson from the dashboard', async ({ page }) => {
  const main = await open(page);
  const continueLearning = main.getByRole('link', { name: startLesson });
  await expect(continueLearning).toBeVisible();
  await continueLearning.click();
  await expect(page).toHaveURL(/#\/learn\/lessons\/L01$/);
  await expect(main.getByRole('heading', { level: 1, name: 'First introductions' })).toBeFocused();
  await page.goBack();
  await expect(continueLearning).toBeVisible();
  await open(page, '/missing-page');
  await main.getByRole('link', { name: 'Return to Home' }).click();
  await expect(continueLearning).toBeVisible();
});

test('resumes and completes all ten lesson stages with useful feedback', async ({ page }) => {
  const main = await open(page, '/learn/lessons/L01');
  const heading = (name) => main.getByRole('heading', { name });
  const next = main.getByRole('button', { name: 'Continue', exact: true });
  const check = main.getByRole('button', { name: 'Check answer' });

  await expect(heading('Set the scene')).toBeVisible();
  await next.click();
  await expect(heading('Words and expressions')).toBeVisible();
  await page.reload();
  await expect(heading('Words and expressions')).toBeVisible();
  await next.click();
  await expect(heading('Read the dialogue')).toBeVisible();
  await next.click();
  await expect(heading('Say who you are with ვარ')).toBeVisible();
  await next.click();

  const tokens = main.getByRole('group', { name: 'Available words' });
  for (const word of ['ვარ', 'სტუდენტი', 'მე']) {
    await tokens.getByRole('button', { name: word, exact: true }).click();
  }
  await check.click();
  await expect(main.getByRole('status')).toContainText('Review this answer');
  await expect(main.getByText('მე სტუდენტი ვარ', { exact: true })).toBeVisible();
  await next.click();

  const answer = main.getByRole('textbox', { name: 'Your answer', exact: true });
  await answer.fill('  შენ რა გქვია?!  ');
  await check.click();
  await expect(main.getByRole('status')).toContainText('Correct');
  await next.click();
  await main.getByRole('radio', { name: 'რა გქვიათ?', exact: true }).check();
  await check.click();
  await expect(main.getByRole('status')).toContainText('Correct');
  await next.click();

  await main.getByRole('textbox', { name: 'Your response in Georgian' })
    .fill('გამარჯობა! მე ნინო ვარ. რა გქვია?');
  await main.getByRole('button', { name: 'Compare with example' }).click();
  await expect(main.getByRole('status')).toContainText('Compare and self-check');
  await main.getByRole('checkbox', { name: 'I opened with a greeting.' }).check();
  await next.click();
  await completeGuidedConversation(main);
  await main.getByRole('button', { name: 'Continue lesson' }).click();
  await main.getByRole('checkbox', { name: 'My name is clear.' }).check();
  await main.getByRole('button', { name: 'Save self-assessment' }).click();

  await answer.fill('მე ნინო ვარ');
  await check.click();
  await expect(main.getByRole('status')).toContainText('Correct');
  await next.click();
  await main.getByRole('radio', { name: 'სასიამოვნოა.', exact: true }).check();
  await check.click();
  await expect(main.getByRole('status')).toContainText('Correct');
  await next.click();
  await expect(heading('Review what you learned')).toBeVisible();
  await expect(main.getByText('1 exercise has been added to your review queue.')).toBeVisible();
  await main.getByRole('button', { name: 'Complete lesson' }).click();
  await expect(heading('Lesson complete')).toBeVisible();
  await expect(main.getByText(/100% on the scored assessment/)).toBeVisible();
  await page.reload();
  await expect(heading('Lesson complete')).toBeVisible();
  await expect(main.getByRole('link', { name: 'Next lesson' })).toHaveAttribute('href', '#/learn/lessons/L02');
});

test('supports the skip link and marks the active course route', async ({ page }) => {
  const main = await open(page);
  await expect(main.getByRole('heading', { level: 1, name: 'გამარჯობა!' })).toBeVisible();
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(main).toBeFocused();

  const primary = page.getByRole('navigation', { name: 'Primary', exact: true });
  const vocabulary = primary.getByRole('link', { name: 'Vocabulary', exact: true });
  await vocabulary.focus();
  await page.keyboard.press('Enter');
  await expect(vocabulary).toHaveAttribute('aria-current', 'page');
  await expect(main.getByRole('heading', { level: 1, name: 'Vocabulary' })).toBeFocused();

  const learn = primary.getByRole('link', { name: 'Learn', exact: true });
  await learn.focus();
  await page.keyboard.press('Enter');
  await expect(learn).toHaveAttribute('aria-current', 'page');
  await expect(main.getByRole('heading', { level: 1, name: 'Learn Georgian' })).toBeFocused();
  await expect(main.locator('a[href^="#/learn/lessons/"]')).toHaveCount(10);
  await main.getByRole('link', { name: /Find your starting point/ }).click();
  await expect(main.getByRole('heading', { level: 1, name: 'Placement check' })).toBeFocused();
  await main.getByRole('button', { name: 'Start placement check' }).click();
  await expect(main.getByText('Question 1 of 5', { exact: true })).toBeVisible();
  await main.getByRole('link', { name: 'Course overview' }).click();
  await main.getByRole('link', { name: /Alphabet and sounds/ }).click();
  await main.getByRole('button', { name: 'Reveal transliteration' }).click();
  await expect(main.getByRole('status')).toContainText('Transliteration');
});

test('finds an imported noun, remembers a favorite, and schedules recall', async ({ page }) => {
  const main = await open(page, '/vocabulary');
  const search = main.getByRole('searchbox', { name: 'Search vocabulary' });
  await main.getByRole('button', { name: 'Nouns', exact: true }).click();
  await expect(main.getByRole('status')).toHaveText('100 entries');
  await search.fill('sachukari');
  await expect(main.getByRole('status')).toHaveText('1 entry');
  const favorite = main.getByRole('button', { name: 'Favorite საჩუქარი' });
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await main.getByRole('combobox', { name: 'Review status' }).selectOption({ label: 'Favorites' });
  await expect(main.getByRole('status')).toHaveText('1 entry');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await main.getByRole('button', { name: 'Details for საჩუქარი' }).click();
  await expect(main.getByText('This gift is for you.', { exact: true })).toBeVisible();
  await main.getByRole('combobox', { name: 'Flashcard direction' }).selectOption({ label: 'Georgian to English' });
  await main.getByRole('button', { name: 'Practise flashcard' }).click();
  await expect(page).toHaveURL(/#\/review\/ka-en\/source-noun-100$/);
  await expect(main.getByText('საჩუქარი', { exact: true })).toBeVisible();
  await main.getByRole('checkbox', { name: 'I tried to recall it' }).check();
  await main.getByRole('button', { name: 'Show answer' }).click();
  await expect(main.getByText('gift', { exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Good', exact: true }).click();
  await expect(main.getByRole('heading', { name: '0 cards due' })).toBeVisible();
  await expect(main.getByText(/your next card is due on/i)).toBeVisible();
});

test('finishes a guided branch and updates the conversation catalog', async ({ page }) => {
  const main = await open(page, '/conversation/C01');
  await completeGuidedConversation(main);
  await expect(main.getByRole('heading', { name: 'Phrases to practise again' })).toBeVisible();
  await page.reload();
  await main.getByRole('link', { name: 'All conversations' }).click();
  const practisedScenario = main.locator('a[href="#/conversation/C01"]');
  await expect(practisedScenario).toContainText('Practised');
});

test('offers self-assessment in challenge mode with reversed roles', async ({ page }) => {
  const main = await open(page, '/conversation/C01');
  await main.getByRole('radio', { name: /^Challenge/ }).check();
  await main.getByRole('group', { name: 'Your role' }).getByRole('radio').nth(1).check();
  await main.getByRole('button', { name: 'Start conversation' }).click();
  await expect(main.getByRole('heading', { name: 'Write your reply' })).toBeVisible();
  await expect(main.getByText('Show translation', { exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Show model replies' })).toHaveCount(0);
  await main.getByRole('textbox', { name: 'Your response in Georgian' }).fill('ჩემი კატა სახლშია.');
  await main.getByRole('button', { name: 'Check response' }).click();
  await expect(main.getByText('Compare with a model reply', { exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Continue with this model' }).click();
  await expect(main.getByRole('heading', { name: 'Reference and self-check' })).toBeVisible();
});

test('records reading speed alongside comprehension and excludes low scores from records', async ({ page }) => {
  await page.clock.install();
  const main = await open(page, '/reading');
  await expect(main.locator('a[href^="#/reading/"]')).toHaveCount(20);
  await main.getByRole('link', { name: /Outside the classroom/ }).click();
  await main.getByRole('button', { name: 'Start timed reading' }).click();
  await expect(main.getByText('Timer running', { exact: true })).toBeVisible();
  await page.clock.fastForward(30_000);
  await main.getByRole('button', { name: 'Finish reading' }).click();
  await expect(main.getByRole('heading', { name: 'Comprehension check' })).toBeFocused();
  for (const wrongAnswer of ['Giorgi', 'Whether Giorgi studies Georgian', 'He is a teacher.']) {
    await main.getByRole('radio', { name: wrongAnswer, exact: true }).check();
  }
  await main.getByRole('button', { name: 'Check comprehension' }).click();
  const result = main.getByRole('status');
  await expect(result).toContainText('0 of 3 correct');
  await expect(result).toContainText('34 words per minute');
  await expect(result).toContainText('Saved as reading practice.');
  await page.reload();
  await expect(main.getByText(/A repeat reading is practice/)).toBeVisible();
  await open(page, '/progress');
  await main.getByRole('button', { name: 'Month', exact: true }).click();
  await expect(main.getByRole('img', { name: /past 30 days/ })).toBeVisible();
  await expect(main.getByText(/first independent timed reading with at least 80% comprehension/)).toBeVisible();

  await open(page, '/reading/R02');
  await main.getByRole('button', { name: 'Start timed reading' }).click();
  await page.clock.fastForward(30_000);
  await main.getByRole('button', { name: 'Finish reading' }).click();
  for (const correctAnswer of ['Nino’s', 'Tbilisi', 'Georgian and English']) {
    await main.getByRole('radio', { name: correctAnswer, exact: true }).check();
  }
  await main.getByRole('button', { name: 'Check comprehension' }).click();
  await expect(result).toContainText('3 of 3 correct');
  await expect(result).toContainText('Eligible for a personal reading record.');
  await open(page, '/progress');
  await expect(main.getByText(/24 words per minute with 100% comprehension on A new student profile/)).toBeVisible();
});

test('keeps self-assessment usable when microphone permission is declined', async ({ page }) => {
  await page.addInitScript(() => {
    window.qaMicrophoneRequests = 0;
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        window.qaMicrophoneRequests += 1;
        throw new DOMException('Declined during the test', 'NotAllowedError');
      },
    });
  });
  const main = await open(page, '/speaking');
  const record = main.getByRole('button', { name: 'Start recording' });
  await expect(record).toBeVisible();
  expect(await page.evaluate(() => window.qaMicrophoneRequests)).toBe(0);
  await record.click();
  await expect(main.getByRole('status')).toHaveText(/Microphone access was declined/);
  expect(await page.evaluate(() => window.qaMicrophoneRequests)).toBe(1);
  await main.getByRole('checkbox', { name: 'My name is clear.' }).check();
  await main.getByRole('button', { name: 'Save speaking practice' }).click();
  await expect(main.getByText('Speaking practice saved as self-assessed.', { exact: true })).toBeVisible();
});

test('carries a missed grammar pattern into contextual review', async ({ page }) => {
  const main = await open(page, '/grammar');
  await expect(main.getByRole('heading', { name: 'Say who you are with ვარ' })).toBeVisible();
  await main.getByRole('textbox', { name: 'Your answer', exact: true }).fill('ხარ');
  await main.getByRole('button', { name: 'Check answer' }).click();
  await expect(main.getByRole('status')).toContainText('Review this answer');
  await expect(main.getByText('ვარ is the first-person “am”.', { exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Finish practice' }).click();
  await expect(main.getByRole('heading', { name: 'Practice complete' })).toBeVisible();
  await open(page, '/review');
  await expect(main.getByRole('heading', { name: '1 card due' })).toBeVisible();
  await expect(main.getByText('Complete the introduction: მე ანა ___.', { exact: true })).toBeVisible();
});

test('plays and deletes a recording made with a synthetic audio source', async ({ page }) => {
  const outboundWrites = [];
  page.on('request', (request) => {
    if (!['GET', 'HEAD'].includes(request.method())) outboundWrites.push(request.url());
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const context = new AudioContext();
        const oscillator = context.createOscillator();
        const volume = context.createGain();
        const destination = context.createMediaStreamDestination();
        volume.gain.value = 0.01;
        oscillator.connect(volume);
        volume.connect(destination);
        oscillator.start();
        await context.resume();
        window.qaAudio = { context, track: destination.stream.getAudioTracks()[0] };
        return destination.stream;
      },
    });
  });
  const main = await open(page, '/speaking');
  await main.getByRole('button', { name: 'Start recording' }).click();
  const stop = main.getByRole('button', { name: 'Stop recording' });
  await expect(stop.getByText('1s')).toBeVisible();
  await stop.click();
  const audio = main.locator('audio[aria-label="Your speaking recording"]');
  await expect(audio).toHaveAttribute('src', /^blob:/);
  expect(await page.evaluate(() => window.qaAudio.track.readyState)).toBe('ended');
  await audio.evaluate((element) => element.play());
  await expect.poll(() => audio.evaluate((element) => element.currentTime)).toBeGreaterThan(0);
  await main.getByRole('button', { name: 'Delete recording' }).click();
  await expect(audio).toHaveCount(0);
  expect(outboundWrites).toEqual([]);
  await page.evaluate(() => window.qaAudio.context.close());
});

test('restores a downloaded backup in a new profile and rejects an invalid file', async ({ page, browser, baseURL }) => {
  const main = await open(page, '/settings');
  await main.getByRole('textbox', { name: 'Display name' }).fill('Mariam');
  await main.getByRole('combobox', { name: 'Daily study goal' }).selectOption('30');
  await main.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('dark');
  await main.getByRole('button', { name: 'Save settings' }).click();
  await expect(main.getByRole('status')).toHaveText('Settings saved.');
  await page.reload();
  await expect(main.getByRole('textbox', { name: 'Display name' })).toHaveValue('Mariam');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const downloadEvent = page.waitForEvent('download');
  await main.getByRole('button', { name: 'Export progress' }).click();
  const download = await downloadEvent;
  const backup = await readFile(await download.path());
  expect(JSON.parse(backup.toString('utf8'))).toMatchObject({
    format: 'kartuli-progress',
    schemaVersion: 1,
    payload: { settings: { name: 'Mariam', dailyGoal: 30, theme: 'dark' } },
  });

  const clean = await browser.newContext({ baseURL });
  try {
    const restoredPage = await clean.newPage();
    const settings = await open(restoredPage, '/settings');
    const name = settings.getByRole('textbox', { name: 'Display name' });
    const file = settings.getByLabel('Choose a backup');
    await expect(name).toHaveValue('');
    await file.setInputFiles({ name: 'kartuli-valid.json', mimeType: 'application/json', buffer: backup });
    await expect(settings.getByRole('heading', { name: 'Replace current progress?' })).toBeVisible();
    await expect(name).toHaveValue('');
    await settings.getByRole('button', { name: 'Restore progress' }).click();
    await expect(settings.getByRole('status')).toHaveText('Progress restored.');
    await expect(name).toHaveValue('Mariam');

    await file.setInputFiles({ name: 'kartuli-invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') });
    await expect(settings.getByRole('alert')).toBeVisible();
    await expect(settings.getByRole('button', { name: 'Restore progress' })).toHaveCount(0);
    await restoredPage.reload();
    await expect(name).toHaveValue('Mariam');
    const home = await open(restoredPage);
    await expect(home.getByRole('heading', { level: 1, name: /გამარჯობა, Mariam!/ })).toBeVisible();
    await expect(home.getByRole('link', { name: '30 min goal' })).toBeVisible();
  } finally {
    await clean.close();
  }
});

test('reloads the production app and saves vocabulary progress offline', async ({ page, context }) => {
  const main = await open(page);
  const manifestResponse = await page.request.get('/manifest.webmanifest');
  expect(manifestResponse.ok()).toBe(true);
  const manifest = await manifestResponse.json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ sizes: '192x192' }),
    expect.objectContaining({ sizes: '512x512', purpose: 'maskable' }),
  ]));
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller));
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(main.getByRole('link', { name: startLesson })).toBeVisible();
    expect(await page.evaluate(() => navigator.onLine)).toBe(false);
    await open(page, '/vocabulary');
    await expect(main.getByRole('heading', { level: 1, name: /vocabulary/i })).toBeVisible();
    const favorite = main.getByRole('button', { name: 'Favorite კარგი', exact: true });
    await favorite.click();
    await expect(favorite).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  } finally {
    await context.setOffline(false);
  }
});

test.describe('mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('supports touch navigation on phone and tablet widths', async ({ page }) => {
    const main = await open(page);
    const pageFits = (width) => page.evaluate((expectedWidth) => {
      const { clientWidth, scrollWidth } = document.documentElement;
      return clientWidth === expectedWidth && scrollWidth <= clientWidth;
    }, width);

    await expect.poll(() => pageFits(390)).toBe(true);
    const continueLearning = main.getByRole('link', { name: startLesson });
    await continueLearning.tap();
    await expect(page).toHaveURL(/#\/learn\/lessons\/L01$/);
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => pageFits(390)).toBe(true);
    await page.getByRole('navigation', { name: 'Mobile primary' })
      .getByRole('link', { name: 'Practice', exact: true }).tap();
    await expect(main.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
    await main.getByRole('link', { name: /Reading Lab/ }).tap();
    await expect(main.getByRole('heading', { level: 1, name: 'Reading Lab' })).toBeVisible();
    await expect.poll(() => pageFits(390)).toBe(true);
    await page.setViewportSize({ width: 834, height: 1112 });
    await expect(main.getByRole('heading', { level: 1, name: 'Reading Lab' })).toBeVisible();
    await expect.poll(() => pageFits(834)).toBe(true);
  });
});
