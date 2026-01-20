import React from 'react';
import { Provider } from 'react-redux';
import { store } from './core/store/store';
import AppRouter from './core/router/AppRouter';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <AppRouter />
    </Provider>
  );
}

export default App;
