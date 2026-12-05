const express = require('express');
const path = require('path');

// 파일 읽기 기능
const fs = require('fs');

// Webpack으로 빌드한 SSR 렌더링 함수
// render    : 기존 게시글 SSR
// renderApp : Redux 기반 SSR
const { render, renderApp } = require('../dist/server');

const app = express();
const PORT = 5000;

// ====================================================
// 20.4.5 클라이언트 빌드 경로 설정
// ====================================================

// CRA에서 생성한 build 폴더의 절대 경로
const clientBuildPath = path.resolve(
    __dirname,
    '../build'
);

// CRA 빌드 파일 목록 읽기
const manifest = JSON.parse(
    fs.readFileSync(
        path.join(
            clientBuildPath,
            'asset-manifest.json'
        ),
        'utf8'
    )
);

// 기존 CSS 정적 파일 제공 기능 유지
app.use(
    '/static',
    express.static(path.join(__dirname, 'public'))
);

// ====================================================
// 기존 게시글 SSR용 CSS 정적 파일 제공
// ====================================================

app.use(
    '/static',
    express.static(
        path.join(__dirname, 'public')
    )
);


// ====================================================
// 20.4.5 React 클라이언트 빌드 파일 제공
// ====================================================

app.use(
    '/static',
    express.static(
        path.join(clientBuildPath, 'static')
    )
);


// 게시글 상세보기 라우트
app.get('/posts/:id', async (req, res) => {
    try {
        // URL의 게시글 번호 추출
        // 예: /posts/1 → id = "1"
        const id = req.params.id;
        
        // API 호출
        const response = await fetch(
            `https://jsonplaceholder.typicode.com/posts/${id}`
        );
        
        // API 요청 실패 여부 확인
        if (!response.ok) {
            res.status(response.status).send(
                '게시글을 가져오지 못했습니다.'
            );
            return;
        }
        // JSON 응답을 JavaScript 객체로 변환
        const post = await response.json();
        
        // 조회된 게시글이 없는 경우
        if (!post || !post.id) {
            res.status(404).send('게시글이 없습니다.');
            return;
        }
        
        // React 컴포넌트를 HTML로 변환
        const reactHtml = render(post);
        
        // 전체 HTML 문서 생성
        const html = `
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport"
                      content="width=device-width, initial-scale=1">
            <title>React SSR 게시글</title>
            <link rel="stylesheet"
                      href="/static/style.css">
            </head>
            <body>
                <div id="root">
                    ${reactHtml}
                </div>
            </body>
            </html>
        `;
        // 완성된 HTML 응답
        res.send(html);
    } catch (error) {
        // 네트워크 오류, 렌더링 오류 등을 처리
        console.error('SSR 데이터 로딩 오류:', error);
        res.status(500).send(
            '서버에서 데이터를 처리하는 중 오류가 발생했습니다.'
        );
    }
});


// ====================================================
// 20.4.5 Redux 초기 상태 주입 및 SSR 처리
//
// /users : 사용자 목록
// /red   : Red 컴포넌트
// /blue  : Blue 컴포넌트
// ====================================================

app.get(
     ['/users', '/users/:id', '/red', '/blue'],
    async (req, res) => {

        try {

            // ========================================
            // 1. 서버 사이드 렌더링 실행
            // ========================================
            // src/index.server.js에서 생성한
            // HTML과 Redux Store 상태를 전달받는다.

            const {
                html: reactHtml,
                preloadedState
            } = await renderApp(req.originalUrl);


            // ========================================
            // 2. Redux 상태를 JSON 문자열로 변환
            // ========================================
            // '<' 문자를 이스케이프 처리하여
            // 스크립트 삽입 공격 위험을 줄인다.

            const serializedState = JSON
                .stringify(preloadedState)
                .replace(/</g, '\\u003c');


            // ========================================
            // 3. 클라이언트 CSS 파일 태그 생성
            // ========================================

            const cssTags = manifest.entrypoints

                .filter(file => file.endsWith('.css'))

                .map(file =>
                    `<link rel="stylesheet" href="/${file.replace(/^\/+/, '')}">`
                )

                .join('\n');


            // ========================================
            // 4. 클라이언트 JS 파일 태그 생성
            // ========================================

            const scriptTags = manifest.entrypoints

                .filter(file => file.endsWith('.js'))

                .map(file =>
                    `<script defer src="/${file.replace(/^\/+/, '')}"></script>`
                )

                .join('\n');


            // ========================================
            // 5. 전체 HTML 문서 생성
            // ========================================

            const html = `
                <!DOCTYPE html>
                <html lang="ko">

                <head>

                    <meta charset="UTF-8">

                    <meta name="viewport"
                          content="width=device-width,
                                   initial-scale=1">

                    <title>React Redux SSR</title>

                    ${cssTags}

                </head>

                <body>

                    <!-- 서버에서 생성한 React HTML -->
                    <div id="root">${reactHtml}</div>


                    <!-- 서버 Redux 초기 상태 주입 -->
                    <script>
                        window.__PRELOADED_STATE__ =
                            ${serializedState};
                    </script>


                    <!-- 클라이언트 React 실행 -->
                    ${scriptTags}

                </body>

                </html>
            `;


            // ========================================
            // 6. 완성된 HTML 브라우저 전달
            // ========================================

            res.send(html);

        } catch (error) {

            // ========================================
            // 7. 서버 오류 처리
            // ========================================

            console.error(
                'Redux SSR 처리 오류:',
                error
            );

            res.status(500).send(
                'Redux SSR 처리 중 오류가 발생했습니다.'
            );

        }

    }
);

// 기존 기본 페이지도 유지
app.get('/', (req, res) => {
    res.redirect('/posts/1');
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`SSR 서버 실행: http://localhost:${PORT}`);
});
