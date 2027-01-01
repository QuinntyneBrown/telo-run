# Acceptance tests: connect a band

Each scenario shall fail for the expected reason before the code of
[connect a band](README.md) is written. None has been written or run yet. [Test strategy](../../test-strategy.md) defines the page objects,
fixtures, mocks and rules they share.

**Expected first failure:** `/band` has no "Connect band" button, or no reason for a missing Web
Bluetooth.

## Test data and page objects

`BandPage` and `HomePage`. `FakeBluetooth` stands in for `navigator.bluetooth`: it returns a scripted
device, rejects with `NotFoundError`, never answers, or lacks `getDevices`. Every timed step uses
`clock`.

## [L2-005](../../../specs/L2.md#l2-005-browser-support-explained): Browser support explained

### L2-005 AC1

> Given a browser without Web Bluetooth, when the band screen opens, then it says that this browser cannot connect to Bluetooth devices, names Chrome and Edge on a computer or Android as the way to connect, and says that running without a band works fully (L2-014) and offers the simulated band.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "a browser without Web Bluetooth is told what works"
- **Arrange:** `navigator.bluetooth` removed.
- **Act:** Open `/band`.
- **Assert:** "This browser cannot connect to Bluetooth devices" shows, with Chrome and Edge on a computer or Android. The page says running without a band works fully and offers "Use the simulated band".
- **Failure and recovery:** Choosing the simulated band connects it.

### L2-005 AC2

> Given an iPhone or iPad, when the band screen opens, then it says that Safari, Chrome and Edge there cannot connect, and names an Android tablet or a computer as the way to connect, instead of telling the runner to install Chrome.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "an iPhone or iPad gets its own advice"
- **Arrange:** iPad facts: Mac platform with 5 touch points, and an iPhone user agent in a second case.
- **Act:** Open `/band`.
- **Assert:** The text names Safari, Chrome and Edge as unable to connect here, and offers an Android tablet or a computer. It never says to install Chrome.

### L2-005 AC3

> Given a page that is not in a secure context, when the band screen opens, then it says that connecting needs HTTPS or localhost.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "an insecure page names HTTPS"
- **Arrange:** `isSecureContext` is false.
- **Act:** Open `/band`.
- **Assert:** The text says connecting needs HTTPS or localhost.

### L2-005 AC4

> Given Web Bluetooth is present but Bluetooth is off or blocked by the system or a policy, when the runner opens the band screen, then it names that cause, what to turn on and an action to check again.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "Bluetooth that is off can be checked again"
- **Arrange:** `getAvailability()` resolves false, then true.
- **Act:** Open `/band`, then press "Check again".
- **Assert:** "Bluetooth is off on this device" and what to turn on show first.
- **Failure and recovery:** After the check, "Connect band" is enabled.

### L2-005 AC5

> Given any of these cases, when the runner starts a run, then every feature except the device connection works.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "no Bluetooth never blocks a run"
- **Arrange:** Each of the four cases above.
- **Act:** Start a free run at 10 km/h for 1 minute, then end it.
- **Assert:** Distance reads 0.17 km and results open. Heart rate reads "—".

## [L2-006](../../../specs/L2.md#l2-006-finding-and-connecting-a-device): Finding and connecting a device

### L2-006 AC1

> Given the band screen, when it shows, then it has one connect action and one state in words: not connected, connecting, connected, reconnecting or failed. A standard heart rate monitor is offered below the band as another source.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "one action and one state"
- **Arrange:** `FakeBluetooth` ready.
- **Act:** Open `/band`, connect, drop and fail in turn.
- **Assert:** One "Connect band" button shows. The state reads "Not connected", "Connecting", "Connected", "Reconnecting" or "Failed". The heart rate monitor section comes after it.

### L2-006 AC2

> Given the runner presses connect, when the browser's device chooser is requested, then the request comes only from that press and filters for the device type asked for.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/web-bluetooth-connector.spec.ts`
- **Test:** "the chooser opens only from the press"
- **Arrange:** `FakeBluetooth` records `requestDevice` calls.
- **Act:** Open `/band`, wait for load, then press Connect.
- **Assert:** There are 0 calls before the press and 1 after. Its filter holds the FitPro service. The monitor's button filters for `0x180D`.

### L2-006 AC3

> Given the runner's device is missing from the chooser, when they return, then the app offers a second search that lists every nearby device, and hints that the device is asleep, out of range or connected elsewhere.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "a missing device gets a wider search"
- **Arrange:** The first call rejects with `NotFoundError`.
- **Act:** Press Connect, then "Show every nearby device".
- **Assert:** The hint names asleep, out of range or connected elsewhere. The second call has `acceptAllDevices: true`.
- **Failure and recovery:** The band chosen in the second search connects.

### L2-006 AC4

> Given the runner closes the chooser without a choice, when the band screen returns, then it shows a neutral message, not an error.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "closing the chooser is not an error"
- **Arrange:** `requestDevice` rejects with `NotFoundError`.
- **Act:** Press Connect.
- **Assert:** "No device chosen" shows as a status, not an alert, and Connect stays enabled.

### L2-006 AC5

> Given a chosen device, when connecting and starting it up has not finished within 15 seconds or fails sooner, then the attempt ends, the app lets go of the device, says that it was out of reach or did not answer, and offers to try again. A device that connects but sends no heart rate stays connected and follows L2-021.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/web-bluetooth-connector.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "an attempt ends after 15 seconds"
- **Arrange:** A device whose `connect()` never resolves. A second device connects and stays silent.
- **Act:** Press Connect and run the clock 15 seconds.
- **Assert:** "The band was out of reach or did not answer" and "Try again" show. The fake records one `disconnect()`. The silent device still reads "Connected".
- **Failure and recovery:** "Try again" with an answering device connects.

### L2-006 AC6

> Given a chosen device that offers none of the supported services, when the connection is checked, then the app says it is not a supported band or heart rate monitor and disconnects it.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/web-bluetooth-connector.spec.ts`
- **Test:** "an unsupported device is let go"
- **Arrange:** A device with only the Battery Service.
- **Act:** Connect to it.
- **Assert:** "This is not a supported band or heart rate monitor" shows, and the fake is disconnected.
- **Failure and recovery:** "Choose another device" opens the chooser.

### L2-006 AC7

> Given a connected device, when the runner chooses disconnect, then the app stops listening and shows it as not connected within 2 seconds.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "disconnect takes effect within 2 seconds"
- **Arrange:** A connected fake band.
- **Act:** Press Disconnect and run the clock 2 seconds.
- **Assert:** The state reads "Not connected". The fake has no listener left.

## [L2-007](../../../specs/L2.md#l2-007-remembered-devices): Remembered devices

### L2-007 AC1

> Given a device connected once, when the app opens again in a browser that lets it list permitted devices, then the band screen offers to reconnect it by name in one press without the chooser.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`; Unit test — `frontend/projects/infrastructure/src/bluetooth/web-bluetooth-connector.spec.ts`
- **Test:** "a known band reconnects in one press"
- **Arrange:** `getDevices()` returns the stored device.
- **Act:** Reload, open `/band`, press "Reconnect V35960 band".
- **Assert:** The state reads "Connected" with 0 calls to `requestDevice`.
- **Failure and recovery:** When the device does not answer in 15 seconds, "Try again" and "Connect another band" show.

### L2-007 AC2

> Given a browser that cannot list permitted devices, when the band screen opens, then the normal connect action is offered and no error shows.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "a browser without a device list shows no error"
- **Arrange:** `getDevices` removed, one stored device.
- **Act:** Open `/band`.
- **Assert:** "Connect band" shows. No alert is present.

### L2-007 AC3

> Given a remembered device, when the runner chooses to forget it, then its stored name and identifier are deleted from the device.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "forgetting removes the device"
- **Arrange:** One stored device.
- **Act:** Press "Forget this device", then reload.
- **Assert:** No reconnect action shows, and the `devices` area is empty.

## [L2-021](../../../specs/L2.md#l2-021-help-connecting-the-band): Help connecting the band

### L2-021 AC1

> Given the runner chooses the band, when the connect step shows, then it says to disconnect the band from the FitPro2 phone app first, or turn off Bluetooth on the phone, because a band talks to one device at a time.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "the advice comes before the search"
- **Arrange:** `FakeBluetooth` ready.
- **Act:** Open the connect step.
- **Assert:** The text says to disconnect the band from the FitPro2 phone app or turn off the phone's Bluetooth, because a band talks to one device at a time.

### L2-021 AC2

> Given the band did not connect or sent no heart rate within 60 seconds of connecting, when the message shows, then it repeats that advice, offers to try again and offers diagnostic recording.

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`; Hardware checklist, not verified — `docs/hardware-checks.md`
- **Test:** "silence brings the advice back"
- **Arrange:** A device that connects and sends nothing.
- **Act:** Run the clock 60 seconds.
- **Assert:** The advice shows again with "Try again" and "Record diagnostics".
- **Failure and recovery:** A reading at 70 seconds clears the message and shows heart rate.

### L2-021 AC3

> Given the band stays silent, when the runner starts a run, then nothing is blocked and heart rate reads "—".

- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "a silent band blocks nothing"
- **Arrange:** The same silent device.
- **Act:** Start a run.
- **Assert:** The countdown opens and heart rate reads "—" during the run.

## Failure and recovery

Each behaviour promised under [Failure handling](README.md#failure-handling), with the scenarios that prove it. An F number
is a scenario below, for a failure that no criterion covers in full.

| ID | Promise | Proved by |
| --- | --- | --- |
| F1 | Chooser closed | [L2-006 AC4](#l2-006-ac4) |
| F2 | Device missing | [L2-006 AC3](#l2-006-ac3) |
| F3 | 15 seconds without an answer | [L2-006 AC5](#l2-006-ac5) |
| F4 | Wrong device | [L2-006 AC6](#l2-006-ac6) |
| F5 | No heart rate for 60 seconds | [L2-021 AC2](#l2-021-ac2) |
| F6 | Bluetooth off or blocked | [L2-005 AC4](#l2-005-ac4), [F6](#f6) |
| F7 | `getDevices` missing | [L2-007 AC2](#l2-007-ac2) |

### F6

> Bluetooth off or blocked

- **Traces to:** [L2-005](../../../specs/L2.md#l2-005-browser-support-explained)
- **Proof:** Playwright — `frontend/e2e/specs/band/connect-a-band.spec.ts`
- **Test:** "a blocked Bluetooth is named and can be checked again"
- **Arrange:** `FakeBluetooth` whose `requestDevice()` rejects with `SecurityError` once, then works.
- **Act:** Open `/band` and press "Connect band".
- **Assert:** The message says that this browser blocks Bluetooth for the page and what to turn on. It is not the text for Bluetooth that is off. "Check again" shows, and a run can still be started.
- **Failure and recovery:** Press "Check again", then "Connect band". The state reads "Connected" and the message is gone.
