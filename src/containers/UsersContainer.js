
// ======================================================
// 사용자 전체 목록 조회 컨테이너
// 파일: src/containers/UsersContainer.js
// Redux Thunk 방식
// ======================================================

import React, { useEffect } from 'react';
import { connect } from 'react-redux';

// 사용자 전체 목록 화면
import Users from '../components/Users';

// 사용자 전체 목록 조회 Thunk 함수
import { getUsers } from '../modules/users';

// 기존 SSR 데이터 로딩 기능
import { Preloader } from '../lib/PreloadContext';

const UsersContainer = ({ users, getUsers }) => {

    // 클라이언트에서 사용자 목록 조회
    useEffect(() => {

        // 이미 사용자 목록이 존재하면 조회 생략
        if (users) return;

        // 사용자 전체 목록 API 호출
        getUsers();

    }, [users, getUsers]);

    return (
        <>
            {/* 사용자 전체 목록 출력 */}
            <Users users={users} />

            {/* 서버 사이드 렌더링 데이터 로딩 */}
            <Preloader resolve={getUsers} />
        </>
    );
};

// Redux Store 연결
export default connect(
    state => ({
        users: state.users.users
    }),
    {
        getUsers
    }
)(UsersContainer);
