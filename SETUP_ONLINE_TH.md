# คู่มือเซ็ตอัพออนไลน์แบบละเอียด

ไฟล์นี้คือวิธีเอาเว็บแอป `คู่กระเป๋า` ขึ้นออนไลน์ให้คุณกับแฟนเปิดจากมือถือคนละเครื่อง แล้วเห็นข้อมูลเดียวกัน

## ภาพรวมก่อนเริ่ม

เว็บนี้ใช้ Firebase แค่ 3 ส่วน:

1. **Authentication** สำหรับให้เว็บล็อกอินแบบไม่ต้องสมัครบัญชี
2. **Firestore Database** สำหรับเก็บรายรับรายจ่าย
3. **Hosting** สำหรับเอาเว็บขึ้นออนไลน์

ไม่ต้องใช้ **Storage** เพราะ Storage เอาไว้เก็บไฟล์รูป/วิดีโอ ไม่ใช่ฐานข้อมูลรายรับรายจ่าย

ถ้าคุณเห็นหน้าที่เขียนว่า `Storage` และมีปุ่ม `Upgrade project` แปลว่าเข้าผิดเมนู ให้กดเมนูซ้าย `Firestore` แทน

## ขั้นที่ 1: เปิด Firestore Database

1. เข้า Firebase Console
2. เลือกโปรเจกต์ของคุณ
3. ที่เมนูซ้าย ดูตรง `Project shortcuts`
4. กด `Firestore`
5. ถ้ายังไม่เคยเปิด จะมีปุ่มประมาณ `Create database`
6. กด `Create database`
7. เลือกโหมดเริ่มต้น
   - ถ้ามีตัวเลือก `Production mode` ให้เลือก `Production mode`
   - ถ้ามีตัวเลือก `Test mode` ก็เลือกได้ชั่วคราว แต่เดี๋ยวเราจะใส่ rules เอง
8. เลือก Location เช่น `asia-southeast1` หรือ location ที่ใกล้ไทย
9. กด `Enable`

หลังทำเสร็จ คุณควรเห็นหน้า Firestore ที่มีแท็บประมาณ:

- Data
- Rules
- Indexes
- Usage

## ขั้นที่ 2: ใส่ Firestore Rules

1. อยู่ที่หน้า `Firestore`
2. กดแท็บ `Rules`
3. ลบ rules เดิมออก
4. คัดลอกเนื้อหาจากไฟล์ `firestore.rules` ไปวาง
5. กด `Publish`

ไฟล์อยู่ที่:

```text
C:\Users\USER\Documents\Codex\2026-04-30\new-chat\firestore.rules
```

Rules ที่เตรียมไว้จะอนุญาตให้คนที่เปิดเว็บล็อกอินแบบ anonymous แล้วอ่าน/เขียนข้อมูลใน collection `coupleWallets` ได้

## ขั้นที่ 3: เปิด Anonymous Authentication

1. ที่เมนูซ้าย กด `Authentication`
2. กด `Get started` ถ้ายังไม่เคยเปิด
3. ไปที่แท็บ `Sign-in method`
4. หา provider ชื่อ `Anonymous`
5. กดเข้าไป
6. เปิด `Enable`
7. กด `Save`

ถ้าไม่เปิดขั้นนี้ เว็บจะ sync Firestore ไม่ได้

## ขั้นที่ 4: สร้าง Web App เพื่อเอา Firebase config

1. กดไอคอนฟันเฟืองข้าง `Project Overview`
2. กด `Project settings`
3. เลื่อนลงมาที่ส่วน `Your apps`
4. กดไอคอนเว็บ `</>`
5. ตั้งชื่อแอป เช่น `couple-wallet`
6. ถ้ามี checkbox `Also set up Firebase Hosting` จะติ๊กหรือไม่ก็ได้
7. กด `Register app`
8. Firebase จะโชว์ config หน้าตาประมาณนี้:

```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...firebaseapp.com",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

ให้คัดลอกค่าข้างในมาใช้ในไฟล์ `config.js`

## ขั้นที่ 5: แก้ไฟล์ config.js

เปิดไฟล์นี้:

```text
C:\Users\USER\Documents\Codex\2026-04-30\new-chat\config.js
```

แก้ 4 จุด:

1. เปลี่ยน `coupleId`
2. เปลี่ยนชื่อ `me`
3. เปลี่ยนชื่อ `partner`
4. เปลี่ยน `firebase.enabled` เป็น `true`
5. วาง Firebase config จริง

ตัวอย่าง:

```js
window.COUPLE_WALLET_CONFIG = {
  coupleId: "mint-bank-2026-private",

  people: {
    me: "มิ้นท์",
    partner: "แบงค์",
  },

  firebase: {
    enabled: true,
    config: {
      apiKey: "AIza...",
      authDomain: "your-project.firebaseapp.com",
      projectId: "your-project",
      storageBucket: "your-project.appspot.com",
      messagingSenderId: "123456789",
      appId: "1:123456789:web:abcdef",
    },
  },
};
```

สำคัญมาก:

- `coupleId` ควรเดายาก อย่าใช้ `test`, `demo`, `love`
- ให้คุณกับแฟนใช้ URL เดียวกันและ config เดียวกัน
- ถ้าเปลี่ยน `coupleId` จะเหมือนเปลี่ยนห้องข้อมูลใหม่

## ขั้นที่ 6: ทดสอบในเครื่องก่อน

เปิด PowerShell แล้วรัน:

```powershell
cd C:\Users\USER\Documents\Codex\2026-04-30\new-chat
node server.js
```

เปิดเว็บ:

```text
http://127.0.0.1:5173
```

ดูมุมบนใต้ชื่อ `คู่กระเป๋า`

- ถ้าขึ้น `ออนไลน์ · ห้อง ...` แปลว่าเชื่อม Firebase สำเร็จ
- ถ้าขึ้น `ทดลองในเครื่อง · ยังไม่ sync` แปลว่ายังไม่ได้เชื่อม Firebase หรือ config ผิด

ลองเพิ่มรายการ 1 รายการ จากนั้นไป Firebase > Firestore > Data ควรเห็น:

```text
coupleWallets
  your-couple-id
    transactions: [...]
    updatedAt: ...
```

## ขั้นที่ 7: เอาขึ้น Firebase Hosting

ถ้ายังไม่มี Firebase CLI ให้ติดตั้งก่อน

วิธีง่ายบน Windows คือใช้ npm:

```powershell
npm install -g firebase-tools
```

ถ้า PowerShell ฟ้องเรื่อง script policy ให้ใช้คำสั่งนี้แทน:

```powershell
cmd /c npm install -g firebase-tools
```

บน Windows PowerShell ถ้าคำสั่ง `firebase login` ขึ้น error ว่า `firebase.ps1 cannot be loaded because running scripts is disabled` ให้ใช้ `firebase.cmd` แทนทุกคำสั่ง

ล็อกอิน:

```powershell
firebase.cmd login
```

เข้าโฟลเดอร์โปรเจกต์:

```powershell
cd C:\Users\USER\Documents\Codex\2026-04-30\new-chat
```

ผูกโปรเจกต์ Firebase:

```powershell
firebase.cmd use --add
```

เลือกโปรเจกต์ของคุณ แล้วตั้ง alias เป็น:

```text
default
```

Deploy:

```powershell
firebase.cmd deploy
```

หลัง deploy สำเร็จ จะได้ URL ประมาณ:

```text
https://your-project-id.web.app
```

ส่ง URL นี้ให้แฟนใช้ได้เลย

## ถ้าต้องการ deploy แค่ Hosting

ใช้คำสั่ง:

```powershell
firebase.cmd deploy --only hosting
```

## ถ้าต้องการ deploy แค่ Firestore rules

ใช้คำสั่ง:

```powershell
firebase.cmd deploy --only firestore:rules
```

## วิธีใช้งานหลังขึ้นออนไลน์

1. เปิด URL ที่ Firebase ให้มา เช่น `https://your-project-id.web.app`
2. คุณเพิ่มรายรับ/รายจ่ายของตัวเอง
3. แฟนเปิด URL เดียวกันในมือถือของแฟน
4. ถ้าคนใดคนหนึ่งเพิ่มรายการ อีกคนจะเห็นข้อมูลอัปเดตด้วย
5. ถ้าเป็นค่าใช้จ่ายร่วม ให้เลือก `หารร่วมกัน: ใช่ 50/50`
6. ดูกล่อง `หารกัน` เพื่อดูว่าใครควรโอนให้ใคร
7. โอนเงินจริงแล้วกด `เคลียร์แล้ว`

## จุดที่คนมักกดผิด

### อยู่หน้า Storage

ผิดที่ครับ ให้ไป `Firestore`

Storage เอาไว้เก็บไฟล์ เช่น รูป สลิป วิดีโอ ตอนนี้เว็บเราไม่ได้ใช้

### หา Firestore ไม่เจอ

ดูเมนูซ้าย:

- ถ้ามี `Project shortcuts` ให้กด `Firestore`
- หรือดูหมวด `Databases & Storage` แล้วหา `Firestore Database`

### เว็บยังขึ้นทดลองในเครื่อง

เช็กไฟล์ `config.js`:

- `firebase.enabled` ต้องเป็น `true`
- `apiKey`, `authDomain`, `projectId`, `appId` ต้องไม่ว่าง
- ต้องเปิด Anonymous Authentication แล้ว
- ต้องเปิด Firestore แล้ว

### เปิดเว็บแล้วข้อมูลไม่ sync

ให้เปิด DevTools Console ดู error หรือเช็ก:

- ใส่ Firestore rules แล้วกด `Publish` หรือยัง
- เปิด Anonymous sign-in หรือยัง
- `coupleId` ของเว็บที่คุณกับแฟนใช้เหมือนกันไหม
- deploy ไฟล์ `config.js` เวอร์ชันล่าสุดแล้วหรือยัง

## สำรองข้อมูล

ในหน้าเว็บมีปุ่ม:

- `Export` โหลดข้อมูลออกมาเป็นไฟล์ JSON
- `Import` เอาไฟล์ JSON กลับเข้าเว็บ

แนะนำให้กด Export เก็บไว้เป็นระยะ
