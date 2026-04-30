# คู่กระเป๋า

เว็บแอปรายรับรายจ่ายสำหรับใช้ร่วมกันสองคน เหมาะกับคู่รักหรือคนที่แชร์ค่าใช้จ่ายกัน

## ฟีเจอร์ที่เตรียมไว้

- บันทึกรายรับและรายจ่าย
- เลือกคนจ่าย: ฉัน / แฟน
- เลือกค่าใช้จ่ายร่วมแบบ 50/50
- สรุปรายรับ รายจ่าย เงินคงเหลือ และค่าใช้จ่ายร่วมรายเดือน
- คำนวณยอดที่ต้องโอนเคลียร์กัน
- กรองรายการตามคนจ่ายหรือเฉพาะรายการร่วม
- Export / Import ข้อมูลเป็น JSON
- พร้อม deploy เป็นเว็บออนไลน์
- รองรับ Firebase Firestore สำหรับ sync ข้อมูลระหว่างมือถือสองเครื่อง

## เปิดใช้งานในเครื่อง

```powershell
node server.js
```

แล้วเปิด:

```text
http://127.0.0.1:5173
```

## ใช้ออนไลน์แบบง่ายที่สุด

ถ้าต้องการแค่เปิดเว็บออนไลน์ แต่ข้อมูลยังอยู่แยกตามเครื่อง ให้ deploy โฟลเดอร์นี้ขึ้น Vercel, Netlify หรือ GitHub Pages ได้เลย

ไฟล์ที่ต้องมีบนโฮสต์:

- `index.html`
- `styles.css`
- `app.js`
- `config.js`
- `manifest.webmanifest`
- `vercel.json` หรือ `netlify.toml` ตามแพลตฟอร์มที่ใช้

## ใช้ออนไลน์จริงกับแฟนแบบข้อมูล sync กัน

ต้องเปิด Firebase Firestore ก่อน

1. ไปที่ Firebase Console
2. สร้าง Project ใหม่
3. เพิ่ม Web App
4. คัดลอก Firebase config
5. เปิด Authentication และเปิด Anonymous sign-in
6. เปิด Firestore Database
7. ใส่ Rules จากไฟล์ `firestore.rules`
8. แก้ไฟล์ `config.js`

ตัวอย่าง:

```js
window.COUPLE_WALLET_CONFIG = {
  coupleId: "your-secret-couple-id",
  people: {
    me: "ชื่อคุณ",
    partner: "ชื่อแฟน",
  },
  firebase: {
    enabled: true,
    config: {
      apiKey: "xxx",
      authDomain: "xxx.firebaseapp.com",
      projectId: "xxx",
      storageBucket: "xxx.appspot.com",
      messagingSenderId: "xxx",
      appId: "xxx",
    },
  },
};
```

ใช้ `coupleId` เป็นรหัสลับที่เดายาก แล้วส่ง URL เว็บให้แฟนเปิดจากมือถือ เมื่อทั้งคู่ใช้ config ชุดเดียวกัน ข้อมูลจะ sync กันผ่าน Firestore

## โครงสร้างข้อมูล

รายการหนึ่งรายการเก็บข้อมูลแบบนี้:

```json
{
  "id": "unique-id",
  "type": "expense",
  "amount": 420,
  "note": "ข้าวเย็น",
  "category": "อาหาร",
  "paidBy": "partner",
  "isShared": true,
  "isSettled": false,
  "date": "2026-04-30",
  "createdAt": "2026-04-30T00:00:00.000Z",
  "updatedAt": "2026-04-30T00:00:00.000Z"
}
```

## วิธีใช้ประจำวัน

1. เปิดเว็บจากมือถือ
2. เพิ่มรายการทุกครั้งที่จ่ายหรือมีรายรับ
3. ถ้าเป็นค่าใช้จ่ายร่วม ให้เลือก `ใช่ 50/50`
4. ดูกล่อง `หารกัน` เพื่อรู้ว่าใครต้องโอนให้ใคร
5. เมื่อโอนกันแล้ว กด `เคลียร์แล้ว`
6. กด `Export` เป็นระยะเพื่อสำรองข้อมูล
