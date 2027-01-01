# NanoKVM-USB

<div align="center">

![NanoKVM-USB](https://wiki.sipeed.com/hardware/assets/NanoKVM/usb/NanoKVM-USB.png)

</div>

> Finger-sized 4K USB KVM for Server/SBCs

## Introduction

The NanoKVM-USB is a convenient tool for operations and multi-device collaboration. It allows you to perform maintenance tasks without the need for a keyboard, mouse, or monitor. Using just a single computer and no additional software downloads, you can start graphical operations directly through the Chrome browser.

NanoKVM-USB captures HDMI video signals and transmits them to the host via USB 3.0. Unlike typical USB capture cards, NanoKVM-USB also captures keyboard and mouse input from the host and sends it to the target machine in real-time, eliminating the need for traditional screen and peripheral connections. It also supports HDMI loop-out, with a maximum resolution of 4K@30Hz, making it easy to connect to a large display.

![wiring](https://wiki.sipeed.com/hardware/assets/NanoKVM/usb/wiring.png)
<br>

## Technical Specifications

| | NanoKVM-USB | Mini-KVM | KIWI-KVM |
| --- | :---: | :---: | :---: |
| HDMI Input | 4K@30fps / Pro 4K@60fps  | 1080P@60fps | 4K@30fps |
| HDMI Loopout | 4K@30fps / Pro 4K@60fps | None | None |
| USB Capture | 1080P@60fps / Pro 4K@60fps | 1080P@60fps | 1080P@60fps |
| USB Interface | USB3.0 | USB2.0 | USB3.0 |
| USB Switch | Yes | Yes | No |
| Keyboard & Mouse | Yes | Yes | Yes |
| Clipboard | Yes | Yes | Yes |
| Software | No setup needed, works in Chrome | Host App required | Host App required |
| Latency | 50-100ms | 50-100ms | 50-100ms |
| Volume | 57x25x23mm | 61x13.5x53mm | 80x80x10mm |
| Shell Material | Aluminum Alloy | Aluminum Alloy | Plastics |
| Color | Black / Blue / Red | Black | Black |
| Price | `$39.9/$49.9`, Pro `$59.9/$69.9` | `$89 / $109` | `$69 / $99` |

<br>

![interface](https://wiki.sipeed.com/hardware/assets/NanoKVM/usb/interface.jpg)

> **Note:** For the best experience, please use a USB 3.0 cable to connect the device.

## Web Application

This repository contains the web application only, in [`browser`](browser). It needs desktop Chrome, Brave or another Chromium-based browser.

### Deployment

Run `docker-compose up -d` and open `http://localhost:9000`, or build and serve it yourself as described in the [browser README](browser/README.md).

> Camera, microphone, serial port and installation only work in a secure context: serve the application from `localhost` or over HTTPS.

### Install as an app

The application is a PWA. Use the install icon in Chrome's address bar, or **Settings → Install App** in the toolbar. Once installed it opens in its own window and starts offline. When a new version is deployed the app offers to update; it never reloads by itself, because that would end the current session.

### Remembered devices

The video device and the serial port are remembered and connected automatically, both at the start and when they are plugged in later. This can be turned off in **Devices → Connect Automatically**.

Chrome on Linux forgets serial ports that report no USB serial number when it is closed, and then asks for the port again. To allow it permanently, click **Why?** in the message at the bottom and run the command shown there. It creates a browser policy ([`SerialAllowUsbDevicesForUrls`](https://chromeenterprise.google/policies/#SerialAllowUsbDevicesForUrls)) for this site and this kind of device. The command uses the right folder for Chrome, Chromium, Brave and Edge.

### Brave

* **System keys** such as Alt+Tab and the Windows key only reach the other computer if Shields are off for this site (the lion icon in the address bar) and the app is in full screen.
* **Recordings** are downloaded when they end, because Brave turns off direct access to files. They are kept by the browser until then, so stop a recording before closing the window.

### Picture quality

**Display → Resolution → Automatic** is the default. It uses 4K at 60 fps if the device offers it and this screen can show it, and otherwise 1080p at 60 fps. The line below it shows the resolution and frame rate that really arrive.

Set the controlled computer to the same resolution, so that nothing is scaled. The 4K model offers it 1080p and 4K only: 1440p is a 4K picture that was scaled down. 4K at 60 fps does not fit through USB 3.0 uncompressed, so text can look better in 1080p. If the frame rate is low, use a USB 3 port and cable, or turn on hardware acceleration in Chrome.

### Linux serial port permission

If connecting to the serial port fails with a permission error, run the command for your system, then log out and log back in.

* Debian: `sudo usermod -a -G dialout $USER`
* Arch: `sudo usermod -a -G uucp $USER`

### No audio

The speaker icon in the toolbar has an orange badge when audio is not connected. The toolbar hides itself; move the pointer to the handle at the top edge to show it. Click the icon to see the reason, to select the audio input, and to see the incoming level:

* **The level moves but nothing is heard:** the problem is on the output side. Check the volume of Chrome in the system mixer and the selected output device.
* **The level does not move:** the capture device delivers silence. On the controlled computer, select the HDMI output as the sound output. On this computer, check that the input is not muted in the system sound settings.
* **No audio inputs are reported:** quit Chrome completely and start it again. Chrome can lose its audio inputs when PipeWire or PulseAudio restarts.

On Linux, `pactl list short sources` shows whether the system itself sees the audio input. If it is missing, check that the profile of the card is not set to *Off*.

## Where to Buy

* [AliExpress Store]() (To be released)
* [Taobao Store]() (To be released)
* [Pre-sale Page](https://sipeed.com/nanokvm/usb)
