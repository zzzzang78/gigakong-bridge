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
  // 선생님 비밀번호 (모든 기가콩 수업 게임 공통). 원문이 아니라 해시값이에요.
  // 바꾸려면 교사용 화면의 [🔑 비밀번호 변경]에서 새 해시를 만들어 여기에 붙여 넣으세요.
  teacherHash: '80347d3643431a7daba33b6b39a3a6787854b35462c287b5ef028bdfc2785705'
};
