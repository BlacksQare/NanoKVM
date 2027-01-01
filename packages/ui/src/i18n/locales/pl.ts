const pl = {
  translation: {
    serial: {
      notSupported:
        'Ta przeglądarka nie obsługuje klawiatury i myszy. Użyj Chrome lub Brave na komputerze.',
      failed:
        'Nie udało się otworzyć portu. Zamknij inne aplikacje, które go używają, i wybierz go ponownie.'
    },
    camera: {
      authorize:
        'Dostęp do kamery jest zablokowany. Zezwól na niego ikoną po lewej stronie paska adresu i spróbuj ponownie.',
      failed:
        'Nie udało się otworzyć urządzenia wideo. Zamknij inne aplikacje, które go używają, i wybierz je ponownie.'
    },
    menu: {
      keyboard: 'Klawiatura',
      mouse: 'Mysz'
    },
    video: {
      best: 'Automatyczna',
      receiving: 'Odbierane: {{size}}, {{rate}} kl./s',
      resolution: 'Rozdzielczość',
      customResolution: 'Dodaj własną',
      custom: {
        width: 'Szerokość',
        height: 'Wysokość',
        add: 'Dodaj',
        remove: 'Usuń własne'
      },
      title: 'Ekran',
      scale: 'Skala',
      rotation: 'Obrót',
      fit: 'Dopasuj',
      stretch: 'Rozciągnij',
      crop: 'Przytnij do szerokości'
    },
    audio: {
      tip: 'Wskazówka',
      permission:
        'Połączenie z urządzeniem audio USB wymaga dostępu do mikrofonu, ponieważ system operacyjny traktuje wejścia USB jako mikrofony.\n\nUprawnienie służy wyłącznie do połączenia z urządzeniem i nie włącza nagrywania dźwięku.',
      viewDoc: 'Zobacz dokumentację.',
      ok: 'Ok',
      auto: 'Automatycznie',
      off: 'Wyłączony',
      status: {
        active: 'Połączono',
        off: 'Dźwięk jest wyłączony.',
        noPermission: 'Brak uprawnienia do mikrofonu.',
        noInputs:
          '{{browser}} nie widzi żadnych wejść audio. Podłącz urządzenie ponownie albo całkowicie zamknij i uruchom {{browser}}.',
        notFound: 'Nie rozpoznano wejścia audio urządzenia przechwytującego. Wybierz je poniżej.',
        failed: 'Nie udało się otworzyć wejścia audio.'
      },
      title: 'Dźwięk'
    },
    keyboard: {
      shields:
        'Osłony Brave zatrzymują klawisze systemowe, np. Alt+Tab, na tym komputerze. Wyłącz osłony dla tej strony i użyj pełnego ekranu, aby je wysyłać.',
      noSystemKeys:
        'Ta przeglądarka zatrzymuje klawisze systemowe, np. Alt+Tab, na tym komputerze.',
      paste: 'Wklej',
      shortcut: {
        title: 'Skróty',
        custom: 'Dodaj',
        capture: 'Kliknij tutaj i naciśnij skrót',
        clear: 'Wyczyść',
        save: 'Zapisz',
        delete: 'Usuń skrót',
        captureTips:
          'Przechwytywanie klawiszy systemowych (np. klawisza Windows) wymaga pełnego ekranu.',
        enterFullScreen: 'Przełącz pełny ekran.'
      },
      hide: 'Ukryj klawiaturę',
      onScreen: 'Ekranowa'
    },
    mouse: {
      cursor: {
        title: 'Kursor',
        pointer: 'Wskaźnik',
        grab: 'Chwyć',
        cell: 'Zaznacz',
        hide: 'Ukryj'
      },
      mode: 'Tryb',
      direction: 'Kierunek przewijania',
      scrollUp: 'W górę',
      scrollDown: 'W dół',
      speed: 'Szybkość przewijania',
      fast: 'Szybko',
      slow: 'Powoli',
      requestPointer: 'Tryb względny. Kliknij obraz, aby przejąć wskaźnik myszy.',
      absoluteShort: 'Absolutny',
      relativeShort: 'Względny',
      jiggler: {
        title: 'Poruszanie myszą'
      }
    },
    settings: {
      reset: 'Przywróć ustawienia domyślne',
      confirmReset: 'Przywróć i załaduj ponownie',
      language: 'Język',
      document: 'Otwórz dokumentację',
      title: 'Ustawienia'
    },
    pwa: {
      install: 'Zainstaluj aplikację',
      updateAvailable: 'Dostępna jest nowa wersja. Aktualizacja rozłączy bieżącą sesję.',
      update: 'Aktualizuj',
      later: 'Później'
    },
    toolbar: {
      buttons: 'Przyciski paska',
      title: 'Pasek narzędzi',
      show: 'Pokaż pasek narzędzi',
      pin: 'Zawsze pokazuj pasek narzędzi',
      fullscreen: 'Pełny ekran',
      exitFullscreen: 'Zamknij pełny ekran'
    },
    connect: {
      title: 'Połącz z komputerem',
      choose: 'Wybierz urządzenia raz. Zostaną zapamiętane na przyszłość.',
      waitingTitle: 'Oczekiwanie na urządzenie',
      waiting: 'Podłącz NanoKVM-USB, a połączy się samo.',
      permission:
        '{{browser}} widzi NanoKVM-USB jako kamerę, dlatego obraz wymaga dostępu do kamery.',
      allowCamera: 'Zezwól na dostęp do kamery',
      thisComputer: 'Ten komputer',
      otherComputer: 'Drugi komputer'
    },
    devices: {
      title: 'Urządzenia',
      video: 'Obraz',
      control: 'Klawiatura i mysz',
      chooseVideo: 'Wybierz urządzenie wideo',
      choosePort: 'Wybierz port szeregowy',
      allPorts: 'Pokaż wszystkie porty',
      noVideo: 'Nie znaleziono urządzeń wideo',
      connected: 'Połączono',
      change: 'Zmień',
      autoConnect: 'Łącz automatycznie',
      disconnect: 'Rozłącz'
    },
    control: {
      missing: 'Klawiatura i mysz nie są połączone.',
      forgotten: '{{browser}} wymaga ponownego wyboru portu.',
      connect: 'Połącz',
      why: 'Dlaczego?',
      helpTitle: 'Zapamiętanie portu w {{browser}}',
      help: '{{browser}} na Linuksie po zamknięciu zapomina porty szeregowe bez numeru seryjnego. To polecenie na stałe zezwala tej stronie na używanie Twojego urządzenia:',
      helpAfter:
        'Uruchom je w terminalu, a potem uruchom ponownie {{browser}}. {{browser}} pokaże wtedy, że jest zarządzany przez organizację; chodzi o ten plik.',
      copy: 'Kopiuj polecenie'
    },
    paste: {
      checked: 'Sprawdzone z Windows',
      experimental: 'Eksperymentalne',
      speed: 'Szybkość',
      slow: 'Wolno',
      normal: 'Normalnie',
      fast: 'Szybko',
      title: 'Wklejanie tekstu',
      text: 'Tekst do wpisania',
      placeholder: 'Wpisz lub wklej tekst tutaj',
      layout: 'Układ klawiatury drugiego komputera',
      missing: 'Ten układ nie pozwala wpisać:',
      failed: 'Wpisywanie przerwano, bo utracono połączenie.',
      summary: 'Znaki: {{total}}, co najmniej {{seconds}} s',
      type: 'Wpisz tekst',
      typeWithout: 'Wpisz bez nich',
      typing: 'Wpisywanie…',
      progress: 'Znaki: {{typed}} z {{total}}',
      stop: 'Zatrzymaj'
    },
    signIn: {
      title: 'Logowanie',
      description:
        'Wpisuje dane na ekranie logowania drugiego komputera i naciska Enter. Może je uzupełnić menedżer haseł. Nic nie jest zapisywane.',
      name: 'Nazwa użytkownika (opcjonalnie)',
      password: 'Hasło',
      submit: 'Zaloguj'
    },
    screenshot: {
      title: 'Zrzut ekranu',
      full: 'Cały ekran',
      area: 'Zaznacz obszar',
      hint: 'Przeciągnij, aby zaznaczyć obszar. Esc anuluje.'
    },
    recorder: {
      start: 'Nagraj obraz',
      stop: 'Zatrzymaj nagrywanie'
    }
  }
}

export default pl
