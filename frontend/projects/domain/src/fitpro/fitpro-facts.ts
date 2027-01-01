/**
 * Facts about the FitPro protocol, restated from the Gadgetbridge protocol page and FitPro sources. No code is copied.
 * Every uncertain value is listed in docs/hardware-checks.md and has not been verified on a real band.
 */
export const FITPRO_FACTS = {
  /**
   * The UART-style service, as read from the owner's Brookstone band. Gadgetbridge's bands start 6e40 instead, and
   * note that the service ends b5a4 where its characteristics end b5a3.
   */
  service: '7e400001-b5a4-f393-e0a9-e50e24dcca9d',
  writeCharacteristic: '7e400002-b5a3-f393-e0a9-e50e24dcca9d',
  notifyCharacteristic: '7e400003-b5a3-f393-e0a9-e50e24dcca9d',
  /** How the owner's band shows itself to a scan: it advertises no service the app can ask for. */
  advertisedName: 'BROOKSTONE',
  makerId: 0xaa01,
  /** First byte of a frame to or from the band, and of an acknowledgement. */
  header: 0xcd,
  ackHeader: 0xdc,
  group: { settings: 0x12, activity: 0x15, information: 0x1a, band: 0x20 },
  /** Payload 1 turns live heart rate on and 0 turns it off (interpretation). */
  heartRateSwitch: 0x18,
  realTimeSteps: 0x06,
  heartRateValue: { command: 0x0e, offset: 19 },
  /** The owner's band sends this instead, one measurement for each request. */
  measurement: { command: 0x04, offset: 16, lowest: 30, highest: 230 },
  dayTotals: { command: 0x0c, stepsOffset: 10, caloriesOffset: 18 },
  /** Group, command and payload of the documented requests sent when the band stays silent. */
  startUp: [
    [0x12, 0x0a, [0x02]],
    [0x1a, 0x0a, []],
    [0x1a, 0x0c, []],
    [0x12, 0xff, [0x01]],
    [0x1a, 0x01, []],
    [0x1a, 0x0f, []],
    [0x1a, 0x10, []],
    [0x20, 0x02, []],
  ] as readonly (readonly [number, number, readonly number[]])[],
} as const;
