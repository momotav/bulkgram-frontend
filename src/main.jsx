import React from 'react'
import ReactDOM from 'react-dom/client'
import { PrivyProvider } from '@privy-io/react-auth'
import App from './App'
import './styles/global.css'

const PRIVY_APP_ID = 'cmlplos1r00eb0cjlit08scox'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        loginMethods: ['email', 'wallet'],
        appearance: {
          theme: 'dark',
          accentColor: '#FFFEF0',
          logo: '/assets/logo.png',
          showWalletLoginFirst: true,
        },
        embeddedWallets: {
          createOnLogin: 'off',
        },
        walletConnectCloudProjectId: undefined,
      }}
    >
      <App />
    </PrivyProvider>
  </React.StrictMode>,
)
