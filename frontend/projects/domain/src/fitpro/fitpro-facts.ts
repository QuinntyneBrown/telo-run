/**
 * Facts about the FitPro protocol, restated from the Gadgetbridge protocol page and FitPro sources. No code is copied.
 * Every uncertain value is listed in docs/hardware-checks.md and has not been verified on a real band.
 */
export const FITPRO_FACTS = {
  /** The UART-style service. The source names it as a characteristic (U-04). */
  service: '6e400001-b5a3-f393-e0a9-e50e24dcca9d',
  writeCharacteristic: '6e400002-b5a3-f393-e0a9-e50e24dcca9d',
  notifyCharacteristic: '6e400003-b5a3-f393-e0a9-e50e24dcca9d',
  /** First byte of a frame to or from the band, and of an acknowledgement. */
  header: 0xcd,
  ackHeader: 0xdc,
  group: { settings: 0x12, activity: 0x15, information: 0x1a, band: 0x20 },
  /** Payload 1 turns live heart rate on and 0 turns it off (interpretation). */
  heartRateSwitch: 0x18,
  realTimeSteps: 0x06,
  heartRateValue: { command: 0x0e, offset: 19 },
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
