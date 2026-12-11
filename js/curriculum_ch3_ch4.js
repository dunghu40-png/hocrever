/* CHƯƠNG 3 (Bài 10-14) & CHƯƠNG 4 (Bài 15-18) — Tổng 9 bài học, 45 câu trắc nghiệm */
window.CURRICULUM_PART_2 = [
  /* ===================== CHƯƠNG 3 ===================== */
  {
    id: 10,
    chapterId: 3,
    level: "Trung cấp (Nền tảng Phần mềm)",
    duration: "22 phút",
    title: "Nhập môn Assembly x86-64 cho Người Dịch Ngược",
    summary:
      "Bạn không cần viết cả phần mềm bằng Assembly — để dịch ngược file `.exe`/`.dll`, bạn chỉ cần nắm chắc các thanh ghi 64-bit, thanh ghi cờ `ZF` và khoảng 15 lệnh xuất hiện tới 95% thời gian!",
    labType: "x64_cpu_sim",
    labTitle: "Lab 10: Trình mô phỏng CPU x86-64 (Chạy từng lệnh Assembly)",
    labDesc:
      "Bấm `Step RIP` để thực thi từng dòng Assembly x86-64 (`MOV`, `LEA`, `XOR`, `CMP`, `JNE`, `ADD`), theo dõi trực tiếp thanh ghi `RAX`, `RCX`, `RDX`, `RIP` và cờ `ZF` đổi trạng thái.",
    theoryHtml: `
      <h3>1. Bản đồ Thanh ghi x86-64 quan trọng nhất</h3>
      <p>CPU x86-64 có 16 thanh ghi đa dụng rộng 64-bit (8 byte). Mỗi thanh ghi có thể được truy cập một phần nhỏ hơn (32-bit, 16-bit, 8-bit):</p>
      <table class="data-table">
        <thead>
          <tr><th>64-bit (8B)</th><th>32-bit (4B)</th><th>8-bit thấp (1B)</th><th>Công dụng đặc trưng khi đọc Disassembly</th></tr>
        </thead>
        <tbody>
          <tr><td><code>RAX</code></td><td><code>EAX</code></td><td><code>AL</code></td><td>Chứa <strong>giá trị trả về</strong> của mọi hàm (Return Value).</td></tr>
          <tr><td><code>RCX, RDX, R8, R9</code></td><td><code>ECX, EDX, R8D, R9D</code></td><td><code>CL, DL...</code></td><td>4 tham số đầu tiên truyền vào hàm trên <strong>Windows x64</strong>.</td></tr>
          <tr><td><code>RSP</code></td><td><code>ESP</code></td><td><code>SPL</code></td><td><strong>Stack Pointer:</strong> Luôn trỏ vào đỉnh hiện tại của ngăn xếp.</td></tr>
          <tr><td><code>RBP</code></td><td><code>EBP</code></td><td><code>BPL</code></td><td><strong>Base Pointer:</strong> Mốc khung ngăn xếp để truy cập biến cục bộ.</td></tr>
          <tr><td><code>RIP</code></td><td><code>EIP</code></td><td>—</td><td><strong>Instruction Pointer:</strong> Địa chỉ lệnh mã máy chuẩn bị chạy.</td></tr>
        </tbody>
      </table>
      <div class="callout callout-tip">
        <strong>Quy tắc thú vị của x86-64:</strong> Khi ghi vào thanh ghi con 32-bit (ví dụ <code>mov eax, 5</code>), CPU tự động <strong>xóa sạch 32 bit cao của <code>RAX</code> về 0</strong>! Và câu lệnh <code>xor eax, eax</code> là cách ngắn nhất (chỉ tốn 2 byte mã máy <code>31 C0</code>) để đặt <code>RAX = 0</code>.
      </div>

      <h3>2. Phân biệt <code>MOV</code> và <code>LEA</code> (Cái bẫy số 1 của người mới!)</h3>
      <div class="code-wrap">
        <div class="code-bar"><span>x86-64 Intel Syntax — MOV vs LEA</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>mov rax, [rbx + 8]     ; ĐỌC BỘ NHỚ: Tới địa chỉ (rbx + 8) trong RAM, lấy 8 byte dữ liệu nạp vào rax
lea rax, [rbx + rcx*4] ; KHÔNG ĐỌC RAM! (Load Effective Address): Chỉ tính biểu thức toán học
                       ; rax = rbx + rcx * 4. Trình biên dịch C/C++ cực thích dùng LEA để nhân/cộng nhanh!</code></pre>
      </div>

      <h3>3. Cặp bài trùng So sánh &amp; Nhảy có điều kiện (<code>CMP</code> / <code>TEST</code> + <code>JE</code> / <code>JNE</code>)</h3>
      <ul>
        <li><code>cmp rax, 0x1337</code>: Thực hiện phép trừ nháp <code>rax - 0x1337</code> (không sửa <code>rax</code>), nếu hai bên bằng nhau thì bật cờ <strong>Zero Flag (<code>ZF = 1</code>)</strong>.</li>
        <li><code>test eax, eax</code>: Thực hiện phép AND nháp <code>eax &amp; eax</code>. Nếu <code>eax == 0</code> thì bật <code>ZF = 1</code> (dùng để kiểm tra con trỏ <code>NULL</code> hoặc hàm trả về <code>false</code>).</li>
        <li><code>je / jz label</code>: Nhảy tới <code>label</code> nếu bằng nhau / bằng 0 (<code>ZF == 1</code>). Ngược lại <code>jne / jnz</code> nhảy khi khác nhau (<code>ZF == 0</code>).</li>
      </ul>
    `,
    quiz: [
      {
        q: "Trong Assembly x86-64 (cú pháp Intel), lệnh `xor eax, eax` xuất hiện dày đặc trước lệnh `ret` dùng để làm gì?",
        options: [
          "Đảo ngược các bit của `eax`",
          "Đặt toàn bộ thanh ghi `RAX = 0` (tương đương `return 0;` hoặc `return false;` trong C/C++) với kích thước mã máy ngắn và nhanh nhất",
          "Gây lỗi chia cho 0",
          "Đọc dữ liệu từ địa chỉ bộ nhớ `0x00000000`"
        ],
        answer: 1,
        explanation: "Một số bất kỳ XOR với chính nó luôn bằng `0`, và thao tác trên thanh ghi 32-bit `eax` tự động zero-extend xóa luôn 32 bit cao của `rax`, nên `xor eax, eax` đặt trọn vẹn `rax = 0` chỉ với 2 byte opcode."
      },
      {
        q: "Giả sử `rbx = 10` và `rcx = 3`. Sau khi CPU chạy lệnh `lea rax, [rbx + rcx*4 + 2]`, giá trị trong thanh ghi `rax` là bao nhiêu?",
        options: [
          "Giá trị 8 byte nằm trong RAM tại địa chỉ `24`",
          "Số nguyên `24` (`10 + 3*4 + 2`), hoàn toàn không có bất kỳ thao tác đọc bộ nhớ RAM nào diễn ra",
          "`15`",
          "Báo lỗi Access Violation vì địa chỉ `24` không hợp lệ"
        ],
        answer: 1,
        explanation: "`LEA` (Load Effective Address) chỉ mượn bộ tính địa chỉ của CPU để tính nhanh phép nhân + cộng `10 + 12 + 2 = 24` rồi ghi thẳng con số `24` vào `rax`, không hề chạm vào RAM!"
      },
      {
        q: "Thanh ghi nào chuẩn mực chứa **giá trị trả về** (kiểu số nguyên hoặc con trỏ) ngay sau khi một lệnh `call check_license` vừa chạy xong trên x86-64?",
        options: ["`RSP`", "`RAX` (hoặc `EAX` / `AL` tùy độ rộng kiểu trả về)", "`RIP`", "`RBP`"],
        answer: 1,
        explanation: "Trên cả Windows x64 lẫn Linux x64, giá trị trả về kiểu số nguyên/boolean/pointer luôn nằm trong `RAX` (`AL` cho `bool`/`char`, `EAX` cho `int32`, `RAX` cho `int64`/con trỏ)."
      },
      {
        q: "Bạn thấy cụm 3 lệnh sau khi gọi hàm: `call verify_key` → `test eax, eax` → `jz loc_fail`. Nhánh `loc_fail` sẽ được nhảy tới khi nào?",
        options: [
          "Khi `verify_key` trả về giá trị khác 0 (`true`)",
          "Khi `verify_key` trả về `0` (`false` — làm phép `test eax, eax` bật cờ `ZF = 1`, kích hoạt lệnh `jz`)",
          "Luôn luôn nhảy bất kể kết quả",
          "Không bao giờ nhảy"
        ],
        answer: 1,
        explanation: "`test eax, eax` bật cờ `ZF = 1` khi và chỉ khi `eax == 0`. Lệnh `jz` (Jump if Zero) nhảy tới nhãn báo lỗi khi hàm kiểm tra trả về `0` (`false`)."
      },
      {
        q: "Cặp lệnh `call sub_140001000` và `ret` tác động lên ngăn xếp (`RSP`) và con trỏ lệnh (`RIP`) như thế nào?",
        options: [
          "`call` đẩy địa chỉ lệnh kế tiếp (Return Address) lên Stack rồi nhảy `RIP` vào hàm; `ret` lấy địa chỉ đó từ đỉnh Stack nạp ngược lại vào `RIP` để quay về nơi đã gọi",
          "`call` xóa toàn bộ Stack về 0",
          "`ret` tắt tiến trình ngay lập tức ở mọi hàm con",
          "`call` và `ret` không liên quan tới thanh ghi `RSP`"
        ],
        answer: 0,
        explanation: "Đó là cơ chế nền tảng giúp các hàm lồng nhau biết đường quay trở về đúng dòng lệnh ngay sau lệnh `call`."
      }
    ]
  },

  {
    id: 11,
    chapterId: 3,
    level: "Trung cấp",
    duration: "18 phút",
    title: "Stack Frame & Quy ước Gọi hàm (Windows x64 vs Linux System V)",
    summary:
      "Làm sao nhìn vài dòng đầu trước lệnh `CALL` là biết hàm đó nhận mấy tham số, tham số nào là chuỗi, tham số nào là độ dài? Tất cả nằm ở Quy ước Gọi hàm (Calling Convention / ABI)!",
    labType: "stack_frame_sim",
    labTitle: "Lab 11: Mô phỏng Truyền Tham số & Khung Ngăn xếp (Windows x64 vs Linux x64)",
    labDesc:
      "Chuyển đổi trực tiếp một lời gọi hàm C `decryptBuffer(bufPtr, len, xorKey, flags, outPtr)` sang mã Assembly chuẩn trên cả Windows x64 lẫn Linux x64 và quan sát bố cục Stack Frame.",
    theoryHtml: `
      <h3>1. Quy ước Truyền Tham số: Windows x64 vs Linux/macOS x64</h3>
      <p>Trên kiến trúc 64-bit, trình biên dịch truyền các tham số đầu tiên qua <strong>thanh ghi</strong> (nhanh hơn nhiều so với đẩy hết lên Stack như x86 32-bit cũ), nhưng Windows và Linux dùng thứ tự thanh ghi khác nhau:</p>
      <table class="data-table">
        <thead>
          <tr><th>Hệ điều hành / ABI</th><th>Tham số 1</th><th>Tham số 2</th><th>Tham số 3</th><th>Tham số 4</th><th>Tham số 5, 6...</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Windows x64 (MSVC / MinGW)</strong></td>
            <td><code>RCX</code></td>
            <td><code>RDX</code></td>
            <td><code>R8</code></td>
            <td><code>R9</code></td>
            <td>Đẩy lên <strong>Stack</strong> (phía trên 32 byte <em>Shadow Space</em>)</td>
          </tr>
          <tr>
            <td><strong>Linux / macOS / Android x64 (System V)</strong></td>
            <td><code>RDI</code></td>
            <td><code>RSI</code></td>
            <td><code>RDX</code></td>
            <td><code>RCX</code></td>
            <td><code>R8</code> (thứ 5), <code>R9</code> (thứ 6), từ thứ 7 mới lên Stack</td>
          </tr>
        </tbody>
      </table>

      <h3>2. Đọc một lời gọi hàm Windows x64 bằng mắt thường</h3>
      <div class="code-wrap">
        <div class="code-bar"><span>x86-64 Windows — Nhận diện 4 tham số trước lệnh CALL</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>; Giả sử trong file .exe trên Windows ta thấy:
lea  rcx, [rbp - 0x40]       ; Arg 1 (rcx): địa chỉ buffer cục bộ trên Stack
mov  edx, 0x20               ; Arg 2 (rdx): độ dài = 32 byte
lea  r8,  [rip + 0x2f10]     ; Arg 3 (r8) : con trỏ tới chuỗi khóa tĩnh trong .rdata
mov  r9d, 1                  ; Arg 4 (r9) : mode = 1
call sub_140002480           ; ===> Tương đương C: sub_140002480(&localBuf, 32, "key...", 1);</code></pre>
      </div>

      <h3>3. Cấu trúc Mở đầu (Prologue) và Kết thúc (Epilogue) của một Hàm</h3>
      <ul>
        <li><strong>Function Prologue (Đầu hàm):</strong> Thường lưu các thanh ghi không bay hơi (<code>push rbp; push rbx; push rsi; push rdi</code>) và trừ <code>sub rsp, 0x58</code> để cấp chỗ cho biến cục bộ + <strong>32 byte Shadow Space (<code>0x20</code>)</strong> bắt buộc của chuẩn Windows x64.</li>
        <li><strong>Biến cục bộ vs Tham số trên Stack:</strong> Các ô nhớ dạng <code>[rbp - 0x10]</code> (hoặc offset nhỏ từ <code>[rsp + 0x20]</code>) là <strong>biến cục bộ</strong> của hàm hiện tại.</li>
        <li><strong>Function Epilogue (Cuối hàm):</strong> Khôi phục <code>add rsp, 0x58</code>, <code>pop</code> trả lại các thanh ghi đã mượn theo đúng thứ tự ngược lại, rồi <code>ret</code>.</li>
      </ul>
    `,
    quiz: [
      {
        q: "Khi dịch ngược một file `.exe` 64-bit trên **Windows**, ngay trước lệnh `call sub_140001500` bạn thấy 3 lệnh gán vào `rcx`, `rdx`, `r8`. Thứ tự 3 tham số của hàm C tương ứng là gì?",
        options: [
          "`sub_140001500(r8, rdx, rcx)`",
          "`sub_140001500(rcx, rdx, r8)`",
          "`sub_140001500(rdi, rsi, rdx)`",
          "Hàm không có tham số nào"
        ],
        answer: 1,
        explanation: "Chuẩn Microsoft x64 Calling Convention cố định 4 tham số số nguyên/con trỏ đầu tiên lần lượt nằm ở: Arg1 = `RCX`, Arg2 = `RDX`, Arg3 = `R8`, Arg4 = `R9`."
      },
      {
        q: "Ngược lại, khi dịch ngược một file thực thi ELF 64-bit trên **Linux** (chuẩn System V AMD64 ABI), hai tham số đầu tiên của hàm được truyền qua cặp thanh ghi nào?",
        options: ["`RCX` và `RDX`", "`RDI` và `RSI`", "`RAX` và `RBX`", "`RSP` và `RBP`"],
        answer: 1,
        explanation: "Trên Linux/macOS x86-64 (System V ABI), thứ tự 6 tham số đầu là: `RDI`, `RSI`, `RDX`, `RCX`, `R8`, `R9`."
      },
      {
        q: "Khái niệm **Shadow Space** (hay Home Space — 32 byte = `0x20` byte trống mà hàm gọi phải chừa sẵn trên Stack trước lệnh `call`) là đặc trưng của chuẩn nào?",
        options: [
          "Windows x64 ABI (cho phép hàm được gọi cất tạm 4 thanh ghi tham số `RCX, RDX, R8, R9` xuống Stack khi cần)",
          "JavaScript ES6",
          "HTML5 Canvas",
          "Protobuf Varint"
        ],
        answer: 0,
        explanation: "Vì thế trong hầu hết các hàm trên Windows x64, ngay cả hàm không có biến cục bộ nào bạn vẫn thấy đầu hàm có `sub rsp, 0x28` (`0x20` byte Shadow Space + `0x08` byte căn chỉnh 16-byte alignment)!"
      },
      {
        q: "Tại sao các thanh ghi được chia làm 2 nhóm: **Volatile** (dễ bay hơi: `RAX, RCX, RDX, R8..R11`) và **Non-volatile / Callee-saved** (`RBX, RBP, RDI, RSI, R12..R15` trên Windows)?",
        options: [
          "Vì thanh ghi Non-volatile được làm bằng vàng trên chip CPU",
          "Theo quy ước ABI, nếu một hàm con muốn dùng thanh ghi Non-volatile thì nó BẮT BUỘC phải `push` lưu giá trị cũ ở đầu hàm và `pop` trả lại ở cuối hàm để không làm hỏng biến của hàm cha",
          "Thanh ghi Volatile không lưu được số âm",
          "Thanh ghi Non-volatile chỉ dùng cho card âm thanh"
        ],
        answer: 1,
        explanation: "Nhờ quy ước này, khi thấy hàm cha cất một con trỏ quan trọng vào `RBX` hay `RSI` trước hàng loạt lệnh `call`, bạn biết chắc giá trị trong `RBX`/`RSI` vẫn được giữ nguyên xuyên suốt các lệnh `call` đó!"
      },
      {
        q: "Trên Windows x64, nếu một hàm C có **5 tham số** `fn(a, b, c, d, e)`, tham số thứ 5 (`e`) được truyền ở đâu?",
        options: [
          "Trong thanh ghi `R10`",
          "Trên Stack tại vị trí `[rsp + 0x20]` (ngay phía trên 32 byte Shadow Space trước lệnh `call`)",
          "Trong thanh ghi `RAX`",
          "Không thể truyền quá 4 tham số trên Windows"
        ],
        answer: 1,
        explanation: "4 tham số đầu đi vào `RCX, RDX, R8, R9`; từ tham số thứ 5 trở đi được ghi lên Stack ngay phía trên vùng 32 byte (`0x20`) Shadow Space."
      }
    ]
  },

  {
    id: 12,
    chapterId: 3,
    level: "Trung cấp → Nâng cao",
    duration: "20 phút",
    title: "Giải phẫu File Thực thi Windows PE (`.exe` / `.dll`)",
    summary:
      "Chưa cần đọc một dòng Assembly nào, chỉ nhìn vào cấu trúc PE Header, tên các Sections và bảng hàm nhập khẩu (IAT — Import Address Table) là bạn đã đoán trúng 80% khả năng của một file `.exe`!",
    labType: "pe_iat_inspector",
    labTitle: "Lab 12: Máy soi Cấu trúc PE Header & Bảng Import API (IAT Inspector)",
    labDesc:
      "Chọn 3 mẫu file PE (`.exe` tiện ích sạch, `.dll` điều khiển mạng, và mẫu nghi ngờ Keylogger/Injector) để mổ xẻ các Sections cùng nhóm hàm Windows API tố cáo hành vi của chúng.",
    theoryHtml: `
      <h3>1. Sơ đồ Khung xương của một File PE (Portable Executable)</h3>
      <p>Mọi file <code>.exe</code>, <code>.dll</code>, <code>.sys</code>, <code>.scr</code> trên Windows đều tuân theo định dạng <strong>PE</strong>:</p>
      <div class="flow-diagram">
        <span class="flow-step">DOS Header ("MZ")</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">NT Headers ("PE\0\0" + EntryPoint)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">Section Headers</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">.text / .rdata / .data / .rsrc</span>
      </div>
      <ul>
        <li><strong><code>AddressOfEntryPoint</code> (RVA):</strong> Offset trỏ tới lệnh mã máy đầu tiên sẽ chạy khi nạp file (thường dẫn vào CRT startup trước khi gọi tới hàm <code>main</code> / <code>WinMain</code> / <code>DllMain</code> thật của lập trình viên).</li>
        <li><strong><code>ImageBase</code>:</strong> Địa chỉ nạp mặc định trong RAM (thường là <code>0x140000000</code> với file <code>.exe</code> 64-bit; khi bật ASLR hệ điều hành sẽ dịch ngẫu nhiên địa chỉ này).</li>
        <li><strong>Các Section tiêu chuẩn:</strong>
          <ul>
            <li><code>.text</code>: Chứa mã máy thực thi.</li>
            <li><code>.rdata</code>: Dữ liệu chỉ đọc — chứa các chuỗi hằng số và bảng nhập hàm <strong>IAT</strong>.</li>
            <li><code>.data</code>: Biến toàn cục có thể đọc/ghi.</li>
            <li><code>.rsrc</code>: Tài nguyên nhúng (Icon, hộp thoại UI, Version info — hoặc đôi khi kẻ tấn công giấu cả một file <code>.exe</code> thứ 2 bị mã hóa trong <code>.rsrc</code>!).</li>
          </ul>
        </li>
      </ul>

      <h3>2. Đoán Hành vi Phần mềm trong 30 giây qua Bảng Import (IAT)</h3>
      <p>Một chương trình Windows muốn chạm vào file, mạng, Registry hay tiến trình khác đều phải gọi hàm hệ thống từ các DLL của Windows (như <code>kernel32.dll</code>, <code>advapi32.dll</code>, <code>winhttp.dll</code>, <code>crypt32.dll</code>). Nhìn bảng <strong>Import Address Table (IAT)</strong> giống như đọc "danh sách đồ nghề" trong ba-lô của chương trình:</p>
      <table class="data-table">
        <thead>
          <tr><th>Nhóm Windows API trong IAT</th><th>Hành vi tương ứng cần chú ý</th></tr>
        </thead>
        <tbody>
          <tr><td><code>WinHttpOpen</code>, <code>InternetOpenUrlW</code>, <code>WSAStartup</code></td><td>Giao tiếp mạng (tải payload hoặc gửi dữ liệu ra máy chủ ngoài).</td></tr>
          <tr><td><code>CryptUnprotectData</code> (<code>crypt32.dll</code>)</td><td>Giải mã dữ liệu khóa theo DPAPI của user (rất hay bị Infostealer lạm dụng để giải mã dữ liệu lưu cục bộ).</td></tr>
          <tr><td><code>OpenProcess</code>, <code>VirtualAllocEx</code>, <code>WriteProcessMemory</code>, <code>CreateRemoteThread</code></td><td>Tổ hợp 4 hàm kinh điển của kỹ thuật <strong>Process Injection</strong> (bơm mã vào tiến trình khác)!</td></tr>
          <tr><td><code>SetWindowsHookExW</code>, <code>GetAsyncKeyState</code></td><td>Theo dõi bàn phím / chuột (thường thấy ở phần mềm phím tắt hoặc Keylogger).</td></tr>
          <tr><td><strong>IAT gần như trống trơn</strong> (chỉ có mỗi <code>LoadLibraryA</code> + <code>GetProcAddress</code>)</td><td>99% file đã bị <strong>Pack / Mã hóa</strong> hoặc tự nạp API động để giấu hành vi tĩnh!</td></tr>
        </tbody>
      </table>
    `,
    quiz: [
      {
        q: "Trong một file Windows PE (`.exe` / `.dll`), bảng **IAT (Import Address Table)** cung cấp thông tin quan trọng gì cho người dịch ngược?",
        options: [
          "Danh sách các hàm mà file này cung cấp cho phần mềm khác gọi",
          "Danh sách các DLL bên ngoài và các hàm Windows API mà chương trình này sử dụng (giúp suy đoán nhanh khả năng thao tác file, mạng, mật mã, tiến trình...)",
          "Danh sách tên người dùng đã tải file",
          "Mã nguồn C++ chưa biên dịch"
        ],
        answer: 1,
        explanation: "IAT liệt kê các hàm nhập từ DLL ngoài, còn EAT (Export Address Table — thường có ở file `.dll`) mới liệt kê các hàm xuất ra cho bên ngoài gọi."
      },
      {
        q: "Bạn mở một file `.exe` nặng 2 MB trong công cụ PE Viewer nhưng thấy bảng Import chỉ vẻn vẹn 2 hàm duy nhất là `LoadLibraryA` và `GetProcAddress`, đồng thời tên các Section là `.upx0` và `.upx1`. Điều này có nghĩa là gì?",
        options: [
          "Chương trình không làm bất cứ việc gì",
          "File thực thi đã bị nén/đóng gói bởi Packer (cụ thể là UPX); mã thật và bảng IAT thật chỉ được bung ra trong RAM lúc chạy và tự nạp API động qua `LoadLibraryA` + `GetProcAddress`",
          "File bị lỗi ổ cứng làm mất bảng Import",
          "Đây là một file văn bản thuần túy"
        ],
        answer: 1,
        explanation: "Chỉ cần cặp bài trùng `LoadLibraryA` (nạp DLL bất kỳ theo tên chuỗi) và `GetProcAddress` (lấy địa chỉ hàm bất kỳ trong DLL đó), stub giải nén của Packer có thể tự khôi phục toàn bộ bảng IAT thật trong RAM."
      },
      {
        q: "Khái niệm **RVA (Relative Virtual Address)** trong PE Header được tính chuyển sang địa chỉ ảo thật trong RAM (**VA — Virtual Address**) theo công thức nào?",
        options: [
          "`VA = ImageBase + RVA`",
          "`VA = RVA - ImageBase`",
          "`VA = RVA * 8`",
          "`VA = 0`"
        ],
        answer: 0,
        explanation: "RVA là độ lệch tính từ đầu vùng nạp của module trong bộ nhớ. Ví dụ `ImageBase = 0x140000000` và `AddressOfEntryPoint (RVA) = 0x1280` thì lệnh đầu tiên nằm ở địa chỉ ảo `0x140001280`."
      },
      {
        q: "Sự xuất hiện đồng thời của bộ tứ API `OpenProcess` → `VirtualAllocEx` → `WriteProcessMemory` → `CreateRemoteThread` trong bảng Import của một file lạ không rõ nguồn gốc là chỉ dấu kinh điển của kỹ thuật nào?",
        options: [
          "Vẽ giao diện cửa sổ DirectX",
          "Process Injection (cấp phát vùng nhớ trong một tiến trình khác, ghi mã máy vào đó và tạo luồng thực thi từ xa)",
          "Đọc file cấu hình `.ini`",
          "Phát nhạc định dạng WAV"
        ],
        answer: 1,
        explanation: "Đây là chuỗi API kinh điển dùng để tiêm mã vào không gian bộ nhớ của tiến trình khác trên Windows."
      },
      {
        q: "Sự khác nhau cơ bản về điểm khởi chạy giữa file `.exe` và file `.dll` trên Windows là gì?",
        options: [
          "File `.dll` không chứa mã máy x86-64",
          "File `.exe` tự chạy độc lập bắt đầu từ `EntryPoint` (`main`/`WinMain`), còn `.dll` là thư viện được nạp vào tiến trình khác, chạy hàm khởi tạo `DllMain` và cung cấp các hàm trong bảng **Export (EAT)**",
          "File `.dll` không có chữ ký `MZ` ở đầu",
          "File `.exe` không có bảng IAT"
        ],
        answer: 1,
        explanation: "Khi phân tích một file `.dll` trong Ghidra/IDA, ngoài việc kiểm tra `DllMain`, bạn luôn phải mở bảng **Exports** để xem nó phơi bày những hàm nào ra bên ngoài!"
      }
    ]
  },

  {
    id: 13,
    chapterId: 3,
    level: "Nâng cao",
    duration: "24 phút",
    title: "Làm chủ Ghidra & IDA: Từ Xrefs, CFG đến Decompiler C",
    summary:
      "Quy trình chuẩn của chuyên gia khi mở một file nhị phân không có ký hiệu debug (stripped binary) trong Ghidra hoặc IDA: dùng Strings + Xrefs tìm đúng hàm cốt lõi trong 2 phút và gọt giũa mã giả C!",
    labType: "ghidra_decompiler_sim",
    labTitle: "Lab 13: Phòng thực hành Làm sạch Mã giả Ghidra Decompiler",
    labDesc:
      "Trải nghiệm thao tác thật trên Ghidra/IDA: lần từ chuỗi `'Access Granted!'` qua `Xref`, rồi đổi tên (`Rename`) các biến vô danh `param_1`, `local_18`, `FUN_140001080` để làm lộ diện thuật toán kiểm tra khóa!",
    theoryHtml: `
      <h3>1. Tuyệt đối đừng đọc từ <code>EntryPoint</code> khi tìm tính năng cụ thể!</h3>
      <p>Một file <code>.exe</code> viết bằng C++ tĩnh có thể chứa 5.000 hàm (95% là hàm thư viện chuẩn C++ STL, cấp phát bộ nhớ, giao diện...). Chuyên gia dùng <strong>3 mỏ neo định vị (Anchors)</strong> để nhảy thẳng vào đúng hàm nghiệp vụ:</p>
      <div class="flow-diagram">
        <span class="flow-step">Mỏ neo 1: Defined Strings</span>
        <span class="flow-arrow">/</span>
        <span class="flow-step">Mỏ neo 2: Imports (IAT API)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">Xem Cross-References (Xrefs)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">Mở Decompiler (F5)</span>
      </div>
      <ul>
        <li><strong>Cross-References (Xrefs — phím <code>X</code> trong IDA, <code>Ctrl+Shift+F</code> trong Ghidra):</strong> Là tính năng quý giá số 1! Thấy chuỗi thông báo <code>"Invalid license key"</code> hoặc hàm API <code>WinHttpSendRequest</code> → bấm xem <strong>Xrefs</strong> sẽ liệt kê chính xác mọi hàm nào trong chương trình đang tham chiếu tới chuỗi/API đó!</li>
      </ul>

      <h3>2. Nghệ thuật "Điêu khắc" Mã giả trên Decompiler</h3>
      <p>Khi file <code>.exe</code> đã bị xóa thông tin Debug (Stripped PDB), bộ Decompiler của Ghidra/IDA vẫn tái tạo lại được cấu trúc vòng lặp <code>while/for</code> và câu lệnh <code>if/else</code> bằng ngôn ngữ C, nhưng đặt tên tự động kiểu <code>FUN_1400012a0(longlong param_1, int param_2)</code> và <code>uVar1</code>, <code>local_28</code>.</p>
      <p>Quy trình biến "đống bùi nhùi" đó thành code đọc như mã nguồn gốc:</p>
      <ol>
        <li><strong>Đổi tên từ trong ra ngoài (Phím <code>L</code> trong Ghidra / <code>N</code> trong IDA):</strong> Nhận ra hàm con nào chỉ tính độ dài chuỗi → đổi tên ngay <code>FUN_140001020</code> thành <code>my_strlen</code>. Mọi chỗ gọi nó trên toàn bộ dự án lập tức sáng tỏ!</li>
        <li><strong>Đặt lại kiểu dữ liệu đúng (Phím <code>Ctrl+L</code> trong Ghidra / <code>Y</code> trong IDA):</strong> Nếu Decompiler đoán nhầm <code>longlong param_1</code> làm xuất hiện đầy phép ép kiểu <code>*(char *)(param_1 + i)</code>, hãy sửa kiểu <code>param_1</code> thành <code>const char *serial</code> → toàn bộ biểu thức lập tức rút gọn đẹp mắt thành <code>serial[i]</code>!</li>
        <li><strong>Tạo Struct cho Object phức tạp:</strong> Khi thấy <code>*(int *)(ctx + 0x00)</code>, <code>*(char **)(ctx + 0x08)</code>, tạo một <code>struct SessionCtx</code> áp vào <code>ctx</code> sẽ biến chúng thành <code>ctx-&gt;status</code> và <code>ctx-&gt;token</code>.</li>
      </ol>
    `,
    quiz: [
      {
        q: "Tính năng **Cross-References (Xrefs)** trong Ghidra và IDA giải quyết câu hỏi nào?",
        options: [
          "Cho biết tốc độ xung nhịp của CPU",
          "Cho biết tất cả những vị trí (hàm/lệnh) nào đang gọi một hàm hoặc đang tham chiếu tới một chuỗi/biến toàn cục cụ thể",
          "Tự động tải mã nguồn gốc từ máy tính của tác giả",
          "Đổi màu nền cửa sổ Windows"
        ],
        answer: 1,
        explanation: "Xrefs nối kết dữ liệu tĩnh (như chuỗi thông báo lỗi, hằng số AES, hoặc hàm API trong IAT) trực tiếp tới đúng hàm mã máy đang sử dụng chúng."
      },
      {
        q: "Trong cửa sổ Decompiler của Ghidra, bạn thấy biểu thức khó đọc `*(byte *)(param_1 + lVar2) == 0x41` lặp trong vòng lặp. Nếu bạn bấm `Ctrl + L` đổi kiểu dữ liệu của `param_1` từ `longlong` sang `char *` (hoặc `uint8_t *`), mã giả sẽ tự động rút gọn thành gì?",
        options: [
          "`param_1[lVar2] == 'A'` (hoặc `0x41`) — sạch hết các phép ép kiểu con trỏ rườm rà!",
          "Biến mất hoàn toàn khỏi hàm",
          "Báo lỗi biên dịch",
          "Chuyển thành mã WebAssembly"
        ],
        answer: 0,
        explanation: "Gán đúng kiểu con trỏ/struct cho tham số là bí quyết vàng giúp bộ Decompiler tự động khôi phục cú pháp mảng `arr[i]` và truy cập trường `ptr->field` cực kỳ dễ đọc."
      },
      {
        q: "Chế độ hiển thị **CFG (Control Flow Graph)** trong IDA / Ghidra biểu diễn một hàm dưới dạng các hộp lệnh (Basic Blocks) nối với nhau bằng mũi tên. Trong quy ước màu phổ biến, 2 mũi tên màu **Xanh lá** và **Đỏ** đi ra từ cuối một khối kết thúc bằng lệnh `JZ / JE` có ý nghĩa gì?",
        options: [
          "Xanh lá là nhánh nhảy khi điều kiện ĐÚNG (Branch Taken), Đỏ là nhánh đi thẳng xuống khi điều kiện SAI (Fall-through)",
          "Xanh lá là hàm an toàn, Đỏ là hàm có virus",
          "Chỉ để trang trí ngẫu nhiên",
          "Xanh lá là code 64-bit, Đỏ là code 32-bit"
        ],
        answer: 0,
        explanation: "Nhìn đồ thị CFG giúp bạn nhận ra cấu trúc hàm chỉ trong 1 giây: nhánh rẽ đôi là `if/else`, mũi tên vòng ngược từ dưới đáy lên khối phía trên chính là vòng lặp `while/for`!"
      },
      {
        q: "Khi nào cửa sổ Decompiler C (`F5`) có thể hiển thị thiếu hoặc sai lệch so với cửa sổ Disassembly Assembly gốc?",
        options: [
          "Không bao giờ, Decompiler luôn đúng 100% tuyệt đối",
          "Khi chương trình dùng các thủ thuật làm rối mã máy (như nhảy vào giữa một lệnh, tự sửa Stack Pointer bất thường, hoặc lệnh SIMD/System đặc thù), nên khi thấy mã giả C vô lý ta luôn phải đối chiếu lại với mã Assembly gốc bên cạnh!",
          "Khi tên file có chữ viết hoa",
          "Khi mở file nhỏ hơn 1 MB"
        ],
        answer: 1,
        explanation: "Mã giả Decompiler chỉ là bản xấp xỉ nâng mức cao dựa trên các giả định chuẩn của trình biên dịch; Assembly Disassembly mới là sự thật tuyệt đối mà CPU thực thi."
      },
      {
        q: "Một file thực thi C++ có chứa sẵn file `.pdb` (Program Database) đi kèm hoặc chưa bị strip symbol giúp người dịch ngược lợi thế khổng lồ nào?",
        options: [
          "Giữ nguyên gần như toàn bộ tên hàm gốc, tên class, kiểu dữ liệu Struct của lập trình viên ngay khi nạp vào Ghidra/IDA",
          "Giúp file chạy không cần hệ điều hành",
          "Tự động dịch giao diện phần mềm sang tiếng Việt",
          "Tắt tường lửa máy tính"
        ],
        answer: 0,
        explanation: "Đó là lý do bước đầu tiên khi mở binary trong Ghidra/IDA luôn là kiểm tra xem tác giả có quên xóa Debug Symbols / DWARF / PDB path hay chuỗi RTTI (tên Class C++) không!"
      }
    ]
  },

  {
    id: 14,
    chapterId: 3,
    level: "Nâng cao",
    duration: "21 phút",
    title: "Phân tích Động Phần mềm & Mobile App với x64dbg và Frida",
    summary:
      "Kết hợp tĩnh và động: cơ chế hoạt động dưới tầng phần cứng của Software Breakpoint (`0xCC`) vs Hardware Breakpoint trong x64dbg, và cách viết script Frida `Interceptor.attach` để đọc tham số hàm thời gian thực.",
    labType: "frida_hook_sim",
    labTitle: "Lab 14: Phòng mô phỏng Frida Dynamic Instrumentation (`Interceptor.attach`)",
    labDesc:
      "Chọn hàm mục tiêu trong tiến trình đang chạy (`AES_Encrypt`, `VerifySignature`, `SendPacket`), kích hoạt Frida Hook `onEnter` / `onLeave` để bắt trọn bản rõ trong RAM trước khi nó bị mã hóa!",
    theoryHtml: `
      <h3>1. Bên dưới một Breakpoint trong x64dbg: Software vs Hardware</h3>
      <p>Hiểu cách Debugger dừng CPU giúp bạn hiểu vì sao một số phần mềm tự phát hiện đang bị đặt Breakpoint:</p>
      <table class="data-table">
        <thead>
          <tr><th>Loại Breakpoint</th><th>Cơ chế thật sự dưới tầng CPU / RAM</th><th>Khi nào nên dùng?</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Software Breakpoint (<code>F2</code> — <code>INT 3</code>)</strong></td>
            <td>Debugger tạm thời <strong>ghi đè 1 byte <code>0xCC</code></strong> lên byte đầu tiên của lệnh trong RAM! Khi CPU chạm phải <code>0xCC</code> thì dừng lại và Debugger trả byte gốc về.</td>
            <td>Dùng thoải mái với số lượng không giới hạn, nhưng nếu chương trình tự băm kiểm tra toàn vẹn vùng <code>.text</code> (CRC check) sẽ phát hiện có byte <code>0xCC</code> lạ!</td>
          </tr>
          <tr>
            <td><strong>Hardware Breakpoint (Thanh ghi <code>DR0..DR3</code>)</strong></td>
            <td>Ghi địa chỉ cần canh gác vào 4 thanh ghi debug của riêng phần cứng CPU (<code>DR0–DR3</code>), <strong>không sửa 1 byte nào trong RAM</strong>!</td>
            <td>Khi muốn bắt <em>"lệnh nào vừa đọc/ghi vào ô nhớ biến X này?"</em> (Watchpoint on Read/Write) hoặc khi vùng code có kiểm tra toàn vẹn CRC.</td>
          </tr>
        </tbody>
      </table>

      <h3>2. Frida — "Dao mổ Laser" cho Windows, Linux, Android &amp; iOS</h3>
      <p>Thay vì phải dừng cả phần mềm bằng Debugger, <strong>Frida</strong> bơm engine JavaScript (QuickJS/V8) thẳng vào tiến trình đang chạy, cho phép bạn viết vài dòng JS để gắn bẫy (Hook) vào bất kỳ hàm C/C++ hay Java/Kotlin/ObjC nào ở tốc độ thời gian thực:</p>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript — Mẫu Frida Script bắt dữ liệu trước và sau hàm Native C++</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>// Ví dụ nghiên cứu trong Lab: bắt hàm mã hóa trong module app_core.dll ở offset 0x2480
const baseAddr = Module.findBaseAddress("app_core.dll");
const targetFn = baseAddr.add(0x2480);

Interceptor.attach(targetFn, {
  onEnter(args) {
    // args[0], args[1], args[2]... tự động lấy đúng theo ABI (RCX, RDX, R8 trên Win x64!)
    const plainPtr = args[0];
    const plainLen = args[1].toInt32();
    console.log("[Frida onEnter] Dữ liệu rõ đầu vào (" + plainLen + " bytes):");
    console.log(hexdump(plainPtr, { length: Math.min(plainLen, 64) }));
  },
  onLeave(retval) {
    console.log("[Frida onLeave] Hàm trả về giá trị RAX =", retval);
  }
});</code></pre>
      </div>
      <div class="callout callout-tip">
        <strong>Trên Android (APK):</strong> Một ứng dụng Android thường gồm phần giao diện/logic viết bằng Java/Kotlin (dịch ngược cực rõ bằng <strong>JADX-GUI</strong>) và các thư viện chữ ký bảo mật viết bằng C++ nằm trong <code>lib/*.so</code> (mở bằng <strong>Ghidra</strong> + hook động bằng <strong>Frida</strong>). Đó là bộ ba công cụ chuẩn <code>JADX + Ghidra + Frida</code> của mảng Mobile RE!
      </div>
    `,
    quiz: [
      {
        q: "Tại sao một chương trình có cơ chế tự tính mã băm kiểm tra toàn vẹn vùng nhớ `.text` lúc đang chạy lại có thể phát hiện được **Software Breakpoint (`F2`)**?",
        options: [
          "Vì Software Breakpoint làm quạt CPU quay to hơn",
          "Vì Debugger thực hiện Software Breakpoint bằng cách ghi đè tạm thời byte mã máy `0xCC` (`INT 3`) vào đúng vị trí đó trong RAM, làm thay đổi mã băm của vùng `.text`",
          "Vì Software Breakpoint đổi tên file `.exe` trên ổ đĩa",
          "Vì Software Breakpoint tắt card mạng"
        ],
        answer: 1,
        explanation: "Byte `0xCC` thay thế byte đầu của lệnh trong RAM nên phép tính checksum trên vùng `.text` sẽ ra kết quả khác. Dùng Hardware Breakpoint (`DR0..DR3`) không sửa byte nào trong RAM nên tránh được phép kiểm tra checksum bộ nhớ này."
      },
      {
        q: "Khi bạn biết địa chỉ một biến `gold_amount` trong RAM nhưng không biết hàm nào trong 3.000 hàm của chương trình đã thay đổi giá trị của biến đó, công cụ nào tìm ra thủ phạm ngay lập tức?",
        options: [
          "Đặt **Hardware Breakpoint on Write (Memory Watchpoint)** lên địa chỉ ô nhớ đó — CPU sẽ dừng ngay tại đúng dòng lệnh Assembly vừa ghi giá trị mới vào ô nhớ!",
          "Đọc lại bảng màu CSS",
          "Đổi đuôi file sang `.zip`",
          "Chạy lệnh `ping 127.0.0.1`"
        ],
        answer: 0,
        explanation: "Hardware Data Breakpoint (On Access / On Write) sinh ra đúng cho bài toán này: bất kỳ lệnh nào ghi đè vào 4/8 byte ở địa chỉ đó sẽ làm CPU dừng ngay lập tức và chỉ thẳng `RIP` của hàm thủ phạm."
      },
      {
        q: "Trong một script **Frida** dùng `Interceptor.attach(targetAddr, { onEnter(args), onLeave(retval) })`, hai hàm callback `onEnter` và `onLeave` được gọi vào thời điểm nào?",
        options: [
          "Chỉ gọi 1 lần khi đóng ứng dụng",
          "`onEnter(args)` chạy ngay khoảnh khắc hàm mục tiêu vừa được gọi (đọc được mọi tham số đầu vào), còn `onLeave(retval)` chạy ngay trước khi hàm mục tiêu quay về (đọc được kết quả trả về)",
          "Chỉ chạy khi có lỗi crash",
          "Chạy bên ngoài máy chủ đám mây"
        ],
        answer: 1,
        explanation: "Cặp `onEnter` / `onLeave` cho phép bạn kẹp giữa đầu vào (bản rõ trước mã hóa) và đầu ra (bản mã/chữ ký sau khi tính xong) mà không cần dừng chương trình."
      },
      {
        q: "Khi dịch ngược một file cài đặt ứng dụng Android (`.apk`), bộ ba công cụ tiêu chuẩn tương ứng cho `[Mã Java/Kotlin] + [Thư viện Native C++ lib/*.so] + [Hook động lúc chạy]` là gì?",
        options: [
          "`Notepad` + `Paint` + `Excel`",
          "`JADX-GUI` (đọc mã Java/DEX) + `Ghidra / IDA` (đọc file `.so` ARM64) + `Frida` (hook cả Java lẫn `.so`)",
          "`Photoshop` + `Blender` + `Unity`",
          "`Word` + `PowerPoint` + `Outlook`"
        ],
        answer: 1,
        explanation: "APK là file nén chứa `classes.dex` (dịch ngược ra Java rất sạch bằng JADX) và thư mục `lib/arm64-v8a/*.so` (mã máy C/C++ biên dịch cho ARM, đọc bằng Ghidra/IDA và hook động bằng Frida)."
      },
      {
        q: "Tại sao trong Frida script phải viết `Module.findBaseAddress('app_core.dll').add(0x2480)` thay vì điền cứng địa chỉ tuyệt đối `ptr('0x7FF612342480')`?",
        options: [
          "Vì hệ điều hành hiện đại bật **ASLR (Address Space Layout Randomization)** làm địa chỉ gốc (`Base Address`) của module thay đổi ngẫu nhiên sau mỗi lần chạy, chỉ có độ lệch tương đối `RVA (+0x2480)` là không đổi!",
          "Vì Frida không viết được số dài quá 6 chữ số",
          "Để tiết kiệm pin laptop",
          "Vì cộng thêm `0x2480` sẽ tắt ASLR"
        ],
        answer: 0,
        explanation: "Với ASLR, `Base Address` đổi mới mỗi lần mở app nhưng khoảng cách RVA từ đầu DLL tới hàm (`0x2480` lấy từ Ghidra/IDA) luôn cố định. Lấy `liveBase.add(rva)` luôn trúng đích 100%!"
      }
    ]
  },

  /* ===================== CHƯƠNG 4 ===================== */
  {
    id: 15,
    chapterId: 4,
    level: "Nâng cao",
    duration: "20 phút",
    title: "Nhận diện Mật mã học Ứng dụng (Crypto Constants) trong JS & Binary",
    summary:
      "Cách nhận ra ngay MD5, SHA-1, SHA-256, AES, RC4, ChaCha20, TEA/XXTEA, CRC32 và Custom Base64 dù hàm đó nằm trong JavaScript rút gọn, JSVM hay mã máy Assembly x86-64!",
    labType: "crypto_malware_scanner",
    labTitle: "Lab 15: Máy quét Chữ ký Mật mã (Crypto Magic Scanner) & Cảnh báo Dropper",
    labDesc:
      "Thử nghiệm quét tĩnh trên cả mã JS lẫn mã giả C/Disassembly để tự động định danh thuật toán mật mã qua Magic Constants và phát hiện dấu hiệu Dropper.",
    theoryHtml: `
      <h3>1. Bảng Vàng Magic Constants (Dùng chung cho cả Web RE và Binary RE!)</h3>
      <p>Toán học không nói dối: dù viết bằng JavaScript, Rust, Go hay C++ biên dịch ra Assembly, các thuật toán mật mã tiêu chuẩn đều phải khởi tạo đúng hằng số đặc trưng của chúng:</p>
      <table class="data-table">
        <thead>
          <tr><th>Thuật toán</th><th>Hằng số / Dấu hiệu nhận diện ngay lập tức</th><th>Độ dài kết quả / Lưu ý</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>MD5</strong></td><td><code>0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476</code> + <code>0xD76AA478</code></td><td>16 byte (32 ký tự Hex).</td></tr>
          <tr><td><strong>SHA-1</strong></td><td>4 hằng trên + hằng thứ 5: <code>0xC3D2E1F0</code></td><td>20 byte (40 ký tự Hex).</td></tr>
          <tr><td><strong>SHA-256</strong></td><td>IV: <code>0x6A09E667, 0xBB67AE85...</code> · Bảng K: <code>0x428A2F98, 0x71374491...</code></td><td>32 byte (64 ký tự Hex).</td></tr>
          <tr><td><strong>AES (Rijndael)</strong></td><td>S-Box 256 byte: <code>0x63, 0x7C, 0x77, 0x7B, 0xF2, 0x6B...</code> (hoặc lệnh CPU <code>aesenc</code> trên x64!)</td><td>Mã khối 16 byte (khóa 16/24/32 byte).</td></tr>
          <tr><td><strong>ChaCha20 / Salsa20</strong></td><td>Chuỗi hằng 16 byte nổi tiếng: <code>"expand 32-byte k"</code> (<code>0x61707865...</code>)</td><td>Stream cipher tốc độ cao rất phổ biến hiện nay.</td></tr>
          <tr><td><strong>TEA / XTEA / XXTEA</strong></td><td>Hằng số vàng <code>0x9E3779B9</code> (số có dấu: <code>-1640531527</code>)</td><td>Cực hay gặp trong giải mã Bytecode JSVM &amp; Game!</td></tr>
          <tr><td><strong>CRC32</strong></td><td>Đa thức <code>0xEDB88320</code> (hoặc bảng tra 256 số 32-bit tạo từ nó)</td><td>Mã kiểm tra 4 byte (không phải mã băm bảo mật).</td></tr>
          <tr><td><strong>RC4</strong></td><td>Vòng lặp <code>for(i=0..255) S[i] = i</code> rồi tráo <code>S[i], S[j]</code> theo khóa</td><td>Hàm mã hóa và giải mã là một!</td></tr>
        </tbody>
      </table>

      <h3>2. Nguyên tắc Vàng: Luôn Kiểm chứng bằng Test Vector!</h3>
      <p>Trong thực tế, lập trình viên rất hay <strong>"độ nhẹ"</strong> thuật toán chuẩn để chống người dịch ngược đoán mò: ví dụ dùng SHA-256 chuẩn nhưng nối thêm Salt bí mật ở đầu/cuối, dùng HMAC-SHA256, hoặc dùng XXTEA chuẩn nhưng đổi hằng số <code>0x9E3779B9</code> thành số khác, hoặc kết thúc bằng bảng <strong>Custom Base64</strong> (64 ký tự bị tráo thứ tự). Hãy luôn truyền một đầu vào chuẩn (như <code>"abc"</code>) lúc debug hoặc qua Frida/Console để đối chiếu kết quả!</p>
    `,
    quiz: [
      {
        q: "Khi soi vùng `.rdata` của một file `.exe` trong Ghidra, bạn thấy chuỗi ASCII đúng 16 ký tự `\"expand 32-byte k\"` nằm ngay cạnh một hàm thực hiện nhiều phép cộng, XOR và xoay bit (`ROL`). Đó là thuật toán mã hóa nào?",
        options: ["RSA-4096", "ChaCha20 (hoặc Salsa20)", "MD5", "URL Encoding"],
        answer: 1,
        explanation: "Chuỗi 16 byte `\"expand 32-byte k\"` là hằng số ma trận khởi tạo 4 từ đầu tiên (`0x61707865, 0x3320646e, 0x79622d32, 0x6b206574`) đặc trưng của thuật toán mã dòng ChaCha20 / Salsa20 do Daniel J. Bernstein thiết kế."
      },
      {
        q: "Trong Disassembly x86-64 hoặc trong JavaScript, hằng số `0xEDB88320` dùng để sinh bảng tra 256 phần tử là dấu hiệu nhận biết của thuật toán nào?",
        options: ["CRC32 (Cyclic Redundancy Check 32-bit)", "AES-128", "SHA-512", "Elliptic Curve Ed25519"],
        answer: 0,
        explanation: "`0xEDB88320` là dạng đảo bit (reversed polynomial) của đa thức chuẩn IEEE 802.3 CRC32 — rất hay được dùng để băm nhanh tên hàm Windows API (API Hashing) hoặc kiểm tra toàn vẹn vùng code!"
      },
      {
        q: "Trên các CPU x86-64 hiện đại, ngoài việc tìm bảng S-Box `0x63, 0x7C...` trong bộ nhớ, dấu hiệu nào trong mã Assembly cho biết chắc chắn 100% chương trình đang chạy mã hóa **AES bằng tập lệnh phần cứng**?",
        options: [
          "Xuất hiện các lệnh tập lệnh mở rộng AES-NI như `aesenc`, `aesenclast`, `aeskeygenassist` trên các thanh ghi 128-bit `xmm0..xmm15`",
          "Xuất hiện lệnh `nop`",
          "Xuất hiện lệnh `push rbp`",
          "Xuất hiện lệnh `int 3`"
        ],
        answer: 0,
        explanation: "Các thư viện C/C++/Go/Rust hiện đại tận dụng tập lệnh phần cứng Intel/AMD AES-NI (`aesenc`, `aesdec`), khi đó không cần bảng tra S-Box trong `.rdata` nữa mà chính tên lệnh Assembly đã chỉ thẳng là AES!"
      },
      {
        q: "Bạn phát hiện chương trình dùng một chuỗi hằng gồm đúng 64 ký tự: `\"9876543210zyxwvutsrqponmlkjihgfedcbaZYXWVUTSRQPONMLKJIHGFEDCBA-_\"`. Đây là kỹ thuật gì?",
        options: [
          "Khóa riêng tư RSA",
          "Bảng chữ cái Custom Base64 (giữ nguyên logic chia nhóm 6-bit của Base64 nhưng tráo thứ tự bảng ánh xạ ký tự để hàm `atob()` tiêu chuẩn không giải mã được)",
          "Mật khẩu giải nén file RAR",
          "Bảng mã màu HTML"
        ],
        answer: 1,
        explanation: "Custom Base64 xuất hiện cực kỳ nhiều trong cả JSVM lẫn cấu hình mã độc: chỉ cần thay bảng 64 ký tự tùy biến đó vào hàm giải mã Base64 là đọc được dữ liệu ngay."
      },
      {
        q: "Tại sao sau khi thấy 4 hằng số `0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476` của MD5, bạn vẫn nên chạy thử hàm đó với chuỗi `\"abc\"` và so với `900150983cd24fb0d6963f7d28e17f72`?",
        options: [
          "Để kiểm tra xem tác giả có lén thêm Salt ẩn, đảo thứ tự vòng lặp hay dùng nó bên trong cấu trúc HMAC-MD5 hay không",
          "Vì MD5 mỗi lần chạy trên cùng đầu vào sẽ ra một kết quả ngẫu nhiên khác nhau",
          "Để xóa hàm MD5 khỏi bộ nhớ",
          "Vì máy tính không tính được MD5 của chuỗi rỗng"
        ],
        answer: 0,
        explanation: "So khớp Test Vector giúp xác nhận ngay trong 5 giây liệu hàm đó là MD5 nguyên bản 100% hay đã bị biến tấu (salted / modified rounds)."
      }
    ]
  },

  {
    id: 16,
    chapterId: 4,
    level: "Nâng cao",
    duration: "19 phút",
    title: "Packer, Crypter, Shannon Entropy & Kỹ thuật Tìm OEP",
    summary:
      "Vì sao mở một số file `.exe` lên trong Ghidra lại không thấy chuỗi hay hàm nghiệp vụ nào cả? Hiểu cơ chế nén/mã hóa thực thi (Packing), cách đo Entropy và nguyên lý giải nén tại Original Entry Point (OEP).",
    labType: "entropy_packer_sim",
    labTitle: "Lab 16: Máy đo Shannon Entropy & Mô phỏng Luồng Unpack tới OEP",
    labDesc:
      "Đo chỉ số Shannon Entropy (thang `0.0` → `8.0` bits/byte) trên dữ liệu văn bản, mã máy `.text` bình thường và dữ liệu bị Pack/Mã hóa, đồng thời theo dõi từng bước Stub giải nén nhảy về OEP.",
    theoryHtml: `
      <h3>1. Packer &amp; Crypter hoạt động như thế nào?</h3>
      <p><strong>Packer</strong> (hợp pháp như <code>UPX</code> để giảm dung lượng, thương mại như <code>VMProtect/Themida</code>, hoặc Crypter tự chế của mã độc) lấy toàn bộ vùng code <code>.text</code> và dữ liệu <code>.rdata</code> của file <code>.exe</code> gốc đem <strong>nén hoặc mã hóa lại</strong>, rồi gắn thêm một đoạn mã mồi nhỏ gọi là <strong>Unpacking Stub</strong> làm <code>EntryPoint</code> mới:</p>
      <div class="flow-diagram">
        <span class="flow-step">1. Chạy Unpacking Stub</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">2. Cấp phát RAM (VirtualAlloc)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">3. Giải nén Code + Phục hồi IAT</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">4. Nhảy sang OEP (Code thật!)</span>
      </div>

      <h3>2. Đo độ ngẫu nhiên (Shannon Entropy) để phát hiện File bị Pack</h3>
      <p>Entropy đo mức độ hỗn loạn của các byte trong một vùng dữ liệu theo thang điểm từ <strong><code>0.0</code> đến <code>8.0</code> bits/byte</strong>:</p>
      <ul>
        <li><strong><code>0.0 – 4.5</code>:</strong> Vùng chứa toàn số 0 (padding) hoặc văn bản chữ ASCII thông thường.</li>
        <li><strong><code>5.0 – 6.7</code>:</strong> Mã máy x86-64 biên dịch bình thường (vùng <code>.text</code> chuẩn).</li>
        <li><strong><code>7.2 – 8.0</code> (Báo động!):</strong> Các byte phân bố gần như ngẫu nhiên tuyệt đối → 99% vùng đó là <strong>dữ liệu nén (ZIP/LZMA/UPX) hoặc dữ liệu đã bị mã hóa (AES/RC4/XOR)</strong>!</li>
      </ul>

      <h3>3. Nguyên lý Unpacking tổng quát (Tìm OEP &amp; Dump từ RAM)</h3>
      <ul>
        <li>Với Packer chuẩn công khai như <strong>UPX</strong>: chỉ cần lệnh tĩnh <code>upx -d sample.exe</code> là giải nén sạch.</li>
        <li>Với Packer tùy biến (trong máy ảo Lab cô lập!): vì cuối cùng CPU vẫn phải chạy mã máy thật chưa mã hóa trong RAM, nhà phân tích đặt Breakpoint tại các hàm cấp phát/đổi quyền bộ nhớ như <code>VirtualAlloc</code>, <code>VirtualProtect</code> (khi đổi vùng nhớ vừa giải nén sang quyền <code>PAGE_EXECUTE_READ</code>) hoặc canh <strong>lệnh nhảy xa (Tail Jump)</strong> chuyển từ vùng nhớ của Stub sang vùng nhớ mới — điểm đáp xuống đó chính là <strong>OEP (Original Entry Point)</strong>! Tại OEP, dùng công cụ như <em>Scylla</em> (tích hợp sẵn trong x64dbg) để chụp (Dump) vùng nhớ đã giải nén ra đĩa và sửa lại bảng IAT để đưa vào Ghidra đọc tĩnh.</li>
      </ul>
    `,
    quiz: [
      {
        q: "Bạn kiểm tra một file `.exe` bằng công cụ *Detect It Easy (DIE)* và thấy một Section chiếm 90% dung lượng file có chỉ số **Shannon Entropy = 7.92 / 8.00**, trong khi cửa sổ Strings gần như không có chuỗi có nghĩa nào. Kết luận hợp lý nhất là gì?",
        options: [
          "File này chỉ chứa toàn ký tự khoảng trắng",
          "Section đó chứa dữ liệu đã bị nén chặt hoặc mã hóa (file bị Pack / nhúng payload mã hóa), cần giải nén/unpack trước khi phân tích tĩnh sâu",
          "Đây là code C++ biên dịch ở chế độ Debug không tối ưu",
          "File này là một trang HTML bình thường"
        ],
        answer: 1,
        explanation: "Entropy tiệm cận `8.0` bits/byte cho thấy phân phối tần suất 256 giá trị byte gần như đồng đều tuyệt đối — đặc tính toán học điển hình của dữ liệu nén hoặc bản mã."
      },
      {
        q: "Thuật ngữ **OEP (Original Entry Point)** khi phân tích một file bị Pack có nghĩa là gì?",
        options: [
          "Dòng lệnh đầu tiên của đoạn mồi giải nén (Unpacking Stub)",
          "Điểm bắt đầu thực thi thật sự của chương trình gốc sau khi Unpacking Stub đã giải nén xong mã máy vào RAM và khôi phục xong bảng IAT",
          "Hàm đóng chương trình `ExitProcess`",
          "Địa chỉ IP của máy chủ tải file"
        ],
        answer: 1,
        explanation: "Packer dời `EntryPoint` trên PE Header sang Stub của nó. Sau khi Stub giải mã xong phần ruột thật trong RAM, nó thực hiện cú nhảy cuối cùng (Tail Jump) bàn giao CPU về lại `OEP` của chương trình gốc."
      },
      {
        q: "Trong quá trình tự giải nén trong RAM trên Windows, tại sao Unpacking Stub rất hay phải gọi hàm `VirtualAlloc` hoặc `VirtualProtect`?",
        options: [
          "Để đổi hình nền Desktop",
          "Để xin cấp vùng nhớ mới hoặc cấp quyền Thực thi (`PAGE_EXECUTE_READ` / `PAGE_EXECUTE_READWRITE`) cho vùng bộ nhớ vừa được ghi dữ liệu mã máy giải nén xong (vì DEP chặn chạy code trên vùng dữ liệu chỉ Đọc/Ghi thông thường)",
          "Để phát âm thanh cảnh báo",
          "Để xóa lịch sử trình duyệt"
        ],
        answer: 1,
        explanation: "Nhờ quy định bảo mật DEP của Windows, Stub bắt buộc phải gọi API cấp quyền Execute cho vùng mã vừa bung ra — đó chính là điểm chốt chặn lý tưởng để nhà phân tích đặt Breakpoint bắt trọn payload đã giải mã!"
      },
      {
        q: "Tại sao một file `.exe` vừa được chụp thẳng từ bộ nhớ RAM tại thời điểm chạm OEP (Memory Dump) thường chưa mở bảng Import đẹp ngay trong Ghidra nếu chưa chạy bước **IAT Reconstruction** (ví dụ bằng plugin Scylla)?",
        options: [
          "Vì trong RAM các địa chỉ hàm trong IAT đã được điền thành địa chỉ sống thực tế của DLL trên máy đó và cấu trúc ánh xạ Section trên đĩa (Raw Offset) khác với bố cục đã giãn ra trong RAM (Virtual Alignment)",
          "Vì file Dump từ RAM luôn có dung lượng bằng 0 byte",
          "Vì Ghidra chỉ đọc được file JavaScript",
          "Vì RAM dùng hệ Big-Endian còn đĩa cứng dùng Little-Endian"
        ],
        answer: 0,
        explanation: "Công cụ như Scylla quét bảng con trỏ hàm đang sống trong RAM tại thời điểm OEP, đối chiếu ngược xem mỗi địa chỉ thuộc hàm nào của `kernel32.dll`, `user32.dll`... rồi xây lại bảng Import chuẩn vào file Dump."
      },
      {
        q: "Nếu gặp một file thực thi chỉ nén bằng **UPX nguyên bản chưa bị sửa header**, cách giải nén nhanh và an toàn nhất mà KHÔNG CẦN chạy file đó là gì?",
        options: [
          "Bấm đúp chuột chạy file trên máy thật",
          "Dùng chính công cụ dòng lệnh chính thức `upx -d ten_file.exe` để giải nén tĩnh ngay trên đĩa",
          "Đổi đuôi `.exe` thành `.zip` rồi mở bằng WinRAR",
          "Xóa 100 byte đầu của file"
        ],
        answer: 1,
        explanation: "UPX là trình nén thực thi mã nguồn mở có sẵn tham số `-d` (decompress) giải nén tĩnh hoàn toàn không thực thi một dòng code nào của file mẫu."
      }
    ]
  },

  {
    id: 17,
    chapterId: 4,
    level: "Nâng cao (Bảo mật Phòng thủ)",
    duration: "22 phút",
    title: "Phân tích Mã độc Thực tế: Trích xuất Cấu hình C2 & Viết Luật YARA",
    summary:
      "Tổng hợp kiến thức từ vụ repo giả mạo bạn từng gặp đến quy trình của chuyên gia phân tích mã độc (Malware Analyst): mổ xẻ chuỗi lây nhiễm nhiều tầng, trích xuất tĩnh IOC/C2 và viết luật YARA để săn tìm mẫu.",
    labType: "yara_config_lab",
    labTitle: "Lab 17: Phòng Thí nghiệm Giải mã Cấu hình Tĩnh & Kiểm thử Luật YARA",
    labDesc:
      "Phân tích một mẫu cấu hình giả lập đã bị làm rối để trích xuất danh sách IOC (Indicators of Compromise), sau đó viết/chạy thử một luật **YARA** để quét nhận diện toàn bộ họ mẫu tương tự!",
    theoryHtml: `
      <h3>1. Giải phẫu Chuỗi Lây nhiễm Nhiều tầng (Multi-Stage Infection Chain)</h3>
      <p>Mã độc hiện đại (đặc biệt là dòng <strong>Infostealer</strong> nhắm vào trình duyệt và tài khoản mạng xã hội) hiếm khi đi một mình mà chia làm 3–4 mắt xích để né các lớp bảo vệ:</p>
      <div class="flow-diagram">
        <span class="flow-step">Tầng 1: Mồi nhử (Repo GitHub / Web giả / ClickFix)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">Tầng 2: Archive có mật khẩu / Script Dropper</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">Tầng 3: Loader giải mã Payload trong RAM</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">Tầng 4: Thu thập &amp; Gửi về C2 / Bot</span>
      </div>
      <ul>
        <li><strong>Vì sao mục tiêu số 1 của chúng là Cookie phiên đăng nhập?</strong> Trên Windows, dữ liệu trình duyệt được khóa bằng <strong>DPAPI</strong> (gắn với tài khoản Windows đang đăng nhập) và từ 2024+ có thêm <strong>App-Bound Encryption</strong> trên Chrome. Khi nạn nhân tự tay chạy tiến trình lạ dưới quyền của mình, mã độc tìm cách giải mã ngay tại máy nạn nhân rồi đóng gói gửi về máy chủ điều khiển (<strong>C2 — Command &amp; Control</strong>), Telegram Bot hoặc Discord Webhook.</li>
        <li><strong>Cách khắc phục khẩn cấp chuẩn mực khi nghi lộ phiên:</strong> Phải dùng một <strong>thiết bị sạch khác</strong> đổi mật khẩu + bấm <em>"Đăng xuất khỏi tất cả thiết bị" (Revoke all sessions)</em> để làm vô hiệu hóa toàn bộ vé Cookie đã lọt ra ngoài!</li>
      </ul>

      <h3>2. Trích xuất Cấu hình Tĩnh (Static Config Extraction) &amp; IOC</h3>
      <p>Mỗi mẫu mã độc đều phải cất địa chỉ C2 (URL, IP, Bot Token, khóa giải mã) ở đâu đó trong thân file (thường bị XOR, RC4 hoặc Base64 tùy biến). Nhiệm vụ quan trọng nhất của người phân tích là viết một script Python/JS nhỏ để <strong>giải mã tĩnh phần cấu hình đó ra danh sách IOC (Indicators of Compromise)</strong> giúp cộng đồng và tường lửa chặn đứng máy chủ C2.</p>

      <h3>3. Viết Luật YARA — "Vân tay" Săn tìm Cả Họ Mã độc</h3>
      <p><strong>YARA</strong> là ngôn ngữ tiêu chuẩn toàn cầu của giới nghiên cứu bảo mật để nhận diện họ mã độc dựa trên tổ hợp chuỗi chữ, dãy byte Hex có ký tự đại diện (<code>??</code>) và điều kiện cấu trúc PE:</p>
      <div class="code-wrap">
        <div class="code-bar"><span>yara — Ví dụ một luật YARA phát hiện trang/mẫu Dropper giả mạo</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>rule Fake_GitHub_Dropper_Lure {
  meta:
    author      = "RE Master Academy"
    description = "Phát hiện cấu hình trang tải giả mạo dẫn link ngoài kèm mật khẩu nén"
    severity    = "high"

  strings:
    $s_fake_scan = "Virus scan: clean" nocase
    $s_arch_pwd  = "archivePassword" ascii
    $re_obf_url  = /releaseUrl\s*:\s*"https?:\/\/%[0-9a-fA-F]{2}/

  condition:
    filesize < 500KB and 2 of ($s_fake_scan, $s_arch_pwd, $re_obf_url)
}</code></pre>
      </div>
    `,
    quiz: [
      {
        q: "Trong phân tích mã độc và ứng cứu sự cố, thuật ngữ **IOC (Indicators of Compromise)** chỉ những thông tin nào?",
        options: [
          "Tốc độ tải trang của trình duyệt",
          "Các dấu vết kỹ thuật định danh cuộc tấn công như mã băm SHA-256 của mẫu, tên miền/IP máy chủ C2, đường dẫn Registry persistence, Mutex đặc trưng...",
          "Danh sách phím tắt của VS Code",
          "Dung lượng pin của laptop"
        ],
        answer: 1,
        explanation: "Trích xuất được bộ IOC chính xác (SHA-256, C2 domains/IPs, Mutex, file paths) giúp đội bảo mật quét toàn hệ thống xem có máy nào đã bị nhiễm và chặn ngay kênh liên lạc của mã độc."
      },
      {
        q: "Tại sao khi nghi ngờ một máy tính vừa chạy nhầm Infostealer làm lộ Cookie phiên đăng nhập, việc chỉ bật sẵn 2FA từ trước là CHƯA ĐỦ mà bắt buộc phải bấm **'Đăng xuất khỏi tất cả thiết bị' (Invalidate / Revoke Sessions)** từ một máy sạch?",
        options: [
          "Vì 2FA làm chậm mạng",
          "Vì Cookie phiên đăng nhập là 'tấm vé đã qua cổng 2FA'; kẻ cầm Cookie hợp lệ có thể nạp thẳng vào trình duyệt để tiếp tục phiên mà không bị hỏi lại mật khẩu hay mã 2FA cho tới khi máy chủ hủy phiên đó!",
          "Vì đổi mật khẩu trên máy đang nhiễm sẽ tự diệt được virus",
          "Vì trình duyệt không lưu Cookie của các trang có 2FA"
        ],
        answer: 1,
        explanation: "Thu hồi toàn bộ phiên đăng nhập trên máy chủ (kết hợp đổi mật khẩu từ một thiết bị sạch chưa nhiễm) sẽ hủy hiệu lực của mọi token/cookie đã bị đánh cắp."
      },
      {
        q: "Công cụ và ngôn ngữ **YARA** được giới nghiên cứu bảo mật dùng để làm gì?",
        options: [
          "Viết luật đối sánh mẫu (dựa trên chuỗi, mẫu byte Hex, Regex, kích thước và cấu trúc file) để phân loại và quét phát hiện các biến thể thuộc cùng một họ mã độc",
          "Nén video MP4",
          "Tạo giao diện web React",
          "Tăng tốc độ kết nối Wi-Fi"
        ],
        answer: 0,
        explanation: "Nếu mã băm SHA-256 chỉ bắt được đúng 1 file không đổi 1 byte nào, thì một luật YARA tốt bắt được hàng nghìn biến thể mới của cùng một chiến dịch mã độc!"
      },
      {
        q: "Trong phần `strings` của một luật YARA, mẫu byte Hex `{ 48 8B 05 ?? ?? ?? ?? 48 33 C4 }` có các dấu chấm hỏi `??` mang ý nghĩa gì?",
        options: [
          "Luật bị lỗi cú pháp",
          "Ký tự đại diện (Wildcard byte): khớp với bất kỳ giá trị byte nào ở 4 vị trí offset tương đối đó (rất hữu ích vì địa chỉ RVA trong lệnh `mov rax, [rip + offset]` thường thay đổi giữa các bản build, còn các byte opcode bao quanh thì cố định!)",
          "Chỉ khớp với byte có giá trị `0x3F` ('?')",
          "Xóa 4 byte đó khỏi file"
        ],
        answer: 1,
        explanation: "Khi viết YARA trên chuỗi mã máy x86-64, ta giữ cố định các byte Opcode (`48 8B 05 ... 48 33 C4`) và thay các byte địa chỉ/offset hay biến động bằng `??` để luật bắt chuẩn qua nhiều bản biên dịch khác nhau."
      },
      {
        q: "Kỹ thuật lừa đảo **ClickFix** đang rất phổ biến trên các trang tải giả mạo hoặc CAPTCHA giả hoạt động theo kịch bản nào cần tuyệt đối cảnh giác?",
        options: [
          "Dụ người dùng tự bấm tổ hợp `Win + R` (hoặc mở Terminal/PowerShell) rồi tự tay dán (`Ctrl + V`) một dòng lệnh đã bị trang web lén copy sẵn vào Clipboard để tải và chạy mã độc không qua trình duyệt!",
          "Yêu cầu người dùng đọc sách hướng dẫn HTML",
          "Đổi phông chữ trang web sang Times New Roman",
          "Tự động tắt màn hình sau 5 phút"
        ],
        answer: 0,
        explanation: "Vì trình duyệt chặn và cảnh báo gắt khi tải file `.exe`, kẻ tấn công lừa chính nạn nhân mở hộp thoại `Run` (`Win + R`) và dán lệnh `powershell -w hidden -enc ...` từ Clipboard — tuyệt đối không bao giờ dán lệnh lạ từ trang web vào hộp thoại Run hay Terminal!"
      }
    ]
  },

  {
    id: 18,
    chapterId: 4,
    level: "Tổng kết Thực chiến (Master)",
    duration: "25 phút",
    title: "Đấu trường Thực chiến Reverse Engineering: 3 Thử thách Mini-CTF",
    summary:
      "Bài tốt nghiệp toàn khóa! Vận dụng cả 3 mảng kỹ năng bạn đã học — Giải rối JavaScript/AST, Dịch ngược Bytecode JSVM và Đọc mã giả Ghidra C/x86-64 — để tìm ra 3 lá cờ `FLAG{...}` ngay tại phòng Lab!",
    labType: "ctf_arena",
    labTitle: "Lab 18: Đấu trường 3 Bài Tập Crackme / Mini-CTF (Chấm Flag Trực Tiếp)",
    labDesc:
      "Giải 3 thử thách tăng dần độ khó bằng cách đọc tĩnh mã nguồn/bytecode/mã giả C ở từng thẻ, tìm ra chuỗi `FLAG{...}` chính xác và bấm Kiểm tra Flag!",
    theoryHtml: `
      <h3>1. Quy trình Tư duy Chuẩn khi Giải một Bài Crackme / Dịch ngược Thực tế</h3>
      <p>Chúc mừng bạn đã đi tới bài cuối cùng của lộ trình 18 bài! Dù sau này bạn phân tích một đoạn script bảo mật Web, kiểm tra độ an toàn của một phần mềm bên thứ ba hay thi đấu CTF mảng <em>Reverse Engineering</em>, hãy luôn áp dụng quy trình 4 câu hỏi ngắn gọn này:</p>
      <ol>
        <li><strong>Định dạng &amp; Tầng thực thi là gì?</strong> (JS thuần / JSVM Bytecode / WebAssembly <code>.wasm</code> / Windows PE x86-64 / Linux ELF / Android <code>.apk</code>?).</li>
        <li><strong>Có lớp vỏ bọc (Obfuscation / Packer) nào cần bóc trước không?</strong> (Nếu JS rối → chạy Babel AST dọn hằng &amp; chuỗi; nếu PE Entropy &gt; 7.2 → Unpack về OEP trước khi đọc logic).</li>
        <li><strong>Điểm neo kiểm tra (Anchor Point) nằm ở đâu?</strong> (Lần từ điểm so sánh kết quả cuối, hàm gửi mạng <code>fetch</code>/<code>WinHttp</code>, chuỗi thông báo, hoặc Xrefs).</li>
        <li><strong>Phép biến đổi có khả nghịch không?</strong>
          <ul>
            <li>Phép đối xứng 1-1 (<code>XOR</code>, <code>ADD/SUB</code>, <code>ROL/ROR</code>, <code>RC4</code>, <code>AES</code> khi biết khóa, hoán vị vị trí ký tự): <strong>Viết hàm nghịch đảo</strong> từ kết quả đích ngược về đầu vào đúng!</li>
            <li>Hàm băm một chiều (<code>MD5</code>, <code>SHA-256</code>): Không dịch ngược toán học được, phải bắt dữ liệu rõ <em>trước</em> khi đi vào hàm băm!</li>
          </ul>
        </li>
      </ol>

      <h3>2. Công thức Nghịch đảo Nhanh cho các Bài Crackme &amp; Trích xuất Khóa</h3>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript / python — Bảng phép toán nghịch đảo thường dùng nhất</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>// 1. Nếu hàm kiểm tra là:   ((ch ^ K1) + K2) === target
//    Thì công thức ngược là: ch = (target - K2) ^ K1

// 2. Nếu hàm kiểm tra là:   ((ch + K1) ^ K2) === target
//    Thì công thức ngược là: ch = (target ^ K2) - K1   (Chú ý đảo ngược ĐÚNG THỨ TỰ!)

// 3. Mở ngay Console của trình duyệt (F12) để tính nháp cực nhanh bằng 1 dòng JS:
//    Ví dụ giải mảng target với ((ch ^ 0x20) + 3):
//    target.map(t => String.fromCharCode((t - 3) ^ 0x20)).join("")</code></pre>
      </div>

      <div class="callout callout-tip">
        <strong>Mẹo làm bài ở Phòng Lab 18 ngay bên dưới:</strong> Bạn có thể bấm phím <strong><code>F12</code> mở tab Console</strong> ngay trên chính trang web này để chạy 1 dòng <code>map(...)</code> tính ra đáp án <code>FLAG{...}</code> cho cả 3 thử thách như một Reverse Engineer thực thụ!
      </div>
    `,
    quiz: [
      {
        q: "Một hàm kiểm tra khóa biến đổi từng mã ASCII `c` theo thứ tự: bước 1 cộng thêm `5`, bước 2 đem kết quả XOR với `0x33`, rồi so sánh bằng `target` (`((c + 5) ^ 0x33) === target`). Công thức khôi phục lại `c` từ `target` là gì?",
        options: [
          "`c = (target - 5) ^ 0x33`",
          "`c = (target ^ 0x33) - 5`",
          "`c = (target ^ 5) + 0x33`",
          "`c = target + 5 + 0x33`"
        ],
        answer: 1,
        explanation: "Khi giải ngược hàm hợp `f(g(c)) = target`, ta phải bóc từ lớp ngoài cùng vào lớp trong cùng: lớp cuối là `^ 0x33` nên đảo trước bằng `target ^ 0x33`, sau đó mới đảo lớp `+ 5` bằng `- 5`!"
      },
      {
        q: "Khi phân tích một giao thức tạo chữ ký `sign = SHA256(url + '|' + timestamp + '|' + secretKey)` nằm trong JSVM hoặc file `.so`, tại sao bạn KHÔNG THỂ tìm ra `secretKey` nếu chỉ ngồi nhìn chuỗi `sign` 64 ký tự hex gửi trên mạng?",
        options: [
          "Vì SHA-256 là hàm băm mật mã một chiều (không có phép giải mã ngược từ mã băm về chuỗi gốc), nên bắt buộc phải dịch ngược/đặt log bên trong client ngay bước ghép chuỗi TRƯỚC khi đưa vào hàm `SHA256`!",
          "Vì chuỗi Hex không đổi sang số được",
          "Vì `timestamp` luôn bằng 0",
          "Vì Chrome ẩn chữ cái thường trong chuỗi Hex"
        ],
        answer: 0,
        explanation: "Hàm băm mật mã (MD5, SHA-256) không thể đảo ngược toán học; mọi thông tin bí mật (như cách sắp xếp trường và `secretKey`) đều phải thu thập ở bước chuẩn bị chuỗi đầu vào trước khi băm."
      },
      {
        q: "Giữa 4 tình huống sau, tình huống nào bạn nên chọn viết **Babel AST Script** thay vì ngồi sửa tay?",
        options: [
          "Giải mã 1 chuỗi URL Percent-Encoding dài 40 ký tự",
          "Một file bundle JS dài 45.000 dòng có 3.800 lời gọi hàm giải mã String Array `_0x4a1b(0x1f2)` và hàng nghìn phép tính hằng số rải rác khắp file",
          "Xem địa chỉ IP của một tên miền",
          "Kiểm tra 2 byte đầu tiên `MZ` của file `.exe`"
        ],
        answer: 1,
        explanation: "Khi các mẫu làm rối lặp lại hàng nghìn lần với cấu trúc cú pháp giống nhau trên file lớn, một script Babel AST 40 dòng sẽ dọn sạch toàn bộ 3.800 vị trí chính xác tuyệt đối trong chưa đầy 1 giây."
      },
      {
        q: "Trong mã giả C xuất ra từ Ghidra: `for (i = 0; i < 8; i++) { if ((input[i] ^ key[i & 3]) != expected[i]) return 0; } return 1;`, biểu thức chỉ số `i & 3` có ý nghĩa gì?",
        options: [
          "Luôn lấy phần tử `key[3]`",
          "Tương đương phép chia lấy dư `i % 4` (lặp xoay vòng một khóa ngắn dài 4 byte `key[0..3]` trên chuỗi 8 byte `input`)",
          "Nhân `i` với 3",
          "Xóa mảng `key`"
        ],
        answer: 1,
        explanation: "Với mọi số lũy thừa của 2 (`2^k`), trình biên dịch C/C++ luôn tối ưu phép chia lấy dư không dấu `i % (2^k)` thành phép AND bit cực nhanh `i & (2^k - 1)`: ở đây `i % 4` trở thành `i & 3` (và `i % 256` trong RC4 trở thành `i & 0xFF`)."
      },
      {
        q: "Nguyên tắc đạo đức và an toàn cốt lõi xuyên suốt của người học và làm nghề Reverse Engineering chuyên nghiệp là gì?",
        options: [
          "Chạy thử mọi file lạ trực tiếp trên máy cá nhân cho nhanh",
          "Luôn thực hành trong môi trường cô lập/được cấp phép (Lab cá nhân, mã nguồn của mình, chương trình Bug Bounty hoặc nền tảng CTF), tuyệt đối không dùng kỹ năng để phát tán mã độc, xâm phạm tài khoản người khác hay phá hoại hệ thống",
          "Chia sẻ các file `.exe` chứa virus không đặt mật khẩu lên mạng xã hội",
          "Tắt toàn bộ phần mềm bảo vệ trên máy làm việc chính"
        ],
        answer: 1,
        explanation: "Kỹ năng Reverse Engineering là nền tảng của Nghiên cứu Bảo mật, Phân tích Mã độc, Kiểm thử An toàn (Pentest/Audit có phép) và Bảo vệ Phần mềm — tuân thủ ranh giới pháp lý và an toàn phòng Lab giúp bạn tiến xa và bền vững trong nghề!"
      }
    ]
  }
];

// Gộp toàn bộ 18 bài học theo đúng thứ tự từ Bài 1 -> Bài 18
window.LESSONS_DATA = [].concat(window.CURRICULUM_PART_1 || [], window.CURRICULUM_PART_2 || []);
