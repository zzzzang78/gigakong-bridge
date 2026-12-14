// ===== 기가콩 교량설계사무소 설정 =====
// Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)에서 받은 값을 아래 firebase 안에 붙여 넣으세요.
// 비워 두면 '이 노트북에만 저장' 모드로 동작해요 (같은 노트북에서 index.html과 teacher.html이 기록을 함께 씀).
window.BRIDGE_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyBlM-NfIkrNKQzEQKDNSWfdtDEujXbgRaE',
    authDomain: 'gigakong-bridge-7a962.firebaseapp.com',
    projectId: 'gigakong-bridge-7a962',
    storageBucket: 'gigakong-bridge-7a962.firebasestorage.app',
    messagingSenderId: '542303335787',
    appId: '1:542303335787:web:2e1125b369f277baf9c82e'
  },
  collection: 'bridge_rooms',   // Firestore에서 쓸 컬렉션 이름 (다른 게임과 섞이지 않게)
  // 선생님 로그인용 계정 이름 (실제 메일 주소가 아니에요). 비밀번호는 Firebase 로그인 서버에만 있어요.
  teacherEmail: 'teacher@zzzzang78.github.io'
};
