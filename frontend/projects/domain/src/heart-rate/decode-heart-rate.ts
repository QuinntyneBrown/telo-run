export interface HeartRateMeasurement {
  bpm: number;
  /** The monitor can tell skin contact, and does not feel it. */
  noSkinContact: boolean;
}

/** Reads the Heart Rate Measurement characteristic (0x2A37). A short frame gives nothing. */
export function decodeHeartRate(frame: Uint8Array): HeartRateMeasurement | undefined {
  const flags = frame[0];
  if (flags === undefined) return undefined;
  const wide = (flags & 0x01) !== 0;
  const low = frame[1];
  const high = frame[2];
  if (low === undefined || (wide && high === undefined)) return undefined;
  return {
    bpm: wide ? low | ((high ?? 0) << 8) : low,
    noSkinContact: (flags & 0x06) === 0x04,
  };
}
