<div align="center">

<img src="apps/browser/public/icons/app-512.png" width="128" alt="">

# NanoKVM

See and control another computer from your browser, over USB.

**[Open the app: kvm.lisowski.dev](https://kvm.lisowski.dev)**

![The app showing another computer, with the mouse settings open](apps/browser/public/screenshots/control.png)

</div>

NanoKVM is a web app for the [Sipeed NanoKVM-USB](https://sipeed.com/nanokvm/usb), a small adapter that captures the HDMI output of a computer and acts as its keyboard and mouse. Nothing has to be installed on either computer.

This is an independent fork of [sipeed/NanoKVM-USB](https://github.com/sipeed/NanoKVM-USB). It contains the web app only and is not affiliated with Sipeed.

## Features

- **Installable app** that opens in its own window and starts offline
- **Remembers your devices** and connects to them by itself
- **Best picture by default:** up to 4K at 60 fps, with the received resolution and frame rate shown
- **Sound** from the other computer, with a level meter that helps to find problems
- **Keyboard and mouse**, shortcuts such as Ctrl+Alt+Del, and an on-screen keyboard
- **Paste text** with a preview, for US, UK, Polish, German, French, Spanish, Italian and many more keyboard layouts
- **Sign in** to the other computer with your password manager
- **Screenshots and recordings** of the other computer
- **Your toolbar:** hide the buttons that you do not use
- **Mouse jiggler** that keeps the other computer awake

## Get started

1. Connect the HDMI output and a USB port of the computer you want to control to the NanoKVM-USB, and the NanoKVM-USB to this computer with a **USB 3.0** cable. Sipeed's [guide](https://wiki.sipeed.com/nanokvmusb) shows the ports.
2. Open [kvm.lisowski.dev](https://kvm.lisowski.dev) in desktop Chrome, Brave or another Chromium-based browser.
3. Allow camera access, then choose the video device and the serial port. This is needed only once.

The picture, the sound and your keys stay between your computer and the NanoKVM-USB. They are not sent to the website.

### Install as an app

Use the install icon in the address bar, or **Settings → Install App** in the toolbar. When a new version is available the app offers to update; it never reloads by itself, because that would end the current session.

## Using the app

The toolbar hides itself. Move the pointer to the handle at the top edge to show it, or turn on **Settings → Always Show Toolbar**.

### Paste text

**Keyboard → Paste**, or Ctrl+Shift+Insert, types the text on the other computer key by key. Choose the keyboard layout that is set _on the other computer_. Seven layouts are checked against Windows. The experimental ones come from Linux, and some of their symbols are on other keys on Windows. If characters get lost, choose a slower speed. Characters that the layout cannot type are listed before anything is sent.

### Sign in

**Keyboard → Sign In** types a user name and password on the sign-in screen of the other computer and presses Enter. Nothing is saved. If the layout cannot type one of the characters, nothing is sent, because a wrong password can lock the account.

### Screenshots

**Screenshot** saves the whole screen or a selected area as PNG, in the resolution of the other computer.

### Remembered devices

The video device and the serial port are remembered and connected automatically, both at the start and when they are plugged in later. This can be turned off in **Devices → Connect Automatically**.

If your port is not in the list, use **Show All Serial Ports**.

Chrome on Linux forgets serial ports that report no USB serial number when it is closed, and then asks for the port again. To allow it permanently, click **Why?** in the message at the bottom and run the command shown there. It creates a browser policy ([`SerialAllowUsbDevicesForUrls`](https://chromeenterprise.google/policies/#SerialAllowUsbDevicesForUrls)) for this site and this kind of device. The command uses the right folder for Chrome, Chromium, Brave and Edge.

### Brave

- **System keys** such as Alt+Tab and the Windows key only reach the other computer if Shields are off for this site (the lion icon in the address bar) and the app is in full screen.
- **Recordings** are downloaded when they end, because Brave turns off direct access to files. They are kept by the browser until then, so stop a recording before closing the window.

### Picture quality

**Display → Resolution → Automatic** is the default. It uses 4K at 60 fps if the device offers it and this screen can show it, and otherwise 1080p at 60 fps. The line below it shows the resolution and frame rate that really arrive.

Set the controlled computer to the same resolution, so that nothing is scaled. The 4K model offers it 1080p and 4K only: 1440p is a 4K picture that was scaled down. 4K at 60 fps does not fit through USB 3.0 uncompressed, so text can look better in 1080p. If the frame rate is low, use a USB 3 port and cable, or turn on hardware acceleration in Chrome.

## Troubleshooting

### Linux serial port permission

If connecting to the serial port fails with a permission error, run the command for your system, then log out and log back in.

- Debian: `sudo usermod -a -G dialout $USER`
- Arch: `sudo usermod -a -G uucp $USER`

### No audio

The speaker icon in the toolbar has an orange badge when audio is not connected. Click the icon to see the reason, to select the audio input, and to see the incoming level:

- **The level moves but nothing is heard:** the problem is on the output side. Check the volume of Chrome in the system mixer and the selected output device.
- **The level does not move:** the capture device delivers silence. On the controlled computer, select the HDMI output as the sound output. On this computer, check that the input is not muted in the system sound settings.
- **No audio inputs are reported:** quit Chrome completely and start it again. Chrome can lose its audio inputs when PipeWire or PulseAudio restarts.

On Linux, `pactl list short sources` shows whether the system itself sees the audio input. If it is missing, check that the profile of the card is not set to _Off_.

## Run it yourself

```shell
git clone https://github.com/BlacksQare/NanoKVM-USB.git
cd NanoKVM-USB
docker compose up -d
```

Then open `http://localhost:9000`. Camera, serial port and installation only work in a secure context: serve the app from `localhost` or over HTTPS.

To work on the code, see the [development notes](apps/browser/README.md).

## Credits and license

The hardware and the original software are made by [Sipeed](https://github.com/sipeed/NanoKVM-USB). This fork is distributed under the same license, [GPL-3.0](LICENSE).
