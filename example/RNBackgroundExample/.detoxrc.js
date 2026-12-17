// Detox reads this file before package.json. It is the package.json config,
// except that CI pins the iOS simulator by UDID (DETOX_IOS_UDID): a device
// type or name can match several runtimes, and Detox would take the first free
// one, which need not be the simulator CI has booted.
const { detox: config } = require('./package.json');

if (process.env.DETOX_IOS_UDID) {
  config.devices.simulator.device = { id: process.env.DETOX_IOS_UDID };
}

module.exports = config;
