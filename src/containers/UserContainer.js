// ======================================================
// 20.4.8 Redux Saga SSR 사용자 상세 조회
// 파일: src/containers/UserContainer.js
//
// 역할:
// 1. 사용자 상세 정보 조회
// 2. Redux Saga 액션 실행
// 3. SSR 데이터 사전 로딩
// 4. 서버 데이터 재사용 및 중복 조회 방지
// ======================================================
import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import User from '../components/User';
import { getUser } from '../modules/user';
// SSR 데이터 로딩 컴포넌트
import { Preloader } from '../lib/PreloadContext';
const UserContainer = ({
    id,
    user,
    loading,
    error,
    getUser
}) => {

    // --------------------------------------------------
    // 1. 사용자 번호 유효성 검사
    // --------------------------------------------------
    const validId = Number.isInteger(id) && id > 0;

    // 현재 요청한 사용자 정보가 이미 존재하는지 확인
    const hasUser = Boolean(user && user.id === id);

    // --------------------------------------------------
    // 2. 클라이언트 환경에서 상세 조회
    // --------------------------------------------------
    useEffect(() => {
    if (!validId) {
            return;
        }

        // SSR에서 가져온 데이터가 있으면 재사용
        if (hasUser) {
            return;
        }

        // 사용자 상세 조회 Saga 실행
        getUser(id);
    }, [id, validId, hasUser, getUser]);

    // --------------------------------------------------
    // 3. 잘못된 사용자 번호 처리
    // --------------------------------------------------

    if (!validId) {
        return <div>잘못된 사용자 번호입니다.</div>;
    }

    // --------------------------------------------------
    // 4. 화면 출력 및 서버 데이터 로딩
    // --------------------------------------------------

    return (
        <>
            {/* API 요청 진행 중 */}
            {loading && (
                <div>사용자 정보를 불러오는 중...</div>
            )}

            {/* API 요청 실패 */}
            {!loading && error && (
                <div>조회 오류 : {error}</div>
            )}

            {/* 현재 사용자의 상세 정보 출력 */}
            {!loading && !error && hasUser && (
                <User user={user} />
            )}

            {/* 서버 환경에서 Saga 조회 액션 실행 */}
            {!hasUser && (
                <Preloader
                    resolve={() => getUser(id)}
                />
            )}
        </>
    );
};

// ======================================================
// 5. Redux Store 연결
// ======================================================
export default connect(
state => ({
        user: state.user.user,
        loading: state.user.loading,
        error: state.user.error
    }),
    {
        getUser
    }
)(UserContainer);
