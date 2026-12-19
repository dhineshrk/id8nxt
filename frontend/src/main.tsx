import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'urql';
import { urqlClient } from './graphql/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider value={urqlClient}>
      <App />
    </Provider>
  </StrictMode>,
);
