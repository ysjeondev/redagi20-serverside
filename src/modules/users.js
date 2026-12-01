
// ======================================================
// 사용자 전체 목록 조회 - Redux Thunk
// 파일: src/modules/users.js
// ======================================================

import axios from 'axios';

// 1. 액션 타입 정의
const GET_USERS = 'users/GET_USERS';
const GET_USERS_SUCCESS = 'users/GET_USERS_SUCCESS';
const GET_USERS_FAILURE = 'users/GET_USERS_FAILURE';

// ======================================================
// 2. 사용자 목록 조회 Thunk 함수
// ======================================================

export const getUsers = () => async dispatch => {

    // API 요청 시작
    dispatch({
        type: GET_USERS
    });

    try {

        // 사용자 전체 목록 조회
        const response = await axios.get(
            'https://jsonplaceholder.typicode.com/users'
        );

        // API 요청 성공
        dispatch({
            type: GET_USERS_SUCCESS,
            payload: response.data
        });

    } catch (error) {

        // API 요청 실패
        dispatch({
            type: GET_USERS_FAILURE,
            payload: error.message
        });

    }

};

// ======================================================
// 3. 초기 상태
// ======================================================

const initialState = {

    loading: false,

    // 중요: user가 아닌 users
    users: null,

    error: null

};

// ======================================================
// 4. 사용자 목록 Reducer
// ======================================================

export default function users(
    state = initialState,
    action
) {

    switch (action.type) {

        case GET_USERS:

            return {
                ...state,
                loading: true,
                error: null
            };

        case GET_USERS_SUCCESS:

            return {
                ...state,
                loading: false,

                // 중요: 사용자 목록 배열 저장
                users: action.payload,

                error: null
            };

        case GET_USERS_FAILURE:

            return {
                ...state,
                loading: false,
                error: action.payload
            };

        default:

            return state;

    }

}
