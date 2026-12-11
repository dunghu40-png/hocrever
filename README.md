# RE Master Academy — Học Đầy Đủ Reverse Engineering (Web · x86-64 · Ghidra · Malware · CTF)

Nền tảng tự học tương tác 100% tĩnh (**chạy trực tiếp trên GitHub Pages** hoặc mở offline bằng trình duyệt, không cần server backend, không cần đăng nhập, tự lưu tiến độ trên trình duyệt).

## Giáo trình Toàn diện: 4 Chương — 18 Bài học — 18 Phòng Lab — 90 Câu Trắc nghiệm

### Chương 1: Nhập môn Cốt lõi — Nhị phân, Giao thức, Bộ nhớ & Lab An toàn
1. **Bài 1:** Tư duy Dịch ngược (Static vs Dynamic), Hệ Hex, Endianness & Phép toán Bit (`XOR`, `ROL32`, `>>>`).
2. **Bài 2:** Giải phẫu Giao thức Mạng: HTTP/2, WebSocket & Protobuf nhị phân (`Varint`, `Tag-WireType`).
3. **Bài 3:** Kiến trúc Bộ nhớ (Stack vs Heap), Con trỏ, Struct Offset & Chuỗi ASCII / Windows UTF-16LE.
4. **Bài 4:** Thiết lập Phòng Lab Máy ảo Cô lập (VM Sandbox, FakeNet-NG) & Quy trình Triage Mẫu.

### Chương 2: Dịch ngược Web Hiện đại — JS, DevTools, Babel AST, JSVM & WebAssembly
5. **Bài 5:** Chrome DevTools Chuyên sâu, Webpack Bundle, Logpoint né bẫy Timing & Runtime Hooking.
6. **Bài 6:** Giải phẫu 4 Kỹ thuật Làm rối mã JS (String Array Rotation, `!![]`/`![]`, Opaque Predicates, Control-Flow Flattening).
7. **Bài 7:** Cây cú pháp AST & Viết Công cụ Giải rối Tự động với Babel (`@babel/parser`, `@babel/traverse`, `@babel/generator`).
8. **Bài 8:** Kiến trúc Máy ảo JavaScript (JSVM) & Xây dựng Disassembler / VM Tracer.
9. **Bài 9:** Dịch ngược WebAssembly (`.wasm`, `.wat`, Linear Memory, `wasm2wat` / `wasm2c`).

### Chương 3: Dịch ngược Phần mềm Native — Assembly x86-64, File PE, Ghidra/IDA & Frida
10. **Bài 10:** Nhập môn Assembly x86-64 (`RAX..RIP`, cờ `ZF`, `MOV` vs `LEA`, `CMP/TEST`, `JE/JNE`, `CALL/RET`).
11. **Bài 11:** Stack Frame & Quy ước Gọi hàm (Windows x64 `RCX, RDX, R8, R9` + Shadow Space vs Linux System V `RDI, RSI...`).
12. **Bài 12:** Giải phẫu File Thực thi Windows PE (`.exe` / `.dll` — Sections & Đoán hành vi qua bảng Import `IAT`).
13. **Bài 13:** Làm chủ Ghidra & IDA (Strings, Cross-References `Xrefs`, Đồ thị `CFG` & Điêu khắc mã giả Decompiler C).
14. **Bài 14:** Phân tích Động Phần mềm & Mobile App với x64dbg (`0xCC` vs Hardware Breakpoint) và Frida (`Interceptor.attach`).

### Chương 4: Mật mã, Packer/OEP, Phân tích Mã độc & Thực chiến CTF
15. **Bài 15:** Nhận diện Mật mã học Ứng dụng qua Magic Constants (MD5, SHA-256, AES, ChaCha20, RC4, XXTEA, CRC32, Custom Base64).
16. **Bài 16:** Packer, Crypter, Đo Shannon Entropy & Kỹ thuật Tìm Original Entry Point (`OEP`).
17. **Bài 17:** Quy trình Phân tích Mã độc Thực tế: Trích xuất Tĩnh Cấu hình C2/IOC & Viết Luật Săn tìm YARA.
18. **Bài 18:** Đấu trường Thực chiến Reverse Engineering: 3 Thử thách Mini-CTF (Web AST + JSVM + x86-64 Crackme).

---

## Hướng dẫn Đưa lên GitHub Pages (1 phút)

1. Tạo một Repository mới ở chế độ **Public** trên GitHub (ví dụ `re-master-academy`).
2. Chọn **uploading an existing file** (hoặc **Add file → Upload files**), kéo toàn bộ các file và thư mục bên trong `js_reverse_academy` (`index.html`, `favicon.svg`, `.nojekyll`, `README.md`, thư mục `css`, thư mục `js`) thả vào → bấm **Commit changes**.
3. Vào **Settings → Pages**:
   - **Source:** chọn `Deploy from a branch`
   - **Branch:** chọn `main` và `/ (root)` → bấm **Save**.
4. Chờ ~30–60 giây và truy cập: `https://<ten-github>.github.io/<ten-repo>/`
