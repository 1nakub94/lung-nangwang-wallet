# วิธีทำให้แก้เว็บจากที่ไหนก็ได้ด้วย GitHub Pages

วิธีนี้เหมาะกับสิ่งที่ต้องการคือ:

- กลับบ้านก็แก้เว็บได้
- ไม่ต้องใช้คอมเครื่องเดิม
- แก้ไฟล์ผ่านเว็บ GitHub ได้เลย
- กด Save/Commit แล้วเว็บออนไลน์อัปเดตเอง
- ยังใช้ Firebase Firestore เดิมเป็นฐานข้อมูล

## สิ่งที่ต้องเข้าใจ

เว็บมี 2 ส่วน:

1. **หน้าเว็บ**: `index.html`, `styles.css`, `app.js`, `config.js`
2. **ฐานข้อมูล**: Firebase Firestore project `payment-nw`

GitHub Pages จะเอาไว้โฮสต์หน้าเว็บ ส่วนข้อมูลรายรับรายจ่ายยังอยู่ที่ Firebase เหมือนเดิม

## ขั้นตอนสร้างเว็บบน GitHub Pages

## ทางลัดบนเครื่องนี้

ผมเตรียมสคริปต์ไว้ให้แล้ว:

```text
C:\Users\USER\Documents\Codex\2026-04-30\new-chat\publish_to_github.ps1
```

ให้เปิด PowerShell แล้วรัน:

```powershell
cd C:\Users\USER\Documents\Codex\2026-04-30\new-chat
powershell -ExecutionPolicy Bypass -File .\publish_to_github.ps1
```

ถ้าถามให้ login GitHub ให้ทำตามเบราว์เซอร์ที่เปิดขึ้นมา หลังจบสคริปต์จะได้ทั้ง GitHub repository และ GitHub Pages URL

### 1. สร้าง GitHub repository

1. เข้าเว็บ `https://github.com`
2. Login
3. กดปุ่ม `+` มุมขวาบน
4. กด `New repository`
5. ตั้งชื่อ repo เช่น:

```text
lung-nangwang-wallet
```

6. เลือก `Public`
7. กด `Create repository`

### 2. อัปโหลดไฟล์เว็บ

ในหน้า repo ใหม่:

1. กด `uploading an existing file`
2. ลากไฟล์ทั้งหมดจากโฟลเดอร์นี้เข้าไป:

```text
C:\Users\USER\Documents\Codex\2026-04-30\new-chat
```

ไฟล์ที่ต้องมีอย่างน้อย:

```text
index.html
styles.css
app.js
config.js
manifest.webmanifest
.nojekyll
```

ไฟล์อื่นจะอัปโหลดไปด้วยก็ได้ เช่น `README.md`, `SETUP_ONLINE_TH.md`

3. เลื่อนลงล่าง
4. กด `Commit changes`

### 3. เปิด GitHub Pages

1. ใน repo กด `Settings`
2. เมนูซ้ายกด `Pages`
3. ตรง `Build and deployment`
4. Source เลือก `Deploy from a branch`
5. Branch เลือก:

```text
main
```

6. Folder เลือก:

```text
/ (root)
```

7. กด `Save`

รอสัก 1-3 นาที GitHub จะให้ URL ประมาณ:

```text
https://YOUR_USERNAME.github.io/lung-nangwang-wallet/
```

เปิด URL นี้ได้จากมือถือทุกเครื่อง

## วิธีแก้เว็บจากที่ไหนก็ได้

1. เข้า GitHub repo
2. คลิกไฟล์ที่อยากแก้ เช่น `index.html`
3. กดไอคอนดินสอ
4. แก้ข้อความหรือโค้ด
5. กด `Commit changes`
6. รอ 1-3 นาที
7. Refresh หน้าเว็บ GitHub Pages

## ถ้าแก้ชื่อคนจ่าย

แก้ไฟล์ `config.js`

```js
people: {
  me: "ลุง",
  partner: "นั๊งวัง",
},
```

แล้วกด `Commit changes`

## ถ้าแก้หน้าตา

แก้ไฟล์:

```text
styles.css
```

## ถ้าแก้ระบบคำนวณหรือฟีเจอร์

แก้ไฟล์:

```text
app.js
```

## ข้อดีของวิธีนี้

- ไม่ต้อง deploy จาก PowerShell
- ไม่ต้องติดตั้ง Firebase CLI ที่บ้าน
- ใช้มือถือหรือคอมเครื่องไหนก็แก้ไฟล์ได้
- ข้อมูลยัง sync ผ่าน Firebase เหมือนเดิม

## หมายเหตุ

URL เดิมของ Firebase Hosting:

```text
https://payment-nw.web.app
```

จะไม่อัปเดตตาม GitHub Pages อัตโนมัติ ถ้าต้องการใช้ URL เดิมและยังแก้จาก GitHub ได้ ต้องตั้ง Firebase Hosting GitHub Action เพิ่มอีกขั้น
