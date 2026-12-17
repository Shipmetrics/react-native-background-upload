describe('RNBackgroundUploadExample', () => {
  // Test-only sleep, used solely as the proof window of the cancel test.
  const delay = t => new Promise(res => setTimeout(() => res(), t));

  // Server delays are 5 s (502) and 10 s (200). Detox waits for UI idle before
  // each action, which can take ~10 s on a slow CI runner, so the margins are
  // generous and the per-test timeouts leave room for them.
  const uploadIdText = id => element(by.text(`Current Upload ID: ${id}`));

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should load the app', async () => {
    await expect(element(by.id('main_screen'))).toBeVisible();
  }, 60000);

  it('should handle a 502 request', async () => {
    await element(by.id('5_sec_delay_button')).tap();

    // Server answers 502 after 5 s.
    await waitFor(element(by.id('5_sec_delay_completed')))
      .toBeVisible()
      .withTimeout(30000);
  }, 60000);

  it('should handle a 200 request', async () => {
    await element(by.id('10_sec_delay_button')).tap();

    // Server answers 200 after 10 s.
    await waitFor(element(by.id('10_sec_delay_completed')))
      .toBeVisible()
      .withTimeout(40000);
  }, 60000);

  it('should cancel a 10sec upload', async () => {
    await expect(uploadIdText('none')).toBeVisible();

    await element(by.id('10_sec_delay_button')).tap();

    // The upload has started once the app shows an upload id (cancel is a no-op before that).
    await waitFor(uploadIdText('none'))
      .not.toBeVisible()
      .withTimeout(30000);

    await element(by.id('cancel_button')).tap();

    // The app resets its state when the cancel went through.
    await waitFor(uploadIdText('none')).toBeVisible().withTimeout(30000);

    // Proof window: the server needs 10 s to answer. Wait longer than that, so a
    // cancel that did not stop the upload would have shown "completed" by now.
    await delay(12000);

    await expect(element(by.id('10_sec_delay_completed'))).not.toBeVisible();
  }, 90000);
});
