import { StrictMode } from 'react'
import { StyleProvider } from '@ant-design/cssinjs'
import { ConfigProvider, theme } from 'antd'
import { createRoot } from 'react-dom/client'

import { createDevice } from '@nanokvm/core'
import { App, initServices } from '@nanokvm/ui'

import '@nanokvm/ui/libs/pwa/install.ts'
import '@nanokvm/ui/i18n'
import '@nanokvm/ui/styles/index.css'

import { BrowserPlatform } from './platform/browser'
import { UpdatePrompt } from './update-prompt'

const platform = new BrowserPlatform()
initServices(platform, createDevice(platform.transport))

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
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StyleProvider layer>
      <ConfigProvider theme={antdTheme}>
        <div className="flex h-screen w-screen flex-col items-center justify-center overflow-hidden">
          <App />
        </div>
        <UpdatePrompt />
      </ConfigProvider>
    </StyleProvider>
  </StrictMode>
)
