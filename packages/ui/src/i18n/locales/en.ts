const en = {
  translation: {
    serial: {
      notSupported:
        'This browser cannot control keyboard and mouse. Use Chrome or Brave on a desktop computer.',
      failed: 'The port could not be opened. Close other apps that use it, then choose it again.'
    },
    camera: {
      authorize:
        'Camera access is blocked. Allow it with the icon at the left of the address bar, then try again.',
      failed:
        'The video device could not be opened. Close other apps that use it, then choose it again.'
    },
    menu: {
      keyboard: 'Keyboard',
      mouse: 'Mouse'
    },
    video: {
      best: 'Automatic',
      receiving: 'Receiving {{size}} at {{rate}} fps',
      resolution: 'Resolution',
      scale: 'Scale',
      rotation: 'Rotation',
      customResolution: 'Add Custom',
      custom: {
        width: 'Width',
        height: 'Height',
        add: 'Add',
        remove: 'Remove Custom'
      },
      title: 'Display',
      fit: 'Fit',
      stretch: 'Stretch',
      crop: 'Crop to Width'
    },
    audio: {
      tip: 'Tip',
      permission:
        'Microphone access is required to connect your USB audio device. The operating system classifies USB inputs as microphones, so this permission is necessary.\n\nThis action is solely for device connectivity and does not enable audio recording.',
      viewDoc: 'View document.',
      ok: 'Ok',
      auto: 'Automatic',
      off: 'Off',
      status: {
        active: 'Connected',
        off: 'Audio is off.',
        noPermission: 'Microphone permission is missing.',
        noInputs:
          '{{browser}} reports no audio inputs. Reconnect the device, or quit {{browser}} completely and start it again.',
        notFound: 'The audio input of the capture device was not recognized. Select it below.',
        failed: 'The audio input could not be opened.'
      },
      title: 'Sound'
    },
    keyboard: {
      shields:
        'Brave Shields keeps system keys such as Alt+Tab on this computer. Turn Shields off for this site, then use full screen to send them.',
      noSystemKeys: 'This browser keeps system keys such as Alt+Tab on this computer.',
      paste: 'Paste',
      shortcut: {
        title: 'Shortcuts',
        custom: 'Add',
        capture: 'Click here to capture shortcut',
        clear: 'Clear',
        save: 'Save',
        captureTips:
          'Capturing system-level keys (such as the Windows key) requires full-screen permission.',
        enterFullScreen: 'Toggle full-screen mode.',
        delete: 'Delete Shortcut'
      },
      hide: 'Hide Keyboard',
      onScreen: 'On-Screen'
    },
    mouse: {
      cursor: {
        title: 'Cursor',
        pointer: 'Pointer',
        grab: 'Grab',
        cell: 'Cell',
        hide: 'Hide'
      },
      mode: 'Mode',
      direction: 'Scroll Direction',
      scrollUp: 'Up',
      scrollDown: 'Down',
      speed: 'Scroll Speed',
      fast: 'Fast',
      slow: 'Slow',
      requestPointer: 'Using relative mode. Please click desktop to get mouse pointer.',
      jiggler: {
        title: 'Mouse Jiggler'
      },
      absoluteShort: 'Absolute',
      relativeShort: 'Relative'
    },
    settings: {
      reset: 'Reset All Settings',
      confirmReset: 'Reset and Reload Now',
      language: 'Language',
      document: 'Open Documentation',
      title: 'Settings'
    },
    pwa: {
      install: 'Install App',
      updateAvailable: 'A new version is available. Updating disconnects the current session.',
      update: 'Update',
      later: 'Later'
    },
    toolbar: {
      buttons: 'Toolbar Buttons',
      title: 'Toolbar',
      show: 'Show Toolbar',
      pin: 'Always Show Toolbar',
      fullscreen: 'Enter Full Screen',
      exitFullscreen: 'Exit Full Screen'
    },
    connect: {
      title: 'Connect to a Computer',
      choose: 'Choose the devices once. They are remembered for next time.',
      waitingTitle: 'Waiting for Your Device',
      waiting: 'Plug in the NanoKVM-USB and it connects by itself.',
      permission:
        'NanoKVM-USB appears to {{browser}} as a camera, so its picture needs camera access.',
      allowCamera: 'Allow Camera Access',
      thisComputer: 'This Computer',
      otherComputer: 'Other Computer'
    },
    devices: {
      title: 'Devices',
      video: 'Video',
      control: 'Keyboard and Mouse',
      chooseVideo: 'Choose Video Device',
      choosePort: 'Choose Serial Port',
      allPorts: 'Show All Serial Ports',
      noVideo: 'No video devices found',
      connected: 'Connected',
      change: 'Change',
      autoConnect: 'Connect Automatically',
      disconnect: 'Disconnect'
    },
    control: {
      missing: 'Keyboard and mouse are not connected.',
      forgotten: '{{browser}} needs you to choose the port again.',
      connect: 'Connect',
      why: 'Why?',
      helpTitle: 'Let {{browser}} Remember the Port',
      help: '{{browser}} on Linux forgets serial ports that have no serial number when it closes. This command allows this site to use your device permanently:',
      helpAfter:
        'Run it in a terminal, then restart {{browser}}. {{browser}} will then show that it is managed by an organization; that refers to this file.',
      copy: 'Copy Command'
    },
    paste: {
      checked: 'Checked with Windows',
      experimental: 'Experimental',
      speed: 'Speed',
      slow: 'Slow',
      normal: 'Normal',
      fast: 'Fast',
      title: 'Paste Text',
      text: 'Text to type',
      placeholder: 'Enter or paste the text here',
      layout: 'Keyboard Layout of the Other Computer',
      missing: 'This layout cannot type:',
      failed: 'Typing stopped because the connection was lost.',
      summary: '{{total}} characters, at least {{seconds}} s',
      type: 'Type Text',
      typeWithout: 'Type Without Them',
      typing: 'Typing…',
      progress: '{{typed}} of {{total}} characters',
      stop: 'Stop'
    },
    signIn: {
      title: 'Sign In',
      description:
        'Types these on the sign-in screen of the other computer and presses Enter. Your password manager can fill them in. Nothing is saved.',
      name: 'User Name (Optional)',
      password: 'Password',
      submit: 'Sign In'
    },
    screenshot: {
      title: 'Screenshot',
      full: 'Whole Screen',
      area: 'Select Area',
      hint: 'Drag to select an area. Press Esc to cancel.'
    },
    recorder: {
      start: 'Record Video',
      stop: 'Stop Recording'
    }
  }
}

export default en
