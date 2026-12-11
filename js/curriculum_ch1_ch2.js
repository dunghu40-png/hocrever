/* CHƯƠNG 1 (Bài 1-4) & CHƯƠNG 2 (Bài 5-9) — Tổng 9 bài học, 45 câu trắc nghiệm */
window.CHAPTERS_META = [
  {
    id: 1,
    kicker: "Chương 1 · Nhập môn cốt lõi",
    title: "Nhị phân, Giao thức mạng, Bộ nhớ & Lab An toàn"
  },
  {
    id: 2,
    kicker: "Chương 2 · Dịch ngược Web hiện đại",
    title: "JavaScript, DevTools, Babel AST, JSVM & WebAssembly"
  },
  {
    id: 3,
    kicker: "Chương 3 · Dịch ngược Phần mềm Native",
    title: "Assembly x86-64, File PE (.exe/.dll), Ghidra/IDA & Frida"
  },
  {
    id: 4,
    kicker: "Chương 4 · Mật mã, Mã độc & Thực chiến",
    title: "Nhận diện Crypto, Packer/OEP, Phân tích Mã độc & CTF"
  }
];

window.CURRICULUM_PART_1 = [
  /* ===================== CHƯƠNG 1 ===================== */
  {
    id: 1,
    chapterId: 1,
    level: "Nhập môn",
    duration: "16 phút",
    title: "Tư duy Dịch ngược, Hệ Hex, Endianness & Phép toán Bit",
    summary:
      "Nền móng bắt buộc của cả Web RE lẫn Software RE: phân tích tĩnh vs động, cách đọc byte Hex, thứ tự Little-Endian trên CPU x86-64 và các phép toán bit XOR, AND, Shift, Rotate.",
    labType: "bitwise_decoder",
    labTitle: "Lab 1: Bộ giải mã Hex, Little-Endian, Percent-URL & XOR",
    labDesc:
      "Thực hành giải mã chuỗi URL bị che giấu, đảo thứ tự byte Little-Endian và kiểm chứng tính chất tự nghịch đảo `(A ^ K) ^ K = A` của phép XOR.",
    theoryHtml: `
      <h3>1. Hai trụ cột của Reverse Engineering: Tĩnh (Static) và Động (Dynamic)</h3>
      <p>Dù mục tiêu của bạn là một file JavaScript rối 80.000 dòng, một module WebAssembly hay một file <code>.exe</code> viết bằng C++, mọi cuộc dịch ngược đều xoay quanh hai cách tiếp cận bổ trợ cho nhau:</p>
      <table class="data-table">
        <thead>
          <tr><th>Tiêu chí</th><th>Phân tích tĩnh (Static Analysis)</th><th>Phân tích động (Dynamic Analysis)</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Bản chất</strong></td>
            <td>Mổ xẻ mã nguồn / mã máy trên đĩa mà <strong>không chạy chương trình</strong>.</td>
            <td>Chạy chương trình trong môi trường kiểm soát (Debugger / Sandbox) để quan sát dữ liệu sống.</td>
          </tr>
          <tr>
            <td><strong>Công cụ tiêu biểu</strong></td>
            <td>Babel AST, Ghidra, IDA, Detect It Easy, trình Disassembler tự viết.</td>
            <td>Chrome DevTools, x64dbg, WinDbg, Frida, mitmproxy, Wireshark.</td>
          </tr>
          <tr>
            <td><strong>Điểm mạnh</strong></td>
            <td>Tuyệt đối an toàn trước mã độc; nhìn thấy toàn bộ các nhánh <code>if/else</code> kể cả nhánh hiếm gặp.</td>
            <td>Bỏ qua hàng nghìn dòng tính toán trung gian để bắt ngay khóa giải mã hoặc chuỗi đã giải nén trong RAM.</td>
          </tr>
        </tbody>
      </table>

      <h3>2. Hệ Thập lục phân (Hex) &amp; Thứ tự Byte (Endianness)</h3>
      <p>1 byte gồm 8 bit (giá trị từ <code>0</code> đến <code>255</code>), biểu diễn vừa khít bằng <strong>2 chữ số Hex</strong> (từ <code>0x00</code> đến <code>0xFF</code>). Khi lưu một số nguyên nhiều byte (như <code>uint32 = 0x12345678</code>) vào RAM, có 2 quy ước sắp xếp:</p>
      <ul>
        <li><strong>Little-Endian (Byte thấp đứng trước):</strong> Dùng trên <strong>CPU x86-64, ARM (mặc định), Windows PE và WebAssembly</strong>. Số <code>0x12345678</code> nằm trong bộ nhớ theo thứ tự ngược từng cặp hex: <code>78 56 34 12</code>.</li>
        <li><strong>Big-Endian (Byte cao đứng trước — Network Byte Order):</strong> Dùng trong gói tin mạng TCP/IP và một số định dạng file. Số <code>0x12345678</code> lưu đúng thứ tự đọc: <code>12 34 56 78</code>.</li>
      </ul>

      <h3>3. Năm phép toán Bit xuất hiện ở mọi ngóc ngách</h3>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript / c — Các phép toán bit cốt lõi</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>// 1. XOR (^): Khác nhau ra 1, giống nhau ra 0. Tự nghịch đảo: (A ^ K) ^ K === A
const enc = 0x41 ^ 0x5A; // 0x1B
const dec = enc  ^ 0x5A; // 0x41 ('A')

// 2. AND (&) làm mặt nạ tách byte (Bitmask)
const lowByte  = 0x12345678 & 0xFF;         // 0x78
const nextByte = (0x12345678 >>> 8) & 0xFF; // 0x56

// 3. Dịch phải không dấu (>>> trong JS, >> trên uint32_t trong C)
const u32 = (-1) >>> 0; // 4294967295 (0xFFFFFFFF)

// 4. Xoay bit tròn 32-bit (Rotate Left - ROL32): Rất đặc trưng trong MD5, SHA, ChaCha20!
function rol32(x, n) {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}</code></pre>
      </div>
    `,
    quiz: [
      {
        q: "Số nguyên 32-bit `0xDEADBEEF` khi lưu trong bộ nhớ RAM của máy tính Windows x86-64 (Little-Endian) sẽ xuất hiện theo thứ tự 4 byte nào từ địa chỉ thấp đến cao?",
        options: ["`DE AD BE EF`", "`EF BE AD DE`", "`FE EB DA ED`", "`AD DE EF BE`"],
        answer: 1,
        explanation: "Kiến trúc x86-64 dùng Little-Endian: byte có trọng số nhỏ nhất (`0xEF`) nằm ở địa chỉ thấp nhất, tiếp theo là `0xBE`, `0xAD`, và cao nhất là `0xDE`."
      },
      {
        q: "Tại sao phép XOR (`^`) được ưa chuộng nhất trong các vòng lặp giải mã chuỗi của cả JSVM lẫn phần mềm C/C++?",
        options: [
          "Vì chỉ CPU Intel mới chạy được phép XOR",
          "Vì nó có tính chất đối xứng tự nghịch đảo `(P ^ K) ^ K = P`: cùng một hàm vừa dùng để mã hóa vừa dùng để giải mã mà không mất thông tin",
          "Vì kết quả XOR luôn là số chẵn",
          "Vì XOR tự động nén dung lượng chuỗi xuống một nửa"
        ],
        answer: 1,
        explanation: "Với XOR, không cần viết 2 hàm riêng biệt: chỉ cần áp dụng lại đúng luồng khóa `K` lên bản mã là thu về bản rõ ban đầu."
      },
      {
        q: "Biểu thức `((x << 7) | (x >>> 25)) >>> 0` trên số 32-bit thực hiện phép toán gì?",
        options: [
          "Nhân `x` với 25",
          "Xoay trái tròn 32-bit đi 7 vị trí (`ROL32(x, 7)`)",
          "Xóa 7 bit đầu của `x`",
          "Đảo thứ tự Little-Endian sang Big-Endian"
        ],
        answer: 1,
        explanation: "Khi dịch trái `x << 7`, 7 bit cao nhất bị đẩy tràn ra ngoài sẽ được hứng lại bằng `x >>> (32 - 7)` (`x >>> 25`) rồi ghép vào đuôi qua phép OR `|` — đó chính là lệnh `ROL` (Rotate Left) trong Assembly."
      },
      {
        q: "Trong JavaScript, chuỗi `\"\\x52\\x45\"` biểu diễn giá trị gì?",
        options: ["`\"5245\"`", "`\"RE\"`", "`\"x52x45\"`", "Mảng gồm 2 số `[52, 45]`"],
        answer: 1,
        explanation: "`0x52 = 82` là mã ASCII của `'R'`, còn `0x45 = 69` là mã ASCII của `'E'`, nên `\"\\x52\\x45\"` chính là `\"RE\"`."
      },
      {
        q: "Khi nào ta BẮT BUỘC ưu tiên Phân tích tĩnh (hoặc máy ảo cô lập hoàn toàn) thay vì chạy thử trực tiếp trên máy thật?",
        options: [
          "Khi kiểm tra một file thực thi, script hoặc repo không rõ nguồn gốc có nguy cơ chứa mã độc",
          "Khi muốn đo tốc độ khung hình CSS của trang web",
          "Khi đổi màu giao diện trình soạn thảo",
          "Khi kiểm tra chính tả file Markdown"
        ],
        answer: 0,
        explanation: "Chạy mẫu lạ trên máy thật có thể kích hoạt Infostealer đánh cắp cookie/mật khẩu trong vài giây. Phân tích tĩnh đọc byte/code mà không thực thi nên an toàn tuyệt đối."
      }
    ]
  },

  {
    id: 2,
    chapterId: 1,
    level: "Nhập môn → Trung cấp",
    duration: "18 phút",
    title: "Giải phẫu Giao thức Mạng: HTTP/2, WebSocket & Protobuf nhị phân",
    summary:
      "Nhiều ứng dụng và web hiện đại không gửi JSON chữ thường mà gửi mảng byte nhị phân (Protobuf / TLV) qua HTTP hoặc WebSocket. Học cách đọc cấu trúc Varint và Tag-WireType mà không cần file `.proto` gốc.",
    labType: "protobuf_inspector",
    labTitle: "Lab 2: Trình bóc tách gói tin Nhị phân Protobuf (Raw Hex Decoder)",
    labDesc:
      "Nhập hoặc chọn một gói payload Hex thu được từ tab Network để tự động giải mã từng trường `Field Number`, `Wire Type`, số `Varint` và chuỗi UTF-8 ẩn bên trong!",
    theoryHtml: `
      <h3>1. Từ JSON văn bản đến Payload Nhị phân trên Web &amp; App</h3>
      <p>Khi mở tab Network trên nhiều ứng dụng lớn (video, game, chat thời gian thực), bạn sẽ thấy cột Response/Payload không phải JSON <code>{"user_id": 150}</code> mà là chuỗi nhị phân dạng <code>08 96 01 12 05 68 65 6c 6c 6f</code> với header <code>application/x-protobuf</code> hoặc khung nhị phân WebSocket (<code>Binary Frame</code>).</p>
      <p>Định dạng phổ biến nhất là <strong>Protocol Buffers (Protobuf)</strong> của Google hoặc cấu trúc <strong>TLV (Tag - Length - Value)</strong> tự chế.</p>

      <h3>2. Giải mã Protobuf không cần file <code>.proto</code></h3>
      <p>Mỗi trường trong Protobuf bắt đầu bằng 1 byte (hoặc Varint) gọi là <strong>Key (Tag)</strong>, được đóng gói theo công thức cực gọn:</p>
      <div class="code-wrap">
        <div class="code-bar"><span>Công thức tách Tag &amp; Wire Type trong Protobuf</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>const wireType    = tagByte & 0x07; // 3 bit cuối cho biết KIỂU DỮ LIỆU
const fieldNumber = tagByte >>> 3;  // Các bit còn lại cho biết SỐ THỨ TỰ TRƯỜNG (1, 2, 3...)</code></pre>
      </div>

      <table class="data-table">
        <thead>
          <tr><th>Wire Type</th><th>Ý nghĩa</th><th>Cách đọc dữ liệu theo sau</th></tr>
        </thead>
        <tbody>
          <tr><td><code>0</code> (Varint)</td><td><code>int32, int64, uint32, bool, enum</code></td><td>Đọc từng byte: nếu bit cao nhất (MSB <code>&amp; 0x80</code>) bằng <code>1</code> thì còn byte tiếp theo; bằng <code>0</code> là byte cuối của số đó (ghép theo Little-Endian 7-bit).</td></tr>
          <tr><td><code>1</code> (64-bit)</td><td><code>fixed64, double</code></td><td>Đọc cố định đúng 8 byte tiếp theo.</td></tr>
          <tr><td><code>2</code> (Length-delimited)</td><td><code>string, bytes, sub-message</code></td><td>Đọc 1 số Varint làm độ dài <code>L</code>, rồi cắt đúng <code>L</code> byte tiếp theo!</td></tr>
          <tr><td><code>5</code> (32-bit)</td><td><code>fixed32, float</code></td><td>Đọc cố định đúng 4 byte tiếp theo.</td></tr>
        </tbody>
      </table>

      <div class="callout callout-tip">
        <strong>Ví dụ kinh điển:</strong> Giải mã bằng mắt <code>08 96 01</code>:<br/>
        • Byte đầu <code>0x08 = 0b00001_000</code> → <code>wireType = 0</code> (Varint), <code>fieldNumber = 1</code>.<br/>
        • Byte tiếp <code>0x96 = 10010110</code> (MSB=1, giữ 7 bit <code>0010110</code>) và <code>0x01 = 00000001</code> (MSB=0, giữ <code>0000001</code>).<br/>
        • Đảo nhóm 7-bit (Little-Endian): <code>0000001_0010110</code> = <code>128 + 16 + 4 + 2 = 150</code> → Kết quả: <strong>Field #1 = 150</strong>!
      </div>
    `,
    quiz: [
      {
        q: "Trong một gói tin Protobuf, bạn gặp byte mở đầu là `0x12` (`0b00010010`). Số thứ tự trường (`fieldNumber`) và kiểu (`wireType`) của nó là gì?",
        options: [
          "`fieldNumber = 1`, `wireType = 2`",
          "`fieldNumber = 2`, `wireType = 2` (Length-delimited: chuỗi hoặc mảng byte)",
          "`fieldNumber = 12`, `wireType = 0`",
          "`fieldNumber = 3`, `wireType = 5`"
        ],
        answer: 1,
        explanation: "`0x12 & 0x07 = 2` (`wireType = 2`, Length-delimited) và `0x12 >>> 3 = 2` (`fieldNumber = 2`). Bạn sẽ gặp byte `0x12` cực kỳ thường xuyên mỗi khi trường số 2 là chuỗi văn bản!"
      },
      {
        q: "Cơ chế số nguyên độ dài thay đổi **Varint** trong Protobuf dùng bit nào của mỗi byte để báo hiệu 'vẫn còn byte tiếp theo thuộc cùng một con số'?",
        options: [
          "Bit thấp nhất (`byte & 0x01`)",
          "Bit cao nhất — MSB (`byte & 0x80` khác 0 nghĩa là còn byte kế tiếp)",
          "Luôn cố định 4 byte cho mọi số",
          "Dùng ký tự dấu phẩy `,` để ngăn cách"
        ],
        answer: 1,
        explanation: "Trong Varint, mỗi byte dùng 7 bit thấp chứa dữ liệu và bit thứ 8 cao nhất (MSB, `0x80`) làm cờ tiếp tục (continuation bit): `1` = đọc tiếp byte sau, `0` = kết thúc con số."
      },
      {
        q: "Khi bắt lưu lượng mạng của một ứng dụng di động hoặc trình duyệt bằng `mitmproxy` để nghiên cứu giao thức của chính môi trường lab, tại sao HTTPS mặc định không đọc được nội dung bản rõ nếu chưa cài chứng chỉ Root CA vào máy lab?",
        options: [
          "Vì HTTPS đổi cổng 443 sang cổng 22",
          "Vì TLS mã hóa đầu-cuối phiên truyền tải và client kiểm tra chữ ký chứng chỉ máy chủ; nếu không tin cậy Root CA của proxy lab thì bắt tay TLS sẽ bị từ chối",
          "Vì mitmproxy chỉ đọc được giao thức FTP",
          "Vì HTTPS xóa hết header HTTP"
        ],
        answer: 1,
        explanation: "TLS xác thực chuỗi chứng chỉ. Trong môi trường máy ảo lab của bạn, bạn phải cài đặt chứng chỉ CA của mitmproxy vào kho tin cậy của thiết bị lab thì trình duyệt mới chấp nhận kết nối TLS qua proxy kiểm thử."
      },
      {
        q: "Trong cấu trúc gói tin nhị phân dạng **TLV**, ba chữ cái T - L - V viết tắt cho thành phần nào?",
        options: [
          "Time - Location - Version",
          "Tag (Loại trường) - Length (Độ dài byte) - Value (Nội dung dữ liệu)",
          "Token - Login - Verify",
          "Thread - Lock - Variable"
        ],
        answer: 1,
        explanation: "TLV (Tag-Length-Value) là mẫu thiết kế giao thức nhị phân kinh điển nhất: đọc mã loại (Tag), đọc số byte độ dài (Length), rồi cắt đúng bấy nhiêu byte dữ liệu (Value)."
      },
      {
        q: "Trong Chrome DevTools → tab Network, muốn xem các gói tin đẩy hai chiều liên tục theo thời gian thực của kênh WebSocket, bạn bấm vào request có mã trạng thái `101 Switching Protocols` rồi chọn thẻ con nào?",
        options: ["Messages", "Cookies", "Timing", "Security"],
        answer: 0,
        explanation: "Thẻ `Messages` bên trong kết nối WebSocket (`101 Switching Protocols`) hiển thị trực tiếp từng khung dữ liệu gửi đi (mũi tên lên) và nhận về (mũi tên xuống), hỗ trợ xem cả dạng Hex lẫn UTF-8."
      }
    ]
  },

  {
    id: 3,
    chapterId: 1,
    level: "Nhập môn → Trung cấp",
    duration: "17 phút",
    title: "Kiến trúc Bộ nhớ, Con trỏ, Struct & Chuỗi ASCII / UTF-16LE",
    summary:
      "Hiểu cách dữ liệu thật sự nằm trong RAM: sự khác biệt sống còn giữa Stack và Heap, con trỏ (Pointer), căn chỉnh bộ nhớ (Struct Padding) và lý do chuỗi trên Windows hay có các byte `00` xen kẽ.",
    labType: "memory_hex_inspector",
    labTitle: "Lab 3: Trình soi Hex Dump Bộ nhớ (Memory Inspector)",
    labDesc:
      "Click vào từng offset trong vùng nhớ Hex Dump 64 byte để giải nghĩa tức thì vùng đó dưới góc nhìn `uint32 Little-Endian`, `uint64 Pointer`, chuỗi `ASCII` hay chuỗi `UTF-16LE` của Windows!",
    theoryHtml: `
      <h3>1. Bản đồ Bộ nhớ của một Tiến trình (Process Virtual Memory)</h3>
      <p>Khi một chương trình chạy (dù là trình duyệt V8 hay file <code>app.exe</code>), hệ điều hành cấp cho nó một không gian địa chỉ ảo chia thành các vùng rõ rệt:</p>
      <ul>
        <li><strong>Code / Text Segment (<code>.text</code>):</strong> Chứa mã máy thực thi, thường chỉ có quyền Đọc + Thực thi (<code>RX</code>), không cho ghi đè.</li>
        <li><strong>Data / Read-Only Data (<code>.rdata</code>, <code>.data</code>):</strong> Chứa biến toàn cục, chuỗi hằng cố định và bảng hàm hệ thống.</li>
        <li><strong>Stack (Ngăn xếp):</strong> Cấp phát cực nhanh theo cơ chế LIFO (vào sau ra trước), <strong>phát triển từ địa chỉ cao xuống địa chỉ thấp</strong>. Lưu biến cục bộ của hàm, tham số và địa chỉ trả về (Return Address).</li>
        <li><strong>Heap:</strong> Vùng nhớ động kích thước lớn (<code>malloc</code>, <code>new</code>, đối tượng JS, mảng Bytecode lớn), tồn tại cho tới khi được giải phóng hoặc thu gom rác (GC).</li>
      </ul>

      <h3>2. Chuỗi Ký tự trong Bộ nhớ: ASCII/UTF-8 vs UTF-16LE (Wide String)</h3>
      <p>Một bẫy cực hay gặp khi bạn gõ tìm kiếm chuỗi trong file <code>.exe</code> trên Windows:</p>
      <div class="code-wrap">
        <div class="code-bar"><span>So sánh Hex Dump của chuỗi "Admin"</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>// 1. Chuỗi C ASCII / UTF-8 (char*): Kết thúc bằng 1 byte 0x00 (Null-terminated)
41 64 6D 69 6E 00                   -> "Admin" (6 byte)

// 2. Chuỗi Windows Wide String / UTF-16LE (wchar_t*): Mỗi ký tự Latin chiếm 2 byte!
41 00 64 00 6D 00 69 00 6E 00 00 00 -> L"Admin" (12 byte — xen kẽ byte 00!)</code></pre>
      </div>
      <div class="callout callout-warn">
        <strong>Kinh nghiệm xương máu:</strong> Các hàm Windows API hậu tố <code>W</code> (như <code>CreateFileW</code>, <code>WinHttpOpenRequest</code>) luôn dùng chuỗi <strong>UTF-16LE</strong>. Khi quét tìm chuỗi bằng công cụ <code>strings</code> hoặc trong Ghidra/x64dbg, hãy luôn bật tìm <strong>cả ASCII lẫn Unicode (UTF-16)</strong>, nếu không bạn sẽ bỏ sót 70% chuỗi quan trọng!
      </div>

      <h3>3. Con trỏ (Pointer) và Cấu trúc (Struct Offset)</h3>
      <p>Trên hệ thống 64-bit, mọi con trỏ (địa chỉ bộ nhớ) đều rộng <strong>8 byte</strong> (ví dụ <code>0x00007FF6A1B21040</code>). Khi dịch ngược code C++ không có mã nguồn, bạn sẽ không thấy tên trường như <code>user-&gt;age</code> mà thấy truy cập qua <strong>độ lệch byte (Offset)</strong> tính từ địa chỉ gốc của con trỏ: <code>*(int *)(ptr + 0x18)</code> — nghĩa là trường kiểu số nguyên 4 byte nằm cách đầu struct <code>24 byte</code> (<code>0x18</code>).</p>
    `,
    quiz: [
      {
        q: "Trên kiến trúc x86-64, vùng nhớ **Stack (Ngăn xếp)** phát triển theo chiều nào mỗi khi ta đẩy thêm dữ liệu (`PUSH`) hoặc cấp phát biến cục bộ?",
        options: [
          "Từ địa chỉ thấp tăng dần lên địa chỉ cao",
          "Từ địa chỉ cao giảm dần xuống địa chỉ thấp (con trỏ `RSP` bị trừ đi)",
          "Ngẫu nhiên ở bất kỳ trang nhớ trống nào",
          "Chỉ nằm bên trong ổ cứng SSD"
        ],
        answer: 1,
        explanation: "Trên x86/x86-64, Stack mọc ngược xuống dưới: lệnh `PUSH` làm giảm `RSP` đi 8 byte rồi ghi giá trị vào `[RSP]`; đầu hàm thường có `sub rsp, 0x40` để mở rộng khung ngăn xếp cho biến cục bộ."
      },
      {
        q: "Trong Hex Dump của một file `.exe` trên Windows, bạn thấy dãy byte: `54 00 6F 00 6B 00 65 00 6E 00 00 00`. Dãy byte này biểu diễn gì?",
        options: [
          "5 chuỗi rỗng liên tiếp",
          "Chuỗi Wide String (UTF-16LE) `L\"Token\"` kết thúc bằng 2 byte null `00 00`",
          "Một mảng mật mã AES đã nén",
          "Địa chỉ IPv6"
        ],
        answer: 1,
        explanation: "`0x54='T'`, `0x6F='o'`, `0x6B='k'`, `0x65='e'`, `0x6E='n'`. Mỗi ký tự chiếm 2 byte theo chuẩn UTF-16 Little-Endian (`54 00`...) và kết thúc bằng ký tự null 2 byte (`00 00`)."
      },
      {
        q: "Trên tiến trình 64-bit (x86-64), kích thước của một biến con trỏ (`void*`, `char*`) trong bộ nhớ là bao nhiêu byte?",
        options: ["2 byte", "4 byte", "8 byte", "16 byte"],
        answer: 2,
        explanation: "64 bit chia 8 bit/byte = 8 byte (tương ứng kiểu `QWORD` trong Assembly x64)."
      },
      {
        q: "Khi đọc mã giả từ Decompiler thấy biểu thức `*(uint32_t *)(rcx + 0x10) = 200;`, ta suy luận được điều gì về biến `rcx`?",
        options: [
          "`rcx` là một số nguyên bình thường đang được cộng thêm 16",
          "`rcx` là con trỏ trỏ tới một Struct/Object, và câu lệnh đang gán giá trị `200` vào trường 4-byte nằm ở offset `+0x10` (byte thứ 16) của Struct đó",
          "Chương trình bị lỗi tràn bộ nhớ",
          "`rcx` là tên một hàm thư viện"
        ],
        answer: 1,
        explanation: "Cộng một hằng số nhỏ (`+0x08`, `+0x10`, `+0x18`...) vào thanh ghi chứa địa chỉ rồi giải tham chiếu `*(...)` là dấu hiệu kinh điển của truy cập thuộc tính trong `struct` C hoặc `class` C++."
      },
      {
        q: "Quyền truy cập chuẩn mực của phân vùng chứa mã máy (`.text`) trong bộ nhớ của phần mềm an toàn là `RX` (Read + Execute, KHÔNG có Write). Nguyên lý bảo mật này gọi là gì?",
        options: [
          "W^X (Write XOR Execute) / DEP — ngăn kẻ tấn công vừa ghi dữ liệu vừa thực thi dữ liệu đó như mã máy",
          "Auto-Overclocking",
          "Garbage Collection",
          "UTF-8 Normalization"
        ],
        answer: 0,
        explanation: "Nguyên lý `W^X` (hoặc DEP trên Windows) đảm bảo một vùng nhớ không đồng thời vừa cho phép Ghi (`W`) vừa cho phép Thực thi (`X`), trừ khi chương trình chủ động gọi API như `VirtualProtect` (dấu hiệu rất đáng chú ý ở các Packer/JIT)."
      }
    ]
  },

  {
    id: 4,
    chapterId: 1,
    level: "Nhập môn bắt buộc",
    duration: "14 phút",
    title: "Thiết lập Phòng Lab Cô lập (VM Sandbox) & Quy trình Tiếp nhận Mẫu",
    summary:
      "Trước khi phân tích động bất kỳ file `.exe`, `.dll`, script PowerShell hay gói npm lạ nào, bạn phải biết cách dựng lồng kính máy ảo cô lập để không bao giờ tự biến máy cá nhân thành nạn nhân.",
    labType: "sandbox_checklist_sim",
    labTitle: "Lab 4: Thử thách Thẩm định An toàn Phòng Lab trước khi Mở Mẫu",
    labDesc:
      "Đánh giá cấu hình máy ảo phân tích cho 3 tình huống thực tế và phát hiện các lỗ hổng cấu hình nguy hiểm (Shared Folders, Clipboard hai chiều, Bridged Network).",
    theoryHtml: `
      <h3>1. Năm quy tắc sống còn của Môi trường Máy ảo Phân tích (Analysis VM)</h3>
      <p>Khi nghiên cứu phần mềm không rõ nguồn gốc hoặc mẫu mã độc ( bằng VirtualBox, VMware Workstation hoặc QEMU/KVM), một cấu hình sai có thể khiến mã độc lây ngược ra máy thật (Host):</p>
      <ol>
        <li><strong>Tắt hoàn toàn Shared Folders (Thư mục chia sẻ) &amp; Drag-and-Drop / Shared Clipboard chiều Guest → Host:</strong> Ransomware và Worm quét ổ mạng / thư mục mount đầu tiên!</li>
        <li><strong>Cô lập Card mạng (Host-Only hoặc Internal Network):</strong> Không bao giờ để chế độ <code>Bridged</code> nối thẳng vào mạng Wi-Fi gia đình/công ty. Khi cần giả lập Internet để xem mẫu gọi tên miền nào, dùng công cụ mô phỏng mạng nội bộ như <strong>FakeNet-NG</strong> hoặc <strong>INetSim</strong>.</li>
        <li><strong>Luôn chụp Snapshot sạch trước mỗi lần chạy:</strong> Phân tích xong 1 lượt, bấm <em>Revert to Clean Snapshot</em> trong 3 giây để đưa máy ảo về trạng thái tinh khiết 100%.</li>
        <li><strong>Không đăng nhập bất kỳ tài khoản cá nhân nào trong máy ảo Lab:</strong> Trình duyệt trong VM tuyệt đối không đồng bộ Google/Chrome Profile thật của bạn.</li>
        <li><strong>Đổi đuôi file mẫu khi lưu trữ tĩnh:</strong> Đổi <code>sample.exe</code> thành <code>sample.exe.bin</code> hoặc nén zip đặt mật khẩu chuẩn ngành bảo mật là <code>infected</code> để tránh vô tình bấm đúp chuột chạy nhầm!</li>
      </ol>

      <h3>2. Quy trình Triage (Khám nghiệm sơ bộ 5 phút đầu tiên)</h3>
      <div class="flow-diagram">
        <span class="flow-step">1. Tính mã băm SHA-256</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">2. Nhận diện định dạng thật (Magic Bytes)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">3. Đo Entropy &amp; Kiểm tra chữ ký số</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">4. Trích xuất Chuỗi &amp; Bảng Import</span>
      </div>
      <p>Lưu ý cực quan trọng về <strong>Định dạng thật vs Đuôi file giả</strong>: Kẻ phát tán rất hay đặt tên kiểu <code>Bao_gia_2026.pdf.exe</code> (ẩn đuôi <code>.exe</code> trên Windows) hoặc dùng ký tự Unicode đảo chiều chữ (RTLO). Đừng bao giờ tin tên file — hãy luôn nhìn vào <strong>Magic Bytes</strong> đầu file (<code>4D 5A</code> = <code>MZ</code> là Windows PE thực thi; <code>25 50 44 46</code> = <code>%PDF</code> mới thật là PDF; <code>50 4B 03 04</code> = <code>PK..</code> là kho nén ZIP/JAR/APK/DOCX).</p>
    `,
    quiz: [
      {
        q: "Khi cấu hình máy ảo (VMware / VirtualBox) để chạy thử một file `.exe` nghi chứa mã độc, chế độ mạng nào dưới đây là NGUY HIỂM NHẤT cho các thiết bị khác trong cùng mạng Wi-Fi nhà bạn?",
        options: [
          "Disconnected (Ngắt kết nối card mạng ảo)",
          "Internal Network kết hợp FakeNet-NG",
          "Bridged Adapter (Cấp cho máy ảo 1 IP ngang hàng trực tiếp trong mạng LAN thật của bạn)",
          "Host-Only đã chặn tường lửa ra ngoài"
        ],
        answer: 2,
        explanation: "Chế độ Bridged đặt máy ảo vào thẳng mạng LAN nội bộ như một máy thật, tạo điều kiện cho mã độc quét cổng SMB/RDP các máy tính khác trong nhà hoặc liên lạc thẳng với máy chủ C2 của kẻ tấn công."
      },
      {
        q: "Một file được gửi cho bạn tên là `Tai_lieu_hoc.pdf`, nhưng khi mở bằng Hex Editor thấy 2 byte đầu tiên ở offset `0x00` là `4D 5A` (`MZ`). Kết luận chính xác là gì?",
        options: [
          "Đây là file PDF phiên bản mới của Adobe",
          "Đây thực chất là file thực thi Windows PE (`.exe` / `.dll` / `.scr`) được đổi tên giả danh tài liệu PDF",
          "Đây là file ảnh JPEG bị hỏng header",
          "Đây là file nén ZIP"
        ],
        answer: 1,
        explanation: "`4D 5A` (`MZ` — chữ cái đầu tên kiến trúc sư Mark Zbikowski của MS-DOS) là chữ ký Magic Bytes bất di bất dịch của mọi file thực thi Windows PE."
      },
      {
        q: "Tại sao bước đầu tiên của quy trình Triage luôn là tính mã băm **SHA-256** của file mẫu?",
        options: [
          "Để dịch ngược file sang mã nguồn C++",
          "Để làm định danh duy nhất cho mẫu (phục vụ ghi chép báo cáo và tra cứu trên cơ sở dữ liệu tình báo mối đe dọa mà không cần tải cả file nhạy cảm lên mạng)",
          "Để giảm kích thước file mẫu",
          "Để gỡ mật khẩu của file ZIP"
        ],
        answer: 1,
        explanation: "Tra cứu mã băm SHA-256 trên các kho như VirusTotal / MalwareBazaar giúp biết ngay mẫu đã từng được cộng đồng phân tích chưa mà không làm lộ nội dung file riêng tư."
      },
      {
        q: "Công cụ **FakeNet-NG** hoặc **INetSim** chạy bên trong phòng Lab cô lập dùng để làm gì?",
        options: [
          "Tăng tốc độ tải file từ GitHub",
          "Giả lập các dịch vụ DNS, HTTP/HTTPS, SMTP... ngay trong mạng ảo cô lập để đánh lừa mẫu lộ ra tên miền C2 và gói tin gửi đi mà không cần kết nối Internet thật",
          "Tự động cài đặt driver card đồ họa",
          "Biên dịch mã nguồn Rust"
        ],
        answer: 1,
        explanation: "Nhiều mẫu kiểm tra kết nối DNS/HTTP trước khi hoạt động. FakeNet-NG trả lời giả mọi truy vấn DNS và bắt trọn toàn bộ request HTTP/TCP mà không cho bất kỳ gói tin nào lọt ra Internet thật."
      },
      {
        q: "Thói quen đặt mật khẩu chuẩn `infected` cho file `.zip` chứa mẫu mã độc khi lưu trữ hoặc trao đổi giữa các nhà nghiên cứu có mục đích gì?",
        options: [
          "Để bán mật khẩu lấy tiền",
          "Ngăn người nhận bấm đúp chạy nhầm và ngăn trình diệt virus trên máy lưu trữ tự động xóa mất mẫu nghiên cứu",
          "Để tăng tốc độ giải nén",
          "Vì định dạng ZIP bắt buộc phải có mật khẩu"
        ],
        answer: 1,
        explanation: "Mật khẩu quy ước quốc tế `infected` hoạt động như chốt an toàn kép: không ai có thể vô tình chạy nhầm mẫu nếu chưa chủ động giải nén trong máy ảo Lab."
      }
    ]
  },

  /* ===================== CHƯƠNG 2 ===================== */
  {
    id: 5,
    chapterId: 2,
    level: "Trung cấp",
    duration: "18 phút",
    title: "Chrome DevTools Chuyên sâu, Webpack Bundle & Runtime Hooking",
    summary:
      "Đi ngược Call Stack trên ứng dụng Webpack hàng chục nghìn dòng, dùng Logpoint né bẫy đo thời gian `debugger`, sửa code bằng Local Overrides và cài Hook với `Proxy` / `Object.defineProperty`.",
    labType: "devtools_tracer",
    labTitle: "Lab 5: Truy vết Call Stack & Đặt Logpoint Vượt Bẫy Timing",
    labDesc:
      "Lần ngược 4 tầng Call Stack từ điểm gửi `fetch`, phát hiện bẫy `performance.now()` quanh dòng `debugger;` và dùng Logpoint để bắt dữ liệu thật.",
    theoryHtml: `
      <h3>1. Chiến lược Định vị Nhanh trong Webpack / Vite Bundle Khổng lồ</h3>
      <p>Ứng dụng web hiện đại đóng gói hàng trăm module vào các file <code>vendor.[hash].js</code> và <code>app.[hash].js</code>. Để tìm đúng hàm xử lý trong dưới 60 giây:</p>
      <ul>
        <li><strong>Tìm theo Điểm Gửi Mạng (XHR/fetch Breakpoint):</strong> Nhập đường dẫn API (ví dụ <code>/api/v2/</code>) → khi trình duyệt dừng tại hàm gửi, leo ngược bảng <strong>Call Stack</strong> 2–4 bậc là thấy ngay nơi tạo header hoặc mã hóa body.</li>
        <li><strong>Tìm theo Khóa JSON hoặc Header đặc trưng:</strong> Bấm <code>Ctrl + Shift + F</code> (Global Search trên tất cả file JS đã tải) và tìm tên trường đặc biệt như <code>"X-Bogus"</code>, <code>"signature"</code>, <code>"device_id"</code>.</li>
        <li><strong>Nhận diện cấu trúc Webpack Module:</strong> Các hàm thường nằm trong bảng <code>{ 4812: (module, exports, __webpack_require__) =&gt; { ... } }</code>. Khi thấy <code>const n = r(4812)</code>, đó chính là lệnh <code>import</code> module số <code>4812</code>!</li>
      </ul>

      <h3>2. Logpoint + Local Overrides: Bộ đôi Vô hiệu hóa Bẫy Timing</h3>
      <p>Nhiều script chèn <code>debugger;</code> kèm phép đo <code>if (performance.now() - t0 &gt; 100) poisonData();</code>. Nếu bạn dừng tay để soi biến, thời gian trễ vượt 100ms khiến chương trình âm thầm trả ra kết quả sai!</p>
      <p>Giải pháp sạch trong phòng Lab: chuột phải vào dòng <code>debugger;</code> chọn <strong>Never pause here</strong>, rồi đặt <strong>Logpoint</strong> ở dòng ngay sau để in biến ra Console ở tốc độ thực thi tự nhiên (&lt; 1ms), hoặc dùng <strong>Local Overrides</strong> xóa bẫy trên bản sao file local.</p>

      <h3>3. Đặt Bẫy Thuộc tính bằng <code>Object.defineProperty</code></h3>
      <p>Khi bạn biết trang web sẽ gán <code>document.cookie = "..."</code> hoặc gán một thuộc tính <code>headers.sign = "..."</code> nhưng không biết hàm nào gán, hãy cài một <strong>Setter Trap</strong> để bắt quả tang ngay khoảnh khắc giá trị được ghi:</p>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript — Bắt quả tang hàm nào vừa ghi vào thuộc tính đối tượng</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>// Ví dụ trong môi trường nghiên cứu: tự động in Call Stack mỗi khi window._token bị ghi
let _internalVal;
Object.defineProperty(window, "_token", {
  get() { return _internalVal; },
  set(newVal) {
    console.log("[TRAP] Phát hiện ghi _token =", newVal);
    console.trace(); // Chỉ đích danh hàm nào trong bundle vừa tính ra _token!
    _internalVal = newVal;
  }
});</code></pre>
      </div>
    `,
    quiz: [
      {
        q: "Trong một bundle Webpack rút gọn, bạn thấy đoạn `const cryptoMod = __webpack_require__(7391);` (hoặc `const a = n(7391);`). Con số `7391` có ý nghĩa gì?",
        options: [
          "Số cổng mạng TCP mà trang web kết nối tới",
          "ID định danh của module nội bộ trong bảng Webpack — tìm `7391:` trong bundle sẽ dẫn thẳng tới mã nguồn của module đó",
          "Số phiên bản của trình duyệt Chrome",
          "Khóa giải mã XOR cố định"
        ],
        answer: 1,
        explanation: "Webpack đóng gói mỗi file nguồn thành một hàm đánh số ID (hoặc hash ngắn) trong đối tượng modules và nạp chúng thông qua hàm `__webpack_require__(moduleId)`."
      },
      {
        q: "Kỹ thuật dùng `Object.defineProperty` ghi đè hàm `set(val)` kèm `console.trace()` giải quyết bài toán khó nào khi dịch ngược Web?",
        options: [
          "Tìm ra chính xác hàm nào đã tạo và gán giá trị cho một thuộc tính/cookie khi tên thuộc tính bị ghép động nên tìm kiếm chữ (`Ctrl+Shift+F`) không thấy",
          "Tăng dung lượng RAM cho thẻ trình duyệt",
          "Tự động dịch code sang Python",
          "Nén ảnh PNG trên trang web"
        ],
        answer: 0,
        explanation: "Khi kẻ viết code làm rối tên thuộc tính kiểu `obj['si' + 'gn'] = val`, tìm chữ `'sign'` sẽ thất bại. Cài bẫy `set()` trên thuộc tính đó sẽ tự kích hoạt ngay lúc runtime và in toàn bộ Call Stack của thủ phạm."
      },
      {
        q: "Tại sao dùng **Logpoint** thay cho Breakpoint dừng tay lại tránh được bẫy Anti-Debugging đo `performance.now()`?",
        options: [
          "Vì Logpoint tự động chỉnh đồng hồ hệ thống lùi lại 10 năm",
          "Vì Logpoint chỉ đánh giá biểu thức và đẩy ra Console mà không treo luồng JS chờ người dùng bấm F8, nên độ trễ chỉ vài phần nghìn giây",
          "Vì Logpoint tắt hoàn toàn engine V8",
          "Vì Logpoint xóa hàm `performance.now`"
        ],
        answer: 1,
        explanation: "Bẫy đo thời gian dựa vào việc con người dừng ở Breakpoint sẽ mất hàng trăm mili-giây đến vài giây. Logpoint chạy tự động ở tốc độ máy nên không vượt ngưỡng cảnh báo."
      },
      {
        q: "Để sửa trực tiếp một file JS của trang web trên Chrome DevTools và giữ nguyên bản sửa đó qua nhiều lần F5 tải lại trang, bạn bật tính năng nào?",
        options: ["Sources → Overrides (Local Overrides)", "Application → Clear Storage", "Performance → Flame Chart", "Elements → Computed"],
        answer: 0,
        explanation: "Local Overrides ánh xạ URL tài nguyên trên mạng vào thư mục trên ổ đĩa của bạn và ưu tiên nạp bản đã sửa ở các lần tải trang sau."
      },
      {
        q: "Trong Chrome DevTools, phím tắt `Ctrl + Shift + F` (trên Windows) dùng để làm gì?",
        options: [
          "Đóng toàn bộ cửa sổ Chrome",
          "Tìm kiếm chuỗi hoặc Regex xuyên suốt tất cả các file JS, HTML, CSS đã tải của trang hiện tại",
          "Bật chế độ toàn màn hình cho video",
          "Xóa lịch sử duyệt web"
        ],
        answer: 1,
        explanation: "Global Search (`Ctrl + Shift + F`) tìm trên toàn bộ các script đã nạp, cực kỳ lợi hại để định vị nhanh hằng số hoặc tên trường API."
      }
    ]
  },

  {
    id: 6,
    chapterId: 2,
    level: "Trung cấp",
    duration: "20 phút",
    title: "Giải phẫu 4 Kỹ thuật Làm rối mã JS (Obfuscation Patterns)",
    summary:
      "Đọc vị ngay lập tức 4 mẫu làm rối phổ biến nhất: String Array + IIFE Rotation, Biểu thức ép kiểu dị biệt (`!![]`, `![]`), Opaque Predicates và Control-Flow Flattening (`while-switch`).",
    labType: "cff_unflattener",
    labTitle: "Lab 6: Gỡ phẳng luồng Control-Flow Flattening (`while-switch`)",
    labDesc:
      "Chạy từng bước qua mảng điều phối `seq[ptr++]` để gom các nhánh `case` bị xé lẻ về lại đúng một hàm JavaScript tuần tự sạch sẽ.",
    theoryHtml: `
      <h3>1. String Array &amp; Vòng xoay chỉ số (Index Rotation)</h3>
      <p>Các công cụ như <code>javascript-obfuscator</code> rút toàn bộ chuỗi ra một mảng lớn ở đầu file, xáo trộn vị trí, rồi đặt một hàm IIFE tự xoay mảng lại đúng vị trí lúc trang mới nạp:</p>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript — String Array + IIFE Rotation</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>const _0x19a = ["charCodeAt", "secret_salt", "log", "split"];
(function (arr, n) {
  while (--n) arr.push(arr.shift()); // Đẩy phần tử đầu xuống cuối (n - 1) lần
})(_0x19a, 3);
// Sau khi xoay 2 lần: ["log", "split", "charCodeAt", "secret_salt"]
const _0xget = (i) => _0x19a[i - 0x100];
console[_0xget(0x100)](_0xget(0x103)); // Tương đương: console["log"]("secret_salt")</code></pre>
      </div>

      <h3>2. Biểu thức Hằng rối &amp; Ép kiểu JS (JSFuck / Unary Tricks)</h3>
      <ul>
        <li><code>![]</code> → <code>false</code> · <code>!![]</code> hoặc <code>!0</code> → <code>true</code> · <code>+[]</code> → <code>0</code> · <code>+!+[]</code> → <code>1</code>.</li>
        <li>Số đơn giản <code>4</code> bị tách thành phép tính số học bù trừ kiểu <code>(-0x13a4 + 0x912 * 0x2 + 0x184)</code>.</li>
        <li>Hàm đối tượng giải điều phối (Dispatcher Object): gom các toán tử <code>a + b</code>, <code>a === b</code> vào các phương thức <code>_0xobj["kLm"](a, b)</code> để giấu toán tử thật.</li>
      </ul>

      <h3>3. Làm phẳng Luồng điều khiển (Control-Flow Flattening) &amp; Dead Code</h3>
      <p>Thay vì viết 5 dòng code nối tiếp nhau, trình làm rối nhét từng dòng vào một nhánh <code>case</code> của khối <code>switch</code> nằm trong vòng lặp <code>while (true)</code>, điều khiển bằng chuỗi thứ tự như <code>"3|0|4|1|2".split("|")</code>. Ngoài ra nó chèn thêm các nhánh <strong>Opaque Predicate</strong> (điều kiện luôn sai như <code>if ("xYz" === "aBc")</code>) chứa code giả để làm lạc hướng người đọc.</p>
    `,
    quiz: [
      {
        q: "Giá trị của biểu thức JavaScript `(!![] + !![] + ![])` là bao nhiêu?",
        options: ["`true`", "`2`", "`0`", "`\"truetruefalse\"`"],
        answer: 1,
        explanation: "`!![]` là `true`, `![]` là `false`. Khi dùng toán tử cộng `+` giữa các giá trị boolean, JS ép kiểu `true -> 1` và `false -> 0`, nên `1 + 1 + 0 = 2`."
      },
      {
        q: "Điều gì xảy ra nếu bạn cố gắng thay thế các lời gọi `_0xget(0x102)` bằng phần tử trong mảng `_0x19a` nhưng QUÊN chạy hàm IIFE xoay mảng ở đầu file?",
        options: [
          "Code vẫn đúng hoàn toàn",
          "Mọi chỉ số mảng đều bị lệch đi N vị trí nên các chuỗi điền vào code bị tráo sai lung tung",
          "Trình duyệt tự động xoay giúp",
          "Mảng tự biến thành chuỗi rỗng"
        ],
        answer: 1,
        explanation: "Hàm IIFE xoay mảng là lớp bẫy chống tra cứu tĩnh bằng mắt: phải thực hiện bước xoay mảng trước rồi mới ánh xạ chỉ số."
      },
      {
        q: "Trong kỹ thuật làm rối của `javascript-obfuscator`, một đối tượng dạng `const _0xop = { 'aBc': function(x, y) { return x ^ y; }, 'dEf': 'hello' };` được gọi là gì?",
        options: [
          "Control-Flow Storage / Proxy Functions (Đối tượng bọc toán tử & hằng số)",
          "WebAssembly Memory Table",
          "DOM Shadow Root",
          "Service Worker Cache"
        ],
        answer: 0,
        explanation: "Gói toán tử `x ^ y` hoặc lời gọi hàm `fn(a)` vào các phương thức tên ngẫu nhiên của một object nhằm che giấu cấu trúc phép toán thật khi nhìn lướt qua."
      },
      {
        q: "Mục đích chính của kỹ thuật **Control-Flow Flattening** (`while + switch`) là gì?",
        options: [
          "Giúp vòng lặp chạy nhanh gấp đôi trên trình duyệt di động",
          "Phá vỡ cấu trúc thứ tự trên-xuống tự nhiên của các câu lệnh, biến mọi khối lệnh thành ngang hàng để che giấu luồng logic thật",
          "Giảm dung lượng file JS",
          "Tự động bắt lỗi ngoại lệ `try/catch`"
        ],
        answer: 1,
        explanation: "Khi mọi bước đều nằm ngang hàng trong một `switch` lớn, đồ thị luồng điều khiển (CFG) bị bẹt ra thành hình ngôi sao quanh nút Dispatcher, rất khó đọc bằng mắt nếu chưa gỡ phẳng."
      },
      {
        q: "Nhánh lệnh `if (('a' + 'b') !== 'ab') { wipeData(); }` là ví dụ của kỹ thuật nào?",
        options: [
          "Opaque Predicate kết hợp Dead-Code Injection (điều kiện luôn `false`, nhánh bên trong không bao giờ chạy)",
          "Buffer Overflow",
          "Race Condition",
          "JIT Compilation"
        ],
        answer: 0,
        explanation: "`'a' + 'b'` luôn bằng `'ab'`, nên điều kiện `!==` chắc chắn 100% là `false`. Hàm `wipeData()` chỉ là code bù nhìn gài vào để dọa hoặc làm tốn thời gian người phân tích."
      }
    ]
  },

  {
    id: 7,
    chapterId: 2,
    level: "Trung cấp → Nâng cao",
    duration: "22 phút",
    title: "Cây cú pháp AST & Viết Tool Giải rối Tự động với Babel",
    summary:
      "Dùng code để thắng code: làm chủ `@babel/parser`, `@babel/traverse`, `@babel/types` và `@babel/generator` để tự động tính hằng số, giải String Array và cắt bỏ Dead-Code.",
    labType: "babel_ast_sim",
    labTitle: "Lab 7: Pipeline 4 Bước Giải rối Tự động với Babel AST",
    labDesc:
      "Chạy tuần tự 4 Pass biến đổi cây AST (Giải Hex Literal → Constant Folding → Inline String Array → Xóa Dead-Code) để biến hàm rối rắm thành 3 dòng code sáng sủa.",
    theoryHtml: `
      <h3>1. Kiến trúc 3 Giai đoạn của một Babel Deobfuscator</h3>
      <div class="flow-diagram">
        <span class="flow-step">1. @babel/parser (Code → AST)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">2. @babel/traverse (Biến đổi Node)</span>
        <span class="flow-arrow">→</span>
        <span class="flow-step">3. @babel/generator (AST → Code sạch)</span>
      </div>
      <p>Khác với Regex dễ vỡ khi gặp ngoặc lồng nhau, cây <strong>AST</strong> hiểu rõ từng nút ngữ pháp (<code>BinaryExpression</code>, <code>CallExpression</code>, <code>IfStatement</code>, <code>MemberExpression</code>) cũng như phạm vi biến (<code>scope.getBinding(name)</code>).</p>

      <h3>2. Ba mẫu Visitor "ăn tiền" nhất khi viết Tool Gỡ rối</h3>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript — Mẫu Visitor thực chiến trong Node.js</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>traverse(ast, {
  // MẪU 1: Constant Folding ở hook exit() (thu gọn từ lá lên gốc)
  "BinaryExpression|UnaryExpression|LogicalExpression": {
    exit(path) {
      const res = path.evaluate();
      if (res.confident && ["number", "string", "boolean"].includes(typeof res.value)) {
        path.replaceWith(t.valueToNode(res.value));
      }
    }
  },

  // MẪU 2: Chuyển obj["prop"] về obj.prop cho dễ đọc
  MemberExpression(path) {
    if (path.node.computed && t.isStringLiteral(path.node.property)) {
      const name = path.node.property.value;
      if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name)) {
        path.node.property = t.identifier(name);
        path.node.computed = false;
      }
    }
  },

  // MẪU 3: Kiểm tra biến có thực sự bất biến (constant) qua Scope Binding trước khi thay thế
  Identifier(path) {
    const binding = path.scope.getBinding(path.node.name);
    if (binding && binding.constant && t.isNumericLiteral(binding.path.node.init)) {
      // Chỉ thay thế khi biến không bao giờ bị gán lại ở chỗ khác!
    }
  }
});</code></pre>
      </div>

      <div class="callout callout-tip">
        <strong>Sức mạnh của <code>path.scope.getBinding(name)</code>:</strong> Babel tự động theo dõi xem một biến hay hàm được gán mấy lần (<code>binding.constant</code>) và được gọi ở những đâu (<code>binding.referencePaths</code>). Nếu <code>binding.references === 0</code> (biến/hàm rác không ai gọi), bạn có thể xóa sạch nó bằng <code>binding.path.remove()</code>!
      </div>
    `,
    quiz: [
      {
        q: "Trong `@babel/traverse`, thuộc tính `binding.constant` lấy từ `path.scope.getBinding('x')` bằng `true` khi nào?",
        options: [
          "Chỉ khi biến được đặt tên in hoa `X`",
          "Khi biến `x` chỉ được khởi tạo một lần duy nhất và không bị gán lại (`x = ...`, `x++`) ở bất kỳ đâu trong phạm vi của nó",
          "Khi biến `x` là một hàm `async`",
          "Khi biến `x` nằm ở dòng đầu tiên của file"
        ],
        answer: 1,
        explanation: "`binding.constant === true` đảm bảo an toàn tuyệt đối khi bạn muốn propagate (thay thế giá trị khởi tạo) của biến đó xuống các chỗ sử dụng mà không sợ nó đã bị đổi giá trị giữa chừng."
      },
      {
        q: "Tại sao khi đổi `obj[\"prop\"]` sang `obj.prop` trong Visitor `MemberExpression`, ta phải kiểm tra Regex `/^[a-zA-Z_$][a-zA-Z0-9_$]*$/` trên tên thuộc tính?",
        options: [
          "Vì nếu tên thuộc tính chứa dấu gạch ngang hay khoảng trắng (như `obj[\"content-type\"]` hoặc `obj[\"0abc\"]`), đổi sang `obj.content-type` sẽ gây lỗi cú pháp JavaScript!",
          "Để tăng tốc độ mạng",
          "Vì Babel chỉ hỗ trợ chữ cái thường",
          "Để mã hóa tên thuộc tính"
        ],
        answer: 0,
        explanation: "Chỉ các chuỗi là định danh JS hợp lệ (Identifier) mới dùng được cú pháp dấu chấm `obj.prop`; các chuỗi như `\"x-token\"` bắt buộc phải giữ nguyên ngoặc vuông `obj[\"x-token\"]`."
      },
      {
        q: "Với biểu thức `(10 + 20) * (3 + 4)`, việc đặt logic `path.evaluate()` trong `exit(path)` của `BinaryExpression` giúp đạt điều gì?",
        options: [
          "Thu gọn hoàn chỉnh cả biểu thức thành `NumericLiteral(210)` chỉ trong một lượt duyệt cây duy nhất",
          "Chỉ thu gọn được `10 + 20` rồi dừng lại",
          "Bỏ qua phép nhân `*`",
          "Biến phép cộng thành nối chuỗi"
        ],
        answer: 0,
        explanation: "Ở chiều rút lên (`exit`), `10 + 20` đã hóa thành `30`, `3 + 4` hóa thành `7`, nên khi `exit` chạy tới nút cha `*`, cả hai nhánh con đều đã là hằng số và gộp ngay thành `210`."
      },
      {
        q: "Hàm tiện ích `t.valueToNode(val)` của `@babel/types` hữu ích ở điểm nào khi thay thế Node?",
        options: [
          "Nó tự động tạo đúng loại AST Node tương ứng với giá trị JS (số âm `-5` → `UnaryExpression('-', NumericLiteral(5))`, chuỗi → `StringLiteral`, mảng → `ArrayExpression`)",
          "Nó tải thêm thư viện từ Internet",
          "Nó chụp ảnh cây AST ra file PDF",
          "Nó chạy code trên trình duyệt ngầm"
        ],
        answer: 0,
        explanation: "Trong chuẩn Babel AST, số âm `-5` không phải `NumericLiteral(-5)` mà là `UnaryExpression('-', NumericLiteral(5))`. Dùng `t.valueToNode(val)` xử lý chuẩn xác mọi trường hợp đó tự động."
      },
      {
        q: "Để in lại các chuỗi kiểu `\"\\x6c\\x6f\\x67\"` hay tiếng Việt Unicode thoát `\"\\u0041\"` thành chữ đọc được bình thường ở bước xuất code, ta truyền cấu hình nào cho `@babel/generator`?",
        options: [
          "`generate(ast, { minified: true })`",
          "`generate(ast, { jsescOption: { minimal: true } })`",
          "`generate(ast, { comments: false })`",
          "`generate(ast, { sourceMaps: true })`"
        ],
        answer: 1,
        explanation: "`jsescOption: { minimal: true }` bảo bộ sinh mã chỉ escape những ký tự bắt buộc phải escape, nhờ đó bung toàn bộ `\\xNN` và `\\uNNNN` về ký tự rõ nghĩa."
      }
    ]
  },

  {
    id: 8,
    chapterId: 2,
    level: "Nâng cao (Trọng tâm Web)",
    duration: "25 phút",
    title: "Kiến trúc Máy ảo JavaScript (JSVM) & Xây dựng Disassembler",
    summary:
      "Mổ xẻ kỹ thuật bảo vệ đỉnh cao trên Web (như các máy ảo 70+ opcodes): phân biệt Stack VM và Register VM, lập bảng ánh xạ Opcode, viết Disassembler và ghi vết thực thi (VM Tracing).",
    labType: "jsvm_debugger",
    labTitle: "Lab 8: Trình chạy từng lệnh (Step Debugger) & Disassembler cho Stack JSVM",
    labDesc:
      "Nạp 3 chương trình Bytecode (tính chữ ký, rẽ nhánh `JZ`, vòng lặp `JNZ`), bấm chạy từng lệnh và quan sát trực tiếp `IP`, `Stack`, `Registers` cùng bản dịch ngược Assembly.",
    theoryHtml: `
      <h3>1. Tại sao JSVM là "Trùm cuối" của Bảo vệ Mã nguồn JavaScript?</h3>
      <p>Với code JS làm rối thông thường, cây AST vẫn giữ nguyên cấu trúc các câu lệnh JS. Nhưng với <strong>JSVM (Code Virtualization)</strong>, nhà phát triển dùng một trình biên dịch riêng biến hàm JS thành mảng số <strong>Bytecode</strong>. Trình duyệt chỉ nhận được mảng số đó kèm một trình thông dịch (<strong>VM Interpreter</strong>). Babel AST lúc này chỉ nhìn thấy vỏ máy ảo chứ không thấy thuật toán gốc bên trong Bytecode!</p>

      <h3>2. Hai kiến trúc JSVM ngoài thực tế: Stack VM vs Register VM</h3>
      <table class="data-table">
        <thead>
          <tr><th>Đặc điểm</th><th>Stack-based JSVM (Phổ biến nhất)</th><th>Register-based JSVM</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Cách truyền toán hạng</strong></td>
            <td>Đẩy lên ngăn xếp <code>stack.push(x)</code>, lệnh toán học tự lấy 2 đỉnh <code>stack.pop()</code>.</td>
            <td>Chỉ định thẳng chỉ số thanh ghi trong lệnh: <code>regs[dst] = regs[src1] ^ regs[src2]</code>.</td>
          </tr>
          <tr>
            <td><strong>Kích thước từng lệnh</strong></td>
            <td>Rất ngắn gọn (nhiều lệnh chỉ tốn 1 byte opcode như <code>ADD</code>, <code>XOR</code>), nhưng cần nhiều lệnh <code>PUSH/POP</code>.</td>
            <td>Mỗi lệnh dài hơn (3–4 byte: <code>[opcode, dst, r1, r2]</code>), nhưng tổng số lệnh ít hơn.</td>
          </tr>
          <tr>
            <td><strong>Ví dụ thực tế</strong></td>
            <td>Các JSVM ~60–90 opcodes trên hệ thống chống bot Web, JVM, Python bytecode, WASM.</td>
            <td>Lua 5+ VM, Dalvik Bytecode (Android DEX), V8 Ignition.</td>
          </tr>
        </tbody>
      </table>

      <h3>3. Chiến thuật 4 Bước Hạ gục bất kỳ JSVM nào</h3>
      <ol>
        <li><strong>Giải nén Bytecode đầu vào:</strong> Mảng Bytecode thường được giấu trong một chuỗi Custom Base64 + nén/XOR nhẹ ở đầu script. Bắt mảng số đã giải nén ngay trước khi bước vào vòng lặp <code>while (ip &lt; code.length)</code>.</li>
        <li><strong>Xác định Bảng Opcode &amp; Độ dài Toán hạng:</strong> Đọc khối <code>switch (opcode)</code> (hoặc mảng hàm <code>handlers[opcode]</code>). Ghi chú cực kỳ cẩn thận mỗi opcode đọc thêm bao nhiêu phần tử từ <code>code[ip++]</code>.</li>
        <li><strong>Viết Disassembler tĩnh:</strong> In mảng số thành văn bản lệnh có đánh địa chỉ (<code>0012: JNZ addr_0008</code>) để nhìn ra cấu trúc vòng lặp và rẽ nhánh.</li>
        <li><strong>Ghi vết Động (Execution Trace + Taint Tracking):</strong> Chèn Logpoint tại đầu vòng lặp máy ảo để ghi lại mọi phép toán tác động lên dữ liệu đầu vào (ví dụ chuỗi URL, timestamp, userAgent). Từ log vết này, bạn khôi phục được công thức toán học gốc mà không bị lạc trong hàng vạn lệnh phụ!</li>
      </ol>
    `,
    quiz: [
      {
        q: "Sự khác biệt cốt lõi giữa một **Stack-based VM** và một **Register-based VM** nằm ở đâu?",
        options: [
          "Stack VM chỉ chạy trên Windows còn Register VM chỉ chạy trên Linux",
          "Stack VM lấy toán hạng ngầm định từ đỉnh ngăn xếp (`push`/`pop`), còn Register VM mã hóa trực tiếp chỉ số các thanh ghi nguồn/đích ngay trong toán hạng của lệnh",
          "Register VM không có con trỏ lệnh `IP`",
          "Stack VM không thực hiện được phép nhân"
        ],
        answer: 1,
        explanation: "Trong Stack VM, lệnh `ADD` không cần tham số vì nó mặc định `pop` 2 phần tử trên đỉnh Stack. Trong Register VM, lệnh `ADD r0, r1, r2` chỉ rõ lấy `r1 + r2` cất vào `r0`."
      },
      {
        q: "Khi viết Disassembler cho một JSVM có độ dài lệnh biến thiên, điều gì xảy ra nếu opcode `0x24` thực tế đọc 2 toán hạng (`ip += 2`) nhưng trong Disassembler bạn chỉ tăng `ip += 1`?",
        options: [
          "Chỉ riêng dòng lệnh `0x24` bị thiếu 1 tham số, các dòng sau vẫn đúng bình thường",
          "Toàn bộ các lệnh phía sau điểm đó bị trượt lệch địa chỉ (desynchronization), khiến toán hạng thứ 2 bị đọc nhầm thành opcode mới và làm hỏng cả bản dịch ngược",
          "Trình duyệt tự sửa lại `ip`",
          "Mảng Bytecode tự xóa về rỗng"
        ],
        answer: 1,
        explanation: "Đếm chuẩn xác số byte toán hạng (instruction length) của từng opcode là nguyên tắc sống còn số 1 khi viết bất kỳ trình Disassembler nào."
      },
      {
        q: "Trong một JSVM thực tế, làm thế nào nhà phát triển hay gây khó dễ để hai phiên bản script cập nhật cách nhau 1 tuần không dùng chung lại ngay bảng số Opcode cũ được?",
        options: [
          "Đổi sang ngôn ngữ PHP",
          "Hoán vị ngẫu nhiên bảng mã số Opcode (Opcode Shuffling) ở mỗi bản build — logic 77 hàm xử lý vẫn giữ nguyên nhưng số ID `case` của `ADD`, `XOR`, `JMP` bị tráo đổi",
          "Tắt HTTPS của trang web",
          "Xóa hết thẻ HTML"
        ],
        answer: 1,
        explanation: "Opcode Shuffling ở mỗi lần build là kỹ thuật rất phổ biến. Để đối phó, dân RE viết script Babel AST tự động nhận diện hình dáng thân từng `case` (ví dụ `case` nào có `a ^ b` thì gán nhãn `XOR`) thay vì gõ cứng số ID bằng tay!"
      },
      {
        q: "Khi phân tích JSVM qua **Execution Trace Log** (nhật ký chạy lệnh), dấu hiệu nào giúp bạn phát hiện nhanh vị trí máy ảo đang lấy thông tin môi trường trình duyệt (Fingerprinting)?",
        options: [
          "Các lệnh gọi truy cập thuộc tính trên `window`, `navigator` (`userAgent`, `webdriver`, `plugins`), `screen`, `HTMLCanvasElement` xuất hiện trong log",
          "Các lệnh cộng hai số `1 + 1`",
          "Lệnh dừng hàm `RET`",
          "Các lệnh nhảy không điều kiện `JMP`"
        ],
        answer: 0,
        explanation: "Mọi JSVM trên trình duyệt đều phải có một vài opcode cầu nối để đọc thuộc tính JS bên ngoài (`GET_PROP`, `CALL_METHOD`). Chỉ cần lọc log trên các opcode cầu nối này là thấy toàn bộ danh sách thông số trình duyệt mà VM thu thập!"
      },
      {
        q: "Trong Phòng Lab 8 (Chương trình 3 tính tổng `4 + 3 + 2 + 1`), cặp lệnh nào tạo nên cấu trúc **vòng lặp** trong Bytecode?",
        options: [
          "`PUSH_IMM` và `RET`",
          "Giảm biến đếm (`DEC`) kết hợp lệnh nhảy có điều kiện ngược về địa chỉ đầu vòng lặp (`JNZ addr_0008`)",
          "Hai lệnh `MUL` liên tiếp",
          "`STORE_REG` ở địa chỉ 0"
        ],
        answer: 1,
        explanation: "Ở mức mã máy / Bytecode không có từ khóa `for` hay `while`: mọi vòng lặp đều được biểu diễn bằng một lệnh nhảy có điều kiện (`JNZ` / `JG` / `JL`) trỏ ngược `IP` về một địa chỉ nhỏ hơn phía trên!"
      }
    ]
  },

  {
    id: 9,
    chapterId: 2,
    level: "Nâng cao",
    duration: "21 phút",
    title: "Dịch ngược WebAssembly (`.wasm`) trong Ứng dụng Web",
    summary:
      "Khi thuật toán ký hoặc giải mã trên Web được viết bằng C/Rust rồi biên dịch sang `.wasm`: hiểu định dạng nhị phân `\\0asm`, Linear Memory, đọc mã `.wat` và dùng `wasm2c` / Ghidra.",
    labType: "wasm_simulator",
    labTitle: "Lab 9: Mô phỏng Máy Ngăn xếp WebAssembly (`.wat`) & Linear Memory",
    labDesc:
      "Chạy thử một hàm băm WebAssembly viết ở định dạng chuẩn `.wat` (`local.get`, `i32.load8_u`, `i32.xor`, `i32.mul`), thử đổi chuỗi đầu vào trong Linear Memory và xem giá trị trả về.",
    theoryHtml: `
      <h3>1. Nhận diện &amp; Kiến trúc của WebAssembly (<code>.wasm</code>)</h3>
      <p>Ngày càng nhiều trang web biên dịch phần tính toán mật mã từ C/C++/Rust sang <strong>WebAssembly</strong>. Một file hoặc buffer <code>.wasm</code> luôn bắt đầu bằng 8 byte cố định:</p>
      <ul>
        <li>4 byte Magic: <code>00 61 73 6D</code> (tương ứng chuỗi ASCII <code>\0asm</code>).</li>
        <li>4 byte Version: <code>01 00 00 00</code> (phiên bản 1, Little-Endian).</li>
      </ul>
      <p>Khác với Assembly x86-64 dùng thanh ghi, <strong>WASM là một Stack Machine có kiểu tĩnh</strong> (4 kiểu số cơ bản: <code>i32</code>, <code>i64</code>, <code>f32</code>, <code>f64</code>) và trao đổi chuỗi/mảng byte với JavaScript thông qua một mảng phẳng duy nhất gọi là <strong>Linear Memory</strong> (<code>WebAssembly.Memory</code> — thực chất là một <code>ArrayBuffer</code> chia sẻ giữa JS và WASM!).</p>

      <h3>2. Giao tiếp giữa JavaScript và WASM diễn ra như thế nào?</h3>
      <div class="code-wrap">
        <div class="code-bar"><span>javascript — Mô hình truyền chuỗi từ JS vào hàm WASM</span><button class="copy-btn" type="button">Copy</button></div>
        <pre><code>// WASM chỉ nhận tham số là SỐ (con trỏ offset + độ dài), không nhận trực tiếp chuỗi JS!
const memBytes = new Uint8Array(wasmInstance.exports.memory.buffer);
const encoded  = new TextEncoder().encode("payload_can_ky");

const ptr = wasmInstance.exports.alloc(encoded.length); // 1. Xin địa chỉ offset trong Linear Memory
memBytes.set(encoded, ptr);                             // 2. Chép mảng byte chuỗi vào RAM của WASM
const outPtr = wasmInstance.exports.sign(ptr, encoded.length); // 3. Gọi hàm WASM với (offset, len)</code></pre>
      </div>

      <h3>3. Bộ công cụ Dịch ngược <code>.wasm</code> hiệu quả nhất</h3>
      <ol>
        <li><strong>Chrome DevTools trực tiếp:</strong> Chrome tự động dịch ngược <code>.wasm</code> sang định dạng chữ <strong>WAT (WebAssembly Text Format)</strong> ngay trong tab Sources — bạn có thể đặt Breakpoint trên từng dòng <code>i32.xor</code> và soi <code>$memory</code>!</li>
        <li><strong>Bộ công cụ WABT (WebAssembly Binary Toolkit):</strong>
          <ul>
            <li><code>wasm2wat module.wasm -o module.wat</code>: Chuyển sang mã lệnh ngăn xếp WAT.</li>
            <li><code>wasm-decompile module.wasm -o module.dcmp</code>: Nâng lên cú pháp giả C dễ đọc hơn nhiều.</li>
            <li><strong>Mẹo siêu cấp (<code>wasm2c</code> → GCC → IDA/Ghidra):</strong> Dùng <code>wasm2c</code> biến file <code>.wasm</code> thành code C rồi biên dịch ra file <code>.o</code> hoặc nạp thẳng vào <strong>Ghidra</strong> (có plugin WASM) để tận dụng bộ Decompiler cực mạnh của Ghidra!</li>
          </ul>
        </li>
      </ol>
    `,
    quiz: [
      {
        q: "Khi kiểm tra một mảng `Uint8Array` được giải mã trong JS, thấy 4 byte đầu tiên là `00 61 73 6D`, bạn biết ngay mảng byte đó là gì?",
        options: [
          "Một file ảnh GIF",
          "Một module nhị phân WebAssembly (`.wasm` — magic `\\0asm`)",
          "Một file thực thi Windows `.exe`",
          "Một gói tin nén Gzip"
        ],
        answer: 1,
        explanation: "`0x00, 0x61 ('a'), 0x73 ('s'), 0x6D ('m')` là 4 byte chữ ký định danh chuẩn của mọi module WebAssembly nhị phân."
      },
      {
        q: "Vì các hàm xuất (`exports`) cơ bản của WebAssembly chỉ nhận và trả về các kiểu số (`i32`, `i64`, `f32`, `f64`), làm thế nào JavaScript truyền một chuỗi văn bản dài 100 byte vào cho hàm WASM xử lý?",
        options: [
          "Truyền từng ký tự qua 100 tham số hàm riêng lẻ",
          "Ghi mảng byte UTF-8 của chuỗi vào `WebAssembly.Memory` (Linear Memory) tại một vị trí `ptr`, rồi truyền cặp số nguyên `(ptr, length)` vào hàm WASM",
          "Lưu chuỗi vào `localStorage` để WASM tự đọc trực tiếp",
          "WASM hoàn toàn không thể xử lý dữ liệu chuỗi"
        ],
        answer: 1,
        explanation: "JS và WASM dùng chung `exports.memory.buffer`. JS chép byte chuỗi vào offset `ptr` trong buffer đó rồi truyền số nguyên `ptr` (con trỏ) và `len` sang hàm WASM."
      },
      {
        q: "Trong định dạng văn bản WAT của WebAssembly, chuỗi 3 lệnh `local.get $a`, `i32.const 0x5A`, `i32.xor` thực hiện việc gì trên ngăn xếp WASM?",
        options: [
          "Gán hằng số `0x5A` đè lên biến `$a`",
          "Đẩy giá trị biến `$a` lên stack, đẩy `0x5A` lên stack, rồi lấy cả hai ra tính `$a ^ 0x5A` và đẩy kết quả trở lại đỉnh stack",
          "Nhảy tới địa chỉ `0x5A`",
          "Đọc 1 byte ở địa chỉ `0x5A` trong Linear Memory"
        ],
        answer: 1,
        explanation: "WASM là máy ngăn xếp (Stack Machine): hai lệnh đầu đẩy 2 toán hạng `i32` lên stack, lệnh `i32.xor` tiêu thụ 2 phần tử đó và trả kết quả XOR về lại đỉnh stack."
      },
      {
        q: "Công cụ dòng lệnh nào trong bộ **WABT** giúp biến một module `.wasm` thành mã nguồn C chuẩn để có thể biên dịch lại hoặc đưa vào IDA/Ghidra phân tích?",
        options: ["`wasm2c`", "`npm audit`", "`javac`", "`objdump`"],
        answer: 0,
        explanation: "`wasm2c` dịch toàn bộ module WebAssembly sang file `.c` và `.h` tương đương về mặt ngữ nghĩa — đây là kỹ thuật rất được ưa chuộng khi cần dùng bộ tối ưu hóa và Decompiler C/C++ để rút gọn logic rối trong WASM."
      },
      {
        q: "Mục `imports` của một module WebAssembly mang lại manh mối quý giá gì cho người dịch ngược?",
        options: [
          "Cho biết chính xác mọi hàm bên ngoài trình duyệt/JS mà module WASM phải gọi ra (ví dụ hàm lấy thời gian `Date.now`, đọc DOM, hay ghi mạng), vì bản thân WASM cô lập không tự gọi Web API trực tiếp được",
          "Cho biết tên thật của lập trình viên viết code",
          "Chứa mật khẩu quản trị máy chủ",
          "Chứa toàn bộ file CSS của trang web"
        ],
        answer: 0,
        explanation: "WASM chạy trong sandbox thuần tính toán, không có quyền chạm thẳng vào `window` hay `document` nếu JS không truyền các hàm cầu nối vào qua `importObject`. Đặt log trên các hàm trong `importObject` giúp bắt mọi tương tác giữa WASM và trình duyệt!"
      }
    ]
  }
];
