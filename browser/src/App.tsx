import { useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { useMediaQuery } from 'react-responsive';

import { ConnectScreen } from '@/components/connect-screen';
import { ReconnectControl } from '@/components/connect-screen/reconnect-control.tsx';
import { Keyboard } from '@/components/keyboard';
import { Mouse } from '@/components/mouse';
import { Screen } from '@/components/screen';
import { Toolbar } from '@/components/toolbar';
import { VirtualKeyboard } from '@/components/virtual-keyboard';
import { serialStateAtom, videoStateAtom, videoStreamAtom } from '@/jotai/device.ts';
import { isKeyboardEnableAtom } from '@/jotai/keyboard.ts';
import { mouseJigglerModeAtom } from '@/jotai/mouse.ts';
import { start } from '@/libs/connection.ts';
import { mouseJiggler } from '@/libs/mouse-jiggler';

const App = () => {
  const isBigScreen = useMediaQuery({ minWidth: 850 });

  const isVideoConnected = useAtomValue(videoStateAtom) === 'connected';
  // Stays set while another resolution is being opened
  const hasStream = useAtomValue(videoStreamAtom) !== null;
  const isControlConnected = useAtomValue(serialStateAtom) === 'connected';
  const isKeyboardEnable = useAtomValue(isKeyboardEnableAtom);
  const jigglerMode = useAtomValue(mouseJigglerModeAtom);

  useEffect(() => {
    start();
  }, []);

  useEffect(() => {
    mouseJiggler.setMode(isControlConnected ? jigglerMode : 'disable');
  }, [isControlConnected, jigglerMode]);

  return (
    <>
      <Screen />

      {!hasStream && !isVideoConnected && <ConnectScreen />}

      {hasStream && (
        <>
          <Toolbar />
          <ReconnectControl />

          {isControlConnected && (
            <>
              <Mouse />
              {isKeyboardEnable && <Keyboard />}
            </>
          )}
        </>
      )}

      <VirtualKeyboard isBigScreen={isBigScreen} />
    </>
  );
};

export default App;
