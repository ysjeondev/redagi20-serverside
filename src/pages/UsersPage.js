// ======================================================
// 20.4.7 사용자 목록 및 상세 페이지
// 파일: src/pages/UsersPage.js
//
// React Router v5 방식
// ======================================================
import React from 'react';
import { Route } from 'react-router-dom';
// 사용자 전체 목록 컨테이너
import UsersContainer from '../containers/UsersContainer';
// 사용자 상세 정보 컨테이너
import UserContainer from '../containers/UserContainer';
const UsersPage = () => {
return (
        <div>
{/* 기존 사용자 전체 목록 출력 */}
            <UsersContainer />
{/* 사용자 상세 조회 라우트 */}
            <Route
path="/users/:id"
render={({ match }) => (
<UserContainer
id={parseInt(match.params.id, 10)}
/>
)}
/>
</div>
    );
};
export default UsersPage;