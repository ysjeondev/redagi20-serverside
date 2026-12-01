
// ======================================================
// 사용자 한 명의 상세 조회 컨테이너
// 파일: src/containers/UserContainer.js
// Redux Saga 방식
// ======================================================

import React, { useEffect } from 'react';
import { connect } from 'react-redux';

import User from '../components/User';
import { getUser } from '../modules/user';

const UserContainer = ({
    id,
    user,
    loading,
    error,
    getUser
}) => {

    useEffect(() => {

        // 유효한 사용자 번호가 없으면 API 호출 방지
        if (!Number.isInteger(id) || id <= 0) {
            return;
        }

        getUser(id);

    }, [id, getUser]);

    // 잘못된 사용자 번호 처리
    if (!Number.isInteger(id) || id <= 0) {
        return <div>잘못된 사용자 번호입니다.</div>;
    }

    if (loading) {
        return <div>사용자 정보를 불러오는 중...</div>;
    }

    if (error) {
        return <div>조회 오류 : {error}</div>;
    }

    if (!user || user.id !== id) {
        return null;
    }

    return <User user={user} />;
};

export default connect(
    state => ({
        user: state.user.user,
        loading: state.user.loading,
        error: state.user.error
    }),
    { getUser }
)(UserContainer);
