// Dumps the Check RFS reference inventory (src/data/reference/serviceAvailabilityData.ts) and the KID-in-use demo constants as JSON for
// build_home_postpaid_brsd_coverage.py. Read-only: nothing is written to the app.
//   node reference/scripts/export_home_postpaid_locations.mjs /tmp/locations.json
import { boot, load, close } from '../../tests/harness.mjs';
import fs from 'node:fs';
await boot();
const ref = await load('/src/data/reference/serviceAvailabilityData.ts');
const kid = await load('/src/engines/kidInUse.ts');
const scan = await load('/src/data/reference/deviceScanMock.ts');
fs.writeFileSync(process.argv[2], JSON.stringify({
  buildings: ref.AVAILABILITY_BUILDINGS,
  statuses: Object.keys(ref.AVAILABILITY_STATUS),
  zeroTouch: ref.DEVICE_ZERO_TOUCH,
  mbbOffers: ref.MBB_OFFERS,
  scanDevices: scan.MOCK_SCAN_DEVICES,
  demoKidAlwaysAvailable: kid.DEMO_KID_ALWAYS_AVAILABLE,
  demoKidAlwaysInProgress: kid.DEMO_KID_ALWAYS_IN_PROGRESS,
}, null, 1));
console.log('buildings', ref.AVAILABILITY_BUILDINGS.length);
await close();
