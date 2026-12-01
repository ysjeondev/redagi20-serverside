
// ======================================================
// 20.4.6 Redux Saga 미들웨어 추가
// 파일: src/index.js
//
// 기존 기능:
// 1. Redux Thunk
// 2. SSR 초기 상태 주입
// 3. React 18 Hydration
//
// 추가 기능:
// 4. Redux Saga 미들웨어
// ======================================================
import React from 'react';
import {
    createRoot,
    hydrateRoot
} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import {
    createStore,
    applyMiddleware
} from 'redux';
import { Provider } from 'react-redux';
// 기존 Redux Thunk
import { thunk } from 'redux-thunk';
// [신규] Redux Saga 미들웨어
import createSagaMiddleware from 'redux-saga';
// [수정] rootSaga 추가
import rootReducer, { rootSaga } from './modules';
import App from './App';
// ======================================================
// 1. 서버에서 전달받은 Redux 초기 상태
// ======================================================
const preloadedState = window.__PRELOADED_STATE__;
console.log(
    '[Client] 서버 초기 상태:',
    preloadedState
);
// ======================================================
// 2. Redux Saga 미들웨어 생성 [신규]
// ======================================================
const sagaMiddleware = createSagaMiddleware();
// ======================================================
// 3. Redux Store 생성 [수정]
// ======================================================
// 기존 Thunk 미들웨어와 신규 Saga 미들웨어를
// 함께 적용한다.
// ======================================================
const store = createStore(
rootReducer,
preloadedState,
applyMiddleware(
        thunk,
        sagaMiddleware
    )
);
// ======================================================
// 4. 루트 Saga 실행 [신규]
// ======================================================
sagaMiddleware.run(rootSaga);
// ======================================================
// 5. 사용이 끝난 전역 초기 상태 제거
// ======================================================
delete window.__PRELOADED_STATE__;
console.log(
    '[Client] Redux Store:',
    store.getState()
);
// ======================================================
// 6. React 컴포넌트 구성
// ======================================================
const jsx = (
<React.StrictMode>
<Provider
            store={store}
            serverState={preloadedState}
        >
<BrowserRouter>
<App />
</BrowserRouter>
</Provider>
</React.StrictMode>
);
// ======================================================
// 7. React가 연결될 HTML 요소
// ======================================================
const rootElement = document.getElementById('root');
// ======================================================
// 8. SSR 및 CSR 환경 구분
// ======================================================
if (preloadedState !== undefined) {
// 기존 SSR Hydration 기능 유지
console.log('[React] SSR Hydration 실행');
hydrateRoot(rootElement, jsx);
} else {
// 기존 CSR 렌더링 기능 유지
console.log('[React] CSR 렌더링 실행');
const root = createRoot(rootElement);
root.render(jsx);
}
