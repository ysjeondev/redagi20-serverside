
// ======================================================
// 20.4.6 루트 리듀서 및 루트 Saga
// 파일: src/modules/index.js
// ======================================================

import { combineReducers } from 'redux';
import { all } from 'redux-saga/effects';

// 사용자 전체 목록 - Redux Thunk
import users from './users';

// 사용자 상세 조회 - Redux Saga
import user, { userSaga } from './user';

// ======================================================
// 1. 루트 리듀서 생성
// ======================================================

const rootReducer = combineReducers({

    users: users,

    user: user

});

// ======================================================
// 2. 루트 Saga 생성
// ======================================================

export function* rootSaga() {

    yield all([
        userSaga()
    ]);

}

export default rootReducer;
