// 1. KHỞI TẠO FIREBASE
// Thông tin project Firebase (lấy từ Firebase Console)
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
let logged = false;
//#region fire
const firebaseConfig = {
    apiKey: "AIzaSyDal2XiUTjPmuEo4EZxqIANpKnEBw4-nrA",
    authDomain: "gaia-libwary.firebaseapp.com",
    projectId: "gaia-libwary",
    storageBucket: "gaia-libwary.firebasestorage.app",
    messagingSenderId: "400779014736",
    appId: "1:400779014736:web:34ae236a6f83d9f4cf9755",
    measurementId: "G-662JK7YLXW"
  };

// Kết nối tới Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// 2. XỬ LÝ ĐĂNG NHẬP / ĐĂNG XUẤT
// Tạo provider đăng nhập Google
const provider = new firebase.auth.GoogleAuthProvider();
const uid = JSON.parse(localStorage.getItem("uid")) || [];
// Hàm đăng nhập

function GGlogin() {
  firebase.auth().signInWithPopup(provider)
    .then((result) => {
      const user = result.user;

      document.getElementById("email").innerText = user.email;

      createUserIfNotExist(user);
      localStorage.setItem("uid", JSON.stringify(user.uid));
    })
    .catch((err) => console.log(err));
}
function createUserIfNotExist(user) {
  const ref = db.collection("users").doc(user.uid);
  ref.get().then((doc) => {
    if (!doc.exists) {
      ref.set({
        email: user.email,
        name: user.displayName || "Anonymous",
        photoURL: user.photoURL || "",
        
      }).then(() => {
        console.log("son")
        window.location.href = "index.html";
        listenUser(user.uid);
      });
    } else {
      listenUser(user.uid);
      window.location.href = "index.html";
    }
  });
}

// Hàm đăng xuất
function logout() {
  firebase.auth().signOut()
    .then(() => {
      window.location.href = "login.html";
    })
    .catch((err) => console.log(err));
}

// 3. TẠO USER TRONG DATABASE (Firestore)



// 4. LẤY DỮ LIỆU USER (REALTIME)
// Biến để lưu listener (tránh bị lặp)
// Listener realtime
let unsubscribe = null;

function listenUser(uid) {
  const ref = db.collection("users").doc(uid);
  if (unsubscribe) unsubscribe(); // huỷ listener cũ nếu có
  unsubscribe = ref.onSnapshot((doc) => {
    if (!doc.exists) return;
    const data = doc.data();

    // 🌟 update email + balance realtime
  });
}

firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    // 1. ĐÃ ĐĂNG NHẬP
    console.log("Đã đăng nhập:", user.uid);
    logged = true;

    // 🌟 Lắng nghe dữ liệu realtime từ Firestore
    listenUser(user.uid);

  } else {
    // 2. CHƯA ĐĂNG NHẬP
    localStorage.removeItem("uid");
    logged = false;
    console.log("Chưa đăng nhập");
    
    const path = window.location.pathname;
    if (!path.endsWith('login.html') && !path.endsWith('register.html')) {
      window.location.href = 'login.html';
    }
  }
});


// // 7. Nạp tiền
// function deposit(uid) {
//   const user = firebase.auth().currentUser;
//   console.log("👉 Bắt đầu nạp tiền cho UID:", uid);

//   const ref = db.collection("users").doc(uid);

//   // 🌟 Dùng set + merge để:
//   // - Nếu chưa có document → tự tạo
//   // - Nếu đã có → cập nhật
//   ref.set({
//     email: user.email, // 🌟 FIX QUAN TRỌNG
//     balance: firebase.firestore.FieldValue.increment(100000)
//   }, { merge: true })
//   .then(() => {
//     console.log("✅ Nạp tiền thành công");

//     // 🌟 FALLBACK (phòng trường hợp onSnapshot chưa chạy)
//     // -> cập nhật UI ngay cho học sinh thấy
//     const balanceEl = document.getElementById("balance");
//     const current = Number(balanceEl.innerText) || 0;
//     balanceEl.innerText = current + 100000;
//   })
//   .catch((err) => {
//     console.log(err)
//   });
// }
//#endregion
