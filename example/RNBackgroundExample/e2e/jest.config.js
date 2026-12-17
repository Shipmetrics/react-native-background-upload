/** @type {import('@jest/types').Config.InitialOptions} */
module.exports = {
  globalSetup: './global-setup.js',
  globalTeardown: 'detox/runners/jest/globalTeardown',
  setupFilesAfterEnv: ['./setup.js'],
  maxWorkers: 1,
  testEnvironment: 'detox/runners/jest/testEnvironment',
  testRunner: 'jest-circus/runner',
  testTimeout: 120000,
  testRegex: '\\.e2e\\.js$',
  reporters: ['detox/runners/jest/reporter'],
  verbose: true,
};
