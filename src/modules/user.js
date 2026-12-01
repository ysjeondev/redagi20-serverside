
// ======================================================
// 사용자 상세 조회 Redux Saga 모듈
// 파일: src/modules/user.js
// ======================================================

import axios from 'axios';
import { call, put, takeLatest } from 'redux-saga/effects';

// 1. 액션 타입 정의
const GET_USER = 'user/GET_USER';
const GET_USER_SUCCESS = 'user/GET_USER_SUCCESS';
const GET_USER_FAILURE = 'user/GET_USER_FAILURE';

// ======================================================
// 2. 액션 생성 함수
// ======================================================

// 사용자 번호를 payload에 저장한다.
export const getUser = id => ({
    type: GET_USER,
    payload: id
});

// ======================================================
// 3. 사용자 상세 조회 API
// ======================================================

const getUserApi = id => {

    return axios.get(
        `https://jsonplaceholder.typicode.com/users/${id}`
    );

};

// ======================================================
// 4. 사용자 상세 조회 Saga
// ======================================================

function* getUserSaga(action) {

    try {

        // API 호출 및 응답 대기
        const response = yield call(
            getUserApi,
            action.payload
        );

        // 조회 성공 액션 발생
        yield put({
            type: GET_USER_SUCCESS,
            payload: response.data
        });

    } catch (error) {

        // 조회 실패 액션 발생
        yield put({
            type: GET_USER_FAILURE,
            payload: error.message
        });

    }

}

// ======================================================
// 5. 사용자 Saga 등록
// ======================================================

export function* userSaga() {

    // 여러 사용자를 연속 클릭하면
    // 가장 최근 요청의 결과를 처리한다.
    yield takeLatest(GET_USER, getUserSaga);

}

// ======================================================
// 6. 초기 상태
// ======================================================

const initialState = {
    loading: false,
    user: null,
    error: null
};

// ======================================================
// 7. 사용자 상세 조회 Reducer
// ======================================================

export default function user(
    state = initialState,
    action
) {

    switch (action.type) {

        case GET_USER:

            return {
                ...state,
                loading: true,
                user: null,
                error: null
            };

        case GET_USER_SUCCESS:

            return {
                ...state,
                loading: false,
                user: action.payload,
                error: null
            };

        case GET_USER_FAILURE:

            return {
                ...state,
                loading: false,
                user: null,
                error: action.payload
            };

        default:

            return state;

    }

}
