window.COUPLE_WALLET_CONFIG = {
  // เปลี่ยนเป็นรหัสของคู่คุณ รหัสนี้คือชื่อห้องข้อมูลใน Firestore
  coupleId: "lung-nangwang",

  people: {
    me: "ลุง",
    partner: "นั๊งวัง",
  },

  firebase: {
    // เปิดโหมดออนไลน์ผ่าน Firebase
    enabled: true,

    // ค่าจาก Firebase Console > Project settings > Your apps > Web app
    config: {
      apiKey: "AIzaSyC2BzcqyNfffMuGN8YIObpQCs3ariYBoxc",
      authDomain: "payment-nw.firebaseapp.com",
      projectId: "payment-nw",
      storageBucket: "payment-nw.firebasestorage.app",
      messagingSenderId: "616510333592",
      appId: "1:616510333592:web:9bf6a90158adfbe01326ed",
      measurementId: "G-RCQ6L45SDE",
    },
  },
};
