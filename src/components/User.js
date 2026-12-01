
// ======================================================
// 사용자 상세 정보 화면
// 파일: src/components/User.js
// ======================================================

import React from 'react';

const User = ({ user }) => {

    if (!user) return null;

    return (
        <div>
            <hr />

            <h2>사용자 상세 정보</h2>

            <div>사용자 번호 : {user.id}</div>
            <div>이름 : {user.name}</div>
            <div>계정명 : {user.username}</div>
            <div>이메일 : {user.email}</div>
            <div>전화번호 : {user.phone}</div>
            <div>웹사이트 : {user.website}</div>
        </div>
    );
};

export default User;
