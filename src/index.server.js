
// ======================================================
// 20.4.8 redux-saga를 위한 서버 사이드 렌더링 작업
// 파일: src/index.server.js
//
// 기존 기능 유지:
// 1. Post 컴포넌트 SSR
// 2. render(post) 함수
// 3. Redux Thunk 데이터 로딩
// 4. PreloadContext 연결
// 5. Redux 초기 상태 반환
//
// 20.4.8 추가 기능:
// 6. Redux Saga 미들웨어 연결
// 7. Saga 작업 완료 대기
// 8. 모든 API 데이터 로딩 후 최종 SSR
// ======================================================


// ======================================================
// 1. React 및 서버 렌더링 라이브러리
// ======================================================

import React from 'react';
import ReactDOMServer from 'react-dom/server';

// React Router v5 서버용 라우터
import { StaticRouter } from 'react-router-dom';

// Redux 관련 라이브러리
import { createStore, applyMiddleware } from 'redux';
import { Provider } from 'react-redux';

// Redux Thunk (기존 named export 방식 유지)
import { thunk } from 'redux-thunk';

// [20.4.8 추가]
// Saga 미들웨어 생성 및 Saga 종료 처리
import createSagaMiddleware, { END } from 'redux-saga';

// 프로젝트의 루트 리듀서 및 루트 Saga
import rootReducer, { rootSaga } from './modules';

// 서버 데이터 로딩 Context
import PreloadContext from './lib/PreloadContext';

// 기존 React 애플리케이션
import App from './App';


// ======================================================
// 2. 기존 게시글 SSR 기능 유지
// ======================================================

function Post({ post }) {

    return (
        <article>
            <h1>게시글 상세보기</h1>
            <h2>{post.title}</h2>
            <p>{post.body}</p>
            <hr />
            <small>게시글 번호: {post.id}</small>
        </article>
    );

}


// ======================================================
// 3. 기존 Express 서버의 게시글 SSR 함수
// ======================================================
//
// 기존 render(post) 함수는 삭제하거나
// 이름을 변경하지 않는다.
// ======================================================

export function render(post) {

    return ReactDOMServer.renderToString(
        <Post post={post} />
    );

}


// ======================================================
// 4. Redux 기반 SSR 함수
// ======================================================
//
// 요청 URL 예시:
// /red
// /blue
// /users
// /users/8
// ======================================================

export async function renderApp(url) {

    // --------------------------------------------------
    // ① 요청마다 새로운 Redux Store 생성
    // --------------------------------------------------

    // 서버 요청별 Saga 미들웨어 생성
    const sagaMiddleware = createSagaMiddleware();

    // Redux Thunk와 Redux Saga를 함께 등록
    const store = createStore(
        rootReducer,
        applyMiddleware(thunk, sagaMiddleware)
    );

    // Saga 실행 및 Task 객체 저장
    const sagaTask = sagaMiddleware.run(rootSaga);


    try {

        // ----------------------------------------------
        // ② PreloadContext에 전달할 객체 생성
        // ----------------------------------------------

        const preloadContext = {

            // 데이터 로딩 완료 여부
            done: false,

            // Thunk가 반환한 Promise 저장
            promises: []

        };


        // ----------------------------------------------
        // ③ 서버에서 렌더링할 React 컴포넌트 구성
        // ----------------------------------------------

        const jsx = (

            <PreloadContext.Provider value={preloadContext}>

                <Provider store={store}>

                    <StaticRouter location={url} context={{}}>

                        <App />

                    </StaticRouter>

                </Provider>

            </PreloadContext.Provider>

        );


        // ==============================================
        // ④ 첫 번째 렌더링
        // [20.4.8 추가]
        // ==============================================
        //
        // 첫 번째 렌더링의 목적은 HTML 응답이 아니라
        // Preloader를 실행하는 것이다.
        //
        // UsersContainer:
        // getUsers() → Redux Thunk 실행
        //
        // UserContainer:
        // getUser(id) → Redux Saga 실행
        // ==============================================

        ReactDOMServer.renderToStaticMarkup(jsx);

        console.log('[SSR] 1차 렌더링 완료');


        // ==============================================
        // ⑤ 비동기 데이터 로딩 완료 대기
        // [20.4.8 추가]
        // ==============================================

        // Redux Thunk 작업 완료 대기
        await Promise.all(preloadContext.promises);

        console.log('[SSR] Redux Thunk 작업 완료');


        // Saga가 새로운 액션을 기다리는 작업 종료
        // 이미 실행 중인 일반적인 Saga 작업은
        // 완료될 때까지 기다릴 수 있다.
        store.dispatch(END);

        // Redux Saga 작업 완료 대기
        await sagaTask.toPromise();

        console.log('[SSR] Redux Saga 작업 완료');


        // ==============================================
        // ⑥ 데이터 로딩 완료 설정
        // [20.4.8 추가]
        // ==============================================
        //
        // 두 번째 렌더링에서 Preloader가
        // API를 다시 호출하지 않도록 설정한다.
        // ==============================================

        preloadContext.done = true;


        // ==============================================
        // ⑦ 두 번째 렌더링
        // ==============================================
        //
        // API 데이터가 저장된 Redux Store를 기반으로
        // 최종 HTML 문자열을 생성한다.
        // ==============================================

        const html = ReactDOMServer.renderToString(jsx);

        console.log('[SSR] 2차 렌더링 완료');


        // ==============================================
        // ⑧ Redux Store의 현재 상태 가져오기
        // ==============================================

        const preloadedState = store.getState();

        console.log(
            '[SSR] Redux 초기 상태:',
            preloadedState
        );


        // ==============================================
        // ⑨ HTML과 Redux 상태를 함께 반환
        // ==============================================
        //
        // 기존 Express 서버와의 호환성을 위해
        // 반환 객체의 속성 이름을 그대로 유지한다.
        // ==============================================

        return {
            html,
            preloadedState
        };


    } catch (error) {

        // ==============================================
        // ⑩ 서버 렌더링 오류 처리
        // [20.4.8 추가]
        // ==============================================

        // 오류 발생 시 남아 있는 Saga 작업 정리
        sagaTask.cancel();

        console.error('[SSR] 렌더링 오류:', error);

        // Express 서버에서 오류를 처리하도록 전달
        throw error;

    }

}
