import { StrictMode } from 'react';
import { ConfigProvider, theme } from 'antd';
import { createRoot } from 'react-dom/client';

import { UpdatePrompt } from '@/components/pwa/update-prompt.tsx';

import App from './App.tsx';

import '@/libs/pwa/install.ts';
import './i18n';
import './assets/index.css';

const antdTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#0071ec',
    colorBgElevated: '#2c2c30',
    colorBgContainer: 'rgba(255, 255, 255, 0.12)',
    colorBorder: 'transparent',
    colorText: '#ffffff',
    colorTextPlaceholder: 'rgba(235, 235, 245, 0.78)',
    borderRadius: 14,
    fontSize: 13,
    fontFamily: 'inherit'
  },
  components: {
    Slider: {
      railBg: 'rgba(255, 255, 255, 0.22)',
      railHoverBg: 'rgba(255, 255, 255, 0.28)',
      trackBg: '#3f9eff',
      trackHoverBg: '#3f9eff',
      handleColor: '#ffffff',
      handleActiveColor: '#ffffff',
      dotActiveBorderColor: '#3f9eff'
    }
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider theme={antdTheme}>
      <div className="flex h-screen w-screen flex-col items-center justify-center overflow-hidden">
        <App />
      </div>
      <UpdatePrompt />
    </ConfigProvider>
  </StrictMode>
);
