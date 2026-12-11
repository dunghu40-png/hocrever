/* 18 Phòng Lab Thực Hành Tương Tác cho toàn bộ 4 Chương (Web RE + x86-64/PE/Ghidra + Malware/CTF) */
(function () {
  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.mountInteractiveLab = function (labType, mountEl) {
    if (!mountEl) return;
    const handlers = {
      bitwise_decoder: renderLab1Bitwise,
      protobuf_inspector: renderLab2Protobuf,
      memory_hex_inspector: renderLab3Memory,
      sandbox_checklist_sim: renderLab4Sandbox,
      devtools_tracer: renderLab5DevTools,
      cff_unflattener: renderLab6CFF,
      babel_ast_sim: renderLab7Babel,
      jsvm_debugger: renderLab8JSVM,
      wasm_simulator: renderLab9WASM,
      x64_cpu_sim: renderLab10X64,
      stack_frame_sim: renderLab11ABI,
      pe_iat_inspector: renderLab12PE,
      ghidra_decompiler_sim: renderLab13Ghidra,
      frida_hook_sim: renderLab14Frida,
      crypto_malware_scanner: renderLab15Scanner,
      entropy_packer_sim: renderLab16Entropy,
      yara_config_lab: renderLab17Yara,
      ctf_arena: renderLab18CTF
    };
    const fn = handlers[labType];
    if (fn) fn(mountEl);
  };

  /* 1. Bitwise, Little-Endian & String Decoder */
  function renderLab1Bitwise(el) {
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" data-p="url">Mẫu 1: URL Percent-Encoded</button>
        <button type="button" class="btn btn-secondary" data-p="le">Mẫu 2: Đảo Little-Endian 32-bit</button>
        <button type="button" class="btn btn-secondary" data-p="xor">Mẫu 3: Giải mã Mảng Byte XOR (key 0x5A)</button>
      </div>
      <div class="lab-grid-2">
        <div class="lab-field">
          <label>Dữ liệu đầu vào:</label>
          <textarea class="lab-textarea" id="l1In">https://%67it%64%6F%77nl%6F%61%64.%6Ci%76e/Update-2026.zip</textarea>
        </div>
        <div class="lab-field">
          <label>Chế độ xử lý:</label>
          <select class="lab-select" id="l1Mode">
            <option value="percent">Giải mã Percent-Encoding (decodeURIComponent)</option>
            <option value="endian">Đọc số Hex 32-bit theo Little-Endian vs Big-Endian</option>
            <option value="xor_bytes">Giải mã mảng Byte bằng khóa XOR</option>
            <option value="hex_esc">Giải mã chuỗi \\xNN / \\uNNNN Escape</option>
          </select>
          <label style="margin-top:6px;">Khóa XOR (dùng cho chế độ XOR):</label>
          <input type="text" class="lab-input" id="l1Key" value="0x5A" />
        </div>
      </div>
      <button type="button" class="btn btn-primary" id="l1Run">⚡ Phân tích &amp; Giải mã</button>
      <div class="lab-output" id="l1Out" style="margin-top:12px;"></div>
    `;
    const inEl = el.querySelector("#l1In");
    const modeEl = el.querySelector("#l1Mode");
    const keyEl = el.querySelector("#l1Key");
    const outEl = el.querySelector("#l1Out");

    function run() {
      const raw = inEl.value.trim();
      const mode = modeEl.value;
      const k = Number(keyEl.value.trim()) & 0xff;
      try {
        if (mode === "percent") {
          outEl.textContent = `[Percent-Decode]\nKết quả thật: ${decodeURIComponent(raw)}`;
        } else if (mode === "endian") {
          const clean = raw.replace(/^0x/i, "").replace(/[^0-9a-fA-F]/g, "").padStart(8, "0").slice(0, 8);
          const bytes = [clean.slice(0, 2), clean.slice(2, 4), clean.slice(4, 6), clean.slice(6, 8)];
          const leBytes = [...bytes].reverse();
          const valBE = parseInt(bytes.join(""), 16) >>> 0;
          const valLE = parseInt(leBytes.join(""), 16) >>> 0;
          outEl.textContent =
            `Dãy 4 byte trong RAM : ${bytes.join(" ").toUpperCase()}\n` +
            `• Đọc kiểu Big-Endian   : 0x${bytes.join("").toUpperCase()} (${valBE})\n` +
            `• Đọc kiểu Little-Endian: 0x${leBytes.join("").toUpperCase()} (${valLE})  <-- Chuẩn CPU x86-64 & WASM!`;
        } else if (mode === "xor_bytes") {
          const nums = raw.replace(/^\[|\]$/g, "").split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
          const dec = nums.map((b) => (b ^ k) & 0xff);
          outEl.textContent =
            `[XOR Key = 0x${k.toString(16).toUpperCase()}]\n` +
            `Byte sau XOR : [${dec.join(", ")}]\n` +
            `Chuỗi ASCII  : "${dec.map((c) => String.fromCharCode(c)).join("")}"`;
        } else {
          const dec = raw
            .replace(/\\x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/\\u([0-9a-fA-F]{4})/g, (_, u) => String.fromCharCode(parseInt(u, 16)));
          outEl.textContent = `[Hex/Unicode Escape]\nChuỗi giải mã: ${dec}`;
        }
      } catch (e) {
        outEl.textContent = "Lỗi định dạng đầu vào: " + e.message;
      }
    }

    el.querySelectorAll("[data-p]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = b.getAttribute("data-p");
        if (p === "url") {
          inEl.value = "https://%67it%64%6F%77nl%6F%61%64.%6Ci%76e/Update-2026.zip";
          modeEl.value = "percent";
        } else if (p === "le") {
          inEl.value = "78 56 34 12";
          modeEl.value = "endian";
        } else {
          inEl.value = "[" + Array.from("RE_Master_2026").map((c) => c.charCodeAt(0) ^ 0x5a).join(", ") + "]";
          modeEl.value = "xor_bytes";
          keyEl.value = "0x5A";
        }
        run();
      });
    });
    el.querySelector("#l1Run").addEventListener("click", run);
    run();
  }

  /* 2. Raw Protobuf Wire Decoder */
  function renderLab2Protobuf(el) {
    const SAMPLES = {
      s1: "08 96 01 12 0b 72 65 5f 73 74 75 64 65 6e 74 31 18 01",
      s2: "0a 0d 2f 61 70 69 2f 76 32 2f 6c 6f 67 69 6e 10 e8 07 1a 08 44 45 56 5f 39 39 38 31"
    };
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" data-pb="s1">Gói 1: User Profile Payload</button>
        <button type="button" class="btn btn-secondary" data-pb="s2">Gói 2: API Request Telemetry</button>
      </div>
      <div class="lab-field">
        <label>Chuỗi byte Hex của gói tin Protobuf (cách nhau bởi dấu cách):</label>
        <input type="text" class="lab-input" id="l2Hex" value="${SAMPLES.s1}" />
      </div>
      <button type="button" class="btn btn-primary" id="l2Run">🔍 Giải mã Cấu trúc Protobuf (Không cần .proto)</button>
      <div class="lab-output" id="l2Out" style="margin-top:12px;"></div>
    `;
    const inEl = el.querySelector("#l2Hex");
    const outEl = el.querySelector("#l2Out");

    function readVarint(bytes, pos) {
      let result = 0;
      let shift = 0;
      while (pos < bytes.length) {
        const b = bytes[pos++];
        result |= (b & 0x7f) << shift;
        if ((b & 0x80) === 0) return { val: result >>> 0, pos };
        shift += 7;
      }
      throw new Error("Varint chưa kết thúc");
    }

    function decodePB() {
      try {
        const hexParts = inEl.value.trim().split(/\s+/).filter(Boolean);
        const bytes = hexParts.map((h) => parseInt(h, 16));
        let pos = 0;
        const lines = [];
        while (pos < bytes.length) {
          const startOffset = pos;
          const tagInfo = readVarint(bytes, pos);
          pos = tagInfo.pos;
          const wire = tagInfo.val & 0x07;
          const field = tagInfo.val >>> 3;
          if (wire === 0) {
            const v = readVarint(bytes, pos);
            pos = v.pos;
            lines.push(`[Offset 0x${startOffset.toString(16).padStart(2, "0")}] Field #${field} | WireType 0 (Varint)           => Giá trị số = ${v.val}`);
          } else if (wire === 2) {
            const lenInfo = readVarint(bytes, pos);
            pos = lenInfo.pos;
            const slice = bytes.slice(pos, pos + lenInfo.val);
            pos += lenInfo.val;
            const str = new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(slice));
            lines.push(`[Offset 0x${startOffset.toString(16).padStart(2, "0")}] Field #${field} | WireType 2 (Length=${lenInfo.val} bytes) => Chuỗi UTF-8 = "${str}"`);
          } else if (wire === 5) {
            const slice = bytes.slice(pos, pos + 4);
            pos += 4;
            lines.push(`[Offset 0x${startOffset.toString(16).padStart(2, "0")}] Field #${field} | WireType 5 (Fixed32)          => [${slice.map((x) => x.toString(16)).join(" ")}]`);
          } else {
            lines.push(`[Offset 0x${startOffset.toString(16).padStart(2, "0")}] Field #${field} | WireType ${wire} (Dừng giải mã tiếp)`);
            break;
          }
        }
        outEl.textContent = lines.join("\n");
      } catch (e) {
        outEl.textContent = "Lỗi giải mã Protobuf: " + e.message;
      }
    }

    el.querySelectorAll("[data-pb]").forEach((b) => {
      b.addEventListener("click", () => {
        inEl.value = SAMPLES[b.getAttribute("data-pb")];
        decodePB();
      });
    });
    el.querySelector("#l2Run").addEventListener("click", decodePB);
    decodePB();
  }

  /* 3. Memory Hex Dump Inspector */
  function renderLab3Memory(el) {
    // 32 bytes simulated struct:
    // +0x00: uint32 userId = 0x00000539 (1337) -> 39 05 00 00
    // +0x04: uint32 roleFlags = 0x00000007 -> 07 00 00 00
    // +0x08: ASCII "VIP_USER\0" (9 bytes) + 7 padding -> 56 49 50 5F 55 53 45 52 00 00 00 00 00 00 00 00
    // +0x18: UTF-16LE L"KEY\0" (8 bytes) -> 4B 00 45 00 59 00 00 00
    const mem = [
      0x39, 0x05, 0x00, 0x00, 0x07, 0x00, 0x00, 0x00,
      0x56, 0x49, 0x50, 0x5f, 0x55, 0x53, 0x45, 0x52,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x4b, 0x00, 0x45, 0x00, 0x59, 0x00, 0x00, 0x00
    ];
    el.innerHTML = `
      <div class="vm-box" style="margin-bottom:12px;">
        <h4>Vùng nhớ Struct 32 byte trong RAM (Bấm vào bất kỳ ô byte nào để đặt con trỏ đọc)</h4>
        <div class="bytecode-cells" id="l3Cells"></div>
      </div>
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" data-off="0">Soi Offset +0x00 (uint32 ID)</button>
        <button type="button" class="btn btn-secondary" data-off="8">Soi Offset +0x08 (Chuỗi ASCII)</button>
        <button type="button" class="btn btn-secondary" data-off="24">Soi Offset +0x18 (Chuỗi Windows UTF-16LE)</button>
      </div>
      <div class="lab-output" id="l3Info"></div>
    `;

    let curOff = 0;
    const cellsEl = el.querySelector("#l3Cells");
    const infoEl = el.querySelector("#l3Info");

    function render() {
      cellsEl.innerHTML = mem
        .map((b, i) => {
          const hex = b.toString(16).toUpperCase().padStart(2, "0");
          return `<button type="button" class="bc-cell ${i === curOff ? "active-ip" : ""}" data-idx="${i}" style="cursor:pointer;">${hex}</button>`;
        })
        .join("");

      cellsEl.querySelectorAll("[data-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          curOff = Number(btn.getAttribute("data-idx"));
          render();
        });
      });

      const b0 = mem[curOff] ?? 0;
      const u32 =
        curOff + 3 < mem.length
          ? ((mem[curOff] | (mem[curOff + 1] << 8) | (mem[curOff + 2] << 16) | (mem[curOff + 3] << 24)) >>> 0)
          : null;

      let ascii = "";
      for (let i = curOff; i < mem.length && mem[i] !== 0; i++) {
        ascii += mem[i] >= 32 && mem[i] <= 126 ? String.fromCharCode(mem[i]) : ".";
      }

      let utf16 = "";
      for (let i = curOff; i + 1 < mem.length; i += 2) {
        const code = mem[i] | (mem[i + 1] << 8);
        if (code === 0) break;
        utf16 += code >= 32 && code <= 126 ? String.fromCharCode(code) : "?";
      }

      infoEl.textContent =
        `Đang đặt con trỏ tại Offset +0x${curOff.toString(16).toUpperCase().padStart(2, "0")} (byte thứ ${curOff}):\n` +
        `• uint8 (1 byte)           : ${b0} (0x${b0.toString(16).toUpperCase().padStart(2, "0")})\n` +
        `• uint32 Little-Endian (4B): ${u32 !== null ? `${u32} (0x${u32.toString(16).toUpperCase().padStart(8, "0")})` : "(Không đủ 4 byte)"}\n` +
        `• Chuỗi C ASCII (char*)    : "${ascii}"\n` +
        `• Chuỗi Windows UTF-16LE   : L"${utf16}"`;
    }

    el.querySelectorAll("[data-off]").forEach((b) => {
      b.addEventListener("click", () => {
        curOff = Number(b.getAttribute("data-off"));
        render();
      });
    });
    render();
  }

  /* 4. VM Sandbox Safety Auditor */
  function renderLab4Sandbox(el) {
    el.innerHTML = `
      <p style="margin-top:0; font-size:13.5px;">Hãy chỉnh cấu hình Máy ảo dưới đây về trạng thái <strong>An toàn Chuẩn Phòng Lab</strong> trước khi mở mẫu lạ:</p>
      <div class="lab-grid-2">
        <div class="lab-field">
          <label>1. Chế độ Card mạng Máy ảo (Network Adapter):</label>
          <select class="lab-select" id="l4Net">
            <option value="bridged">Bridged Adapter (Nối thẳng Wi-Fi gia đình)</option>
            <option value="hostonly_fakenet">Host-Only / Internal + FakeNet-NG (Cô lập)</option>
          </select>
        </div>
        <div class="lab-field">
          <label>2. Thư mục chia sẻ với Máy thật (Shared Folders):</label>
          <select class="lab-select" id="l4Share">
            <option value="enabled">Đang bật mount ổ D:\\ của máy thật</option>
            <option value="disabled">Đã tắt hoàn toàn (Disabled)</option>
          </select>
        </div>
        <div class="lab-field">
          <label>3. Clipboard &amp; Kéo thả hai chiều (Guest ↔ Host):</label>
          <select class="lab-select" id="l4Clip">
            <option value="bidir">Bidirectional (Hai chiều tự do)</option>
            <option value="off">Disabled (Tắt chia sẻ với máy thật)</option>
          </select>
        </div>
        <div class="lab-field">
          <label>4. Trạng thái Clean Snapshot trước khi chạy:</label>
          <select class="lab-select" id="l4Snap">
            <option value="no">Chưa chụp Snapshot</option>
            <option value="yes">Đã chụp Clean Snapshot sẵn sàng Revert</option>
          </select>
        </div>
      </div>
      <button type="button" class="btn btn-primary" id="l4Check">🛡️ Kiểm định Độ An toàn Phòng Lab</button>
      <div class="lab-output" id="l4Out" style="margin-top:12px;"></div>
    `;

    function check() {
      const risks = [];
      if (el.querySelector("#l4Net").value === "bridged") {
        risks.push("❌ NGUY HIỂM: Mạng Bridged cho phép mã độc quét các máy khác trong Wi-Fi nhà bạn và gọi thẳng về máy chủ C2 thật!");
      }
      if (el.querySelector("#l4Share").value === "enabled") {
        risks.push("❌ CỰC NGUY HIỂM: Bật Shared Folders với ổ D:\\ khiến Ransomware/Worm trong máy ảo mã hóa hoặc lây thẳng sang dữ liệu máy thật!");
      }
      if (el.querySelector("#l4Clip").value === "bidir") {
        risks.push("⚠️ RỦI RO: Clipboard hai chiều có thể bị mã độc đọc trộm mật khẩu/ví crypto bạn đang copy ở máy thật.");
      }
      if (el.querySelector("#l4Snap").value === "no") {
        risks.push("⚠️ THIẾU SNAPSHOT: Chưa chụp Snapshot sạch sẽ khiến bạn không thể khôi phục máy ảo về trạng thái sạch sau khi chạy mẫu.");
      }
      const out = el.querySelector("#l4Out");
      if (risks.length === 0) {
        out.textContent =
          "✅ ĐẠT CHUẨN AN TOÀN TUYỆT ĐỐI!\n" +
          "Máy ảo đã cô lập mạng với FakeNet-NG, ngắt hoàn toàn Shared Folders & Clipboard và có sẵn Clean Snapshot. Bạn đã sẵn sàng phân tích mẫu!";
      } else {
        out.textContent = `Phát hiện ${risks.length} lỗ hổng cấu hình cần khắc phục ngay:\n\n` + risks.join("\n\n");
      }
    }
    el.querySelector("#l4Check").addEventListener("click", check);
    check();
  }

  /* 5. Chrome DevTools Call Stack & Logpoint */
  function renderLab5DevTools(el) {
    const frames = [
      { name: "0: window.fetch (native)", code: `fetch("/api/v2/comment", { headers: { "X-Sign": "9f81c2..." } });` },
      { name: "1: apiPost (bundle.js:1840)", code: `function apiPost(path, data) {\n  const sign = _0x44b2(data); // <-- Gọi hàm ký ở đây\n  return fetch(path, { headers: { "X-Sign": sign } });\n}` },
      { name: "2: _0x44b2 [HÀM KÝ + BẪY TIMING] (vm_guard.js:412)", code: `function _0x44b2(payload) {\n  const t0 = performance.now();\n  debugger; // [Dòng 410] Bẫy đo độ trễ dừng tay!\n  const key = (performance.now() - t0 > 100) ? "FAKE_POISON_KEY" : "PROD_SECRET_8842";\n  const raw = payload + "#" + key; // [Dòng 412] <-- ĐẶT LOGPOINT TẠI ĐÂY\n  return sha256(raw);\n}` }
    ];
    let idx = 0;
    el.innerHTML = `
      <div class="lab-grid-2">
        <div class="lab-field">
          <label>Bảng Call Stack khi dừng XHR Breakpoint:</label>
          <div id="l5List" style="display:flex; flex-direction:column; gap:6px;"></div>
        </div>
        <div class="lab-field">
          <label>Mã nguồn tại Frame đang chọn:</label>
          <div class="lab-output" id="l5Code" style="min-height:130px; color:#e2e8f0;"></div>
        </div>
      </div>
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" id="l5Manual">⏸ Dừng Breakpoint thường (trễ 1.6s)</button>
        <button type="button" class="btn btn-primary" id="l5Log">⚡ Bật Never-pause + Đặt Logpoint dòng 412</button>
      </div>
      <div class="lab-output" id="l5Out">Bấm chọn từng Frame trên Call Stack để lần ngược về hàm _0x44b2!</div>
    `;
    const listEl = el.querySelector("#l5List");
    const codeEl = el.querySelector("#l5Code");
    const outEl = el.querySelector("#l5Out");
    function draw() {
      listEl.innerHTML = frames
        .map((f, i) => `<button type="button" class="btn ${i === idx ? "btn-primary" : "btn-secondary"}" style="justify-content:flex-start;" data-i="${i}">${esc(f.name)}</button>`)
        .join("");
      codeEl.textContent = frames[idx].code;
      listEl.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { idx = Number(b.getAttribute("data-i")); draw(); }));
    }
    el.querySelector("#l5Manual").addEventListener("click", () => {
      idx = 2; draw();
      outEl.textContent = "❌ Dừng tay làm (performance.now() - t0) = 1620ms > 100ms!\nBẫy kích hoạt: key bị tráo thành 'FAKE_POISON_KEY' -> Bạn thu được công thức sai!";
    });
    el.querySelector("#l5Log").addEventListener("click", () => {
      idx = 2; draw();
      outEl.textContent = "✅ Logpoint chạy mất 0.2ms (<= 100ms, không kích hoạt bẫy)!\n[Console Logpoint] raw = 'msg=hello#PROD_SECRET_8842' -> Bắt trúng khóa thật 100%!";
    });
    draw();
  }

  /* 6. Control-Flow Flattening Unflattener */
  function renderLab6CFF(el) {
    const seq = ["3", "0", "4", "1", "2"];
    const cases = {
      "0": "let h = seed ^ 0x5A;",
      "1": "h = ((h << 3) | (h >>> 29)) >>> 0;",
      "2": 'return "SIG_" + h.toString(16);',
      "3": "let seed = input.charCodeAt(0) * 31;",
      "4": "h = (h + 0x1337) >>> 0;"
    };
    let ptr = 0, out = [];
    el.innerHTML = `
      <div class="lab-grid-2">
        <div class="vm-box"><h4>Khối while-switch rối (seq = "3|0|4|1|2")</h4><pre class="mono" id="l6Obf" style="font-size:12.5px; margin:0; white-space:pre-wrap;"></pre></div>
        <div class="vm-box"><h4>Hàm sạch sau khi khôi phục thứ tự</h4><div class="lab-output" id="l6Clean" style="min-height:150px;"></div></div>
      </div>
      <div class="lab-actions" style="margin-top:10px;">
        <button type="button" class="btn btn-primary" id="l6Step">▶ Bước kế (ptr++)</button>
        <button type="button" class="btn btn-secondary" id="l6All">⚡ Gỡ phẳng hết</button>
        <button type="button" class="btn btn-ghost" id="l6Rst">↺ Đặt lại</button>
      </div>
    `;
    function draw() {
      const cur = ptr > 0 ? seq[ptr - 1] : null;
      el.querySelector("#l6Obf").textContent =
        `// ptr = ${ptr}\nswitch (seq[ptr++]) {\n` +
        ["0", "1", "2", "3", "4"].map((k) => `${k === cur ? "👉" : "  "} case "${k}": ${cases[k]} continue;`).join("\n") +
        `\n}`;
      el.querySelector("#l6Clean").textContent =
        out.length === 0 ? "// Bấm Bước kế để xếp lại lệnh..." : `function makeSig(input) {\n  ${out.join("\n  ")}\n}`;
    }
    el.querySelector("#l6Step").addEventListener("click", () => { if (ptr < seq.length) { out.push(cases[seq[ptr++]]); draw(); } });
    el.querySelector("#l6All").addEventListener("click", () => { out = seq.map((k) => cases[k]); ptr = seq.length; draw(); });
    el.querySelector("#l6Rst").addEventListener("click", () => { ptr = 0; out = []; draw(); });
    draw();
  }

  /* 7. Babel AST 4-Pass Simulator */
  function renderLab7Babel(el) {
    const passes = [
      { title: "0. Mã rối gốc", note: "Chứa Hex Escape, String Array, biểu thức số học rối và Dead-Code.", code: `const _0x4f = ["\\x73\\x69\\x67\\x6e", "\\x6c\\x6f\\x67"];\nconst _g = (i) => _0x4f[i - 0x10];\nfunction run() {\n  const n = (-0x100 + 0x108);\n  if ("\\x61" === "\\x62") { alert("FAKE_DEAD"); }\n  if (!![]) { console[_g(0x11)](_g(0x10), n); }\n}` },
      { title: "Pass 1: Giải Hex Escape (jsescOption: minimal)", note: "Chuyển toàn bộ StringLiteral \\xNN về chữ đọc được.", code: `const _0x4f = ["sign", "log"];\nconst _g = (i) => _0x4f[i - 0x10];\nfunction run() {\n  const n = (-0x100 + 0x108);\n  if ("a" === "b") { alert("FAKE_DEAD"); }\n  if (!![]) { console[_g(0x11)](_g(0x10), n); }\n}` },
      { title: "Pass 2: Constant Folding (path.evaluate ở exit)", note: "Thu gọn (-0x100 + 0x108) -> 8, 'a'==='b' -> false, !![] -> true.", code: `const _0x4f = ["sign", "log"];\nconst _g = (i) => _0x4f[i - 16];\nfunction run() {\n  const n = 8;\n  if (false) { alert("FAKE_DEAD"); }\n  if (true) { console[_g(17)](_g(16), n); }\n}` },
      { title: "Pass 3 & 4: Inline String Array + Xóa Dead-Code + Dot Notation", note: "Thay _g(..), xóa if(false), mở if(true) và đổi console['log'] -> console.log!", code: `function run() {\n  const n = 8;\n  console.log("sign", n);\n}` }
    ];
    let p = 0;
    el.innerHTML = `<div class="lab-actions" id="l7Btns"></div><div class="callout callout-tip" id="l7Note"></div><div class="lab-output" id="l7Code" style="color:#e2e8f0;"></div>`;
    function draw() {
      el.querySelector("#l7Btns").innerHTML = passes.map((s, i) => `<button type="button" class="btn ${i === p ? "btn-primary" : "btn-secondary"}" data-i="${i}">${i === 0 ? "Mã gốc" : "Pass " + i}</button>`).join("");
      el.querySelector("#l7Note").innerHTML = `<strong>${esc(passes[p].title)}</strong> — ${esc(passes[p].note)}`;
      el.querySelector("#l7Code").textContent = passes[p].code;
      el.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { p = Number(b.getAttribute("data-i")); draw(); }));
    }
    draw();
  }

  /* 8. Stack JSVM Debugger & Disassembler */
  function renderLab8JSVM(el) {
    const OPS = {
      0x01: { n: "PUSH_IMM", a: 1 }, 0x10: { n: "ADD", a: 0 }, 0x11: { n: "XOR", a: 0 },
      0x12: { n: "MUL", a: 0 }, 0x13: { n: "DEC", a: 0 }, 0x20: { n: "STORE_REG", a: 1 },
      0x21: { n: "LOAD_REG", a: 1 }, 0x30: { n: "JZ", a: 1 }, 0x31: { n: "JNZ", a: 1 }, 0xff: { n: "RET", a: 0 }
    };
    const PROGS = [
      { t: "1. Tính chữ ký ((12 + 8) ^ 58) * 2", bc: [0x01, 12, 0x01, 8, 0x10, 0x01, 58, 0x11, 0x01, 2, 0x12, 0xff] },
      { t: "2. Thanh ghi r0 & Nhảy có điều kiện JZ", bc: [0x01, 25, 0x20, 0, 0x01, 0, 0x30, 11, 0x01, 99, 0xff, 0x21, 0, 0x01, 7, 0x11, 0xff] },
      { t: "3. Vòng lặp Bytecode cộng dồn 4 + 3 + 2 + 1", bc: [0x01, 0, 0x20, 0, 0x01, 4, 0x20, 1, 0x21, 0, 0x21, 1, 0x10, 0x20, 0, 0x21, 1, 0x13, 0x20, 1, 0x21, 1, 0x31, 8, 0x21, 0, 0xff] }
    ];
    let pi = 0, vm;
    function reset() {
      vm = { bc: [...PROGS[pi].bc], ip: 0, st: [], r: [0, 0], halt: false, ret: null, log: ["VM khởi động (IP = 0)."] };
    }
    function disasm(bc) {
      const res = []; let i = 0;
      while (i < bc.length) {
        const addr = i, op = bc[i++], info = OPS[op];
        if (!info) { res.push({ addr, txt: `${addr}: DB ${op}` }); continue; }
        const arg = info.a ? bc[i++] : "";
        const fmt = info.n.includes("REG") ? `r${arg}` : info.n.startsWith("J") ? `addr_${arg}` : arg;
        res.push({ addr, txt: `${String(addr).padStart(4, "0")}: ${info.n.padEnd(10)} ${fmt}` });
      }
      return res;
    }
    function step() {
      if (vm.halt || vm.ip >= vm.bc.length) { vm.halt = true; return; }
      const at = vm.ip, op = vm.bc[vm.ip++];
      if (op === 0x01) { const v = vm.bc[vm.ip++]; vm.st.push(v); vm.log.push(`[${at}] PUSH ${v}`); }
      else if (op === 0x10) { const b = vm.st.pop(), a = vm.st.pop(); vm.st.push(a + b); vm.log.push(`[${at}] ADD -> ${a + b}`); }
      else if (op === 0x11) { const b = vm.st.pop(), a = vm.st.pop(); vm.st.push(a ^ b); vm.log.push(`[${at}] XOR -> ${a ^ b}`); }
      else if (op === 0x12) { const b = vm.st.pop(), a = vm.st.pop(); vm.st.push(a * b); vm.log.push(`[${at}] MUL -> ${a * b}`); }
      else if (op === 0x13) { const a = vm.st.pop(); vm.st.push(a - 1); vm.log.push(`[${at}] DEC -> ${a - 1}`); }
      else if (op === 0x20) { const s = vm.bc[vm.ip++], v = vm.st.pop(); vm.r[s] = v; vm.log.push(`[${at}] STORE r${s}=${v}`); }
      else if (op === 0x21) { const s = vm.bc[vm.ip++]; vm.st.push(vm.r[s]); vm.log.push(`[${at}] LOAD r${s} (${vm.r[s]})`); }
      else if (op === 0x30) { const t = vm.bc[vm.ip++]; if (vm.st.pop() === 0) { vm.ip = t; vm.log.push(`[${at}] JZ -> nhảy tới ${t}`); } }
      else if (op === 0x31) { const t = vm.bc[vm.ip++]; if (vm.st.pop() !== 0) { vm.ip = t; vm.log.push(`[${at}] JNZ -> lặp về ${t}`); } }
      else if (op === 0xff) { vm.ret = vm.st.pop(); vm.halt = true; vm.log.push(`[${at}] RET = ${vm.ret}`); }
    }
    el.innerHTML = `
      <select class="lab-select" id="l8Sel" style="width:100%; margin-bottom:10px;">${PROGS.map((p, i) => `<option value="${i}">${esc(p.t)}</option>`).join("")}</select>
      <div class="lab-actions">
        <button type="button" class="btn btn-primary" id="l8Step">▶ Step IP</button>
        <button type="button" class="btn btn-secondary" id="l8All">⏩ Chạy tới RET</button>
        <button type="button" class="btn btn-ghost" id="l8Rst">↺ Reset</button>
      </div>
      <div class="vm-box" style="margin-bottom:10px;"><h4>Bytecode (IP = <span id="l8Ip">0</span>)</h4><div class="bytecode-cells" id="l8Cells"></div></div>
      <div class="vm-grid">
        <div class="vm-box"><h4>Disassembly</h4><div class="disasm-list" id="l8Dis"></div></div>
        <div class="vm-box"><h4>Stack &amp; Thanh ghi</h4><div class="stack-items" id="l8St"></div><div class="mono" id="l8Reg" style="margin-top:10px; font-size:13px;"></div><div class="lab-output" id="l8Log" style="margin-top:10px; max-height:105px; overflow-y:auto;"></div></div>
      </div>
    `;
    function draw() {
      el.querySelector("#l8Ip").textContent = vm.halt ? `${vm.ip} (HALT)` : vm.ip;
      el.querySelector("#l8Cells").innerHTML = vm.bc.map((b, i) => `<span class="bc-cell ${!vm.halt && i === vm.ip ? "active-ip" : ""}">0x${b.toString(16).toUpperCase().padStart(2, "0")}</span>`).join("");
      el.querySelector("#l8Dis").innerHTML = disasm(vm.bc).map((d) => `<div class="disasm-line ${!vm.halt && d.addr === vm.ip ? "current" : ""}">${esc(d.txt)}</div>`).join("");
      el.querySelector("#l8St").innerHTML = vm.st.length ? vm.st.map((v) => `<span class="stack-chip">${v}</span>`).join("") : `<span style="color:var(--text-soft)">(Stack rỗng)</span>`;
      el.querySelector("#l8Reg").innerHTML = `r0 = <b>${vm.r[0]}</b> | r1 = <b>${vm.r[1]}</b>` + (vm.halt ? ` — <span style="color:var(--success)">RET = ${vm.ret}</span>` : "");
      el.querySelector("#l8Log").textContent = vm.log.slice(-6).join("\n");
    }
    el.querySelector("#l8Sel").addEventListener("change", (e) => { pi = Number(e.target.value); reset(); draw(); });
    el.querySelector("#l8Step").addEventListener("click", () => { step(); draw(); });
    el.querySelector("#l8All").addEventListener("click", () => { let g = 0; while (!vm.halt && g++ < 300) step(); draw(); });
    el.querySelector("#l8Rst").addEventListener("click", () => { reset(); draw(); });
    reset(); draw();
  }

  /* 9. WebAssembly (.wat) & Linear Memory Simulator */
  function renderLab9WASM(el) {
    el.innerHTML = `
      <div class="lab-grid-2">
        <div class="vm-box">
          <h4>Mã dịch ngược WAT (wasm2wat) của hàm <code>$fnv_hash</code></h4>
          <pre class="mono" style="font-size:12px; margin:0; white-space:pre-wrap; color:#a5f3fc;">(func $fnv_hash (param $ptr i32) (param $len i32) (result i32)
  (local $h i32) (local $i i32)
  (local.set $h (i32.const 0x811c9dc5)) ;; FNV-1a Offset Basis!
  (loop $L
    ;; Đọc 1 byte từ Linear Memory tại ($ptr + $i)
    (local.set $h (i32.xor (local.get $h)
      (i32.load8_u (i32.add (local.get $ptr) (local.get $i)))))
    (local.set $h (i32.mul (local.get $h) (i32.const 0x01000193)))
    ...
  )
  (local.get $h))</pre>
        </div>
        <div class="lab-field">
          <label>Chuỗi JavaScript chép vào <code>WebAssembly.Memory</code> tại <code>$ptr = 0x100</code>:</label>
          <input type="text" class="lab-input" id="l9Str" value="tiktok_wasm_2026" />
          <button type="button" class="btn btn-primary" id="l9Run" style="margin-top:8px;">⚡ Gọi exports.fnv_hash(0x100, len)</button>
          <div class="lab-output" id="l9Out" style="margin-top:8px;"></div>
        </div>
      </div>
    `;
    const inEl = el.querySelector("#l9Str");
    const outEl = el.querySelector("#l9Out");
    function run() {
      const bytes = new TextEncoder().encode(inEl.value);
      let h = 0x811c9dc5;
      for (let i = 0; i < bytes.length; i++) {
        h ^= bytes[i];
        h = Math.imul(h, 0x01000193) >>> 0;
      }
      const hexDump = Array.from(bytes.slice(0, 12)).map((b) => b.toString(16).padStart(2, "0")).join(" ");
      outEl.textContent =
        `[Linear Memory @ 0x0100] (${bytes.length} bytes): ${hexDump}${bytes.length > 12 ? " ..." : ""}\n` +
        `[Gọi hàm WASM] fnv_hash(ptr=256, len=${bytes.length})\n` +
        `=> Kết quả i32 trả về: 0x${(h >>> 0).toString(16).toUpperCase().padStart(8, "0")} (uint32 = ${h >>> 0})\n` +
        `💡 Mẹo nhận diện: Hằng số 0x811C9DC5 và 0x01000193 chính là chữ ký chuẩn của hàm băm nhanh FNV-1a 32-bit!`;
    }
    el.querySelector("#l9Run").addEventListener("click", run);
    run();
  }

  /* 10. x86-64 CPU Register & Flag Step Simulator */
  function renderLab10X64(el) {
    const code = [
      { asm: "mov rcx, 12", fn: (s) => { s.rcx = 12; s.rip++; } },
      { asm: "lea rax, [rcx + rcx*2 + 4]", fn: (s) => { s.rax = s.rcx + s.rcx * 2 + 4; s.rip++; } },
      { asm: "xor rax, 0x5A", fn: (s) => { s.rax = (s.rax ^ 0x5a) >>> 0; s.zf = s.rax === 0 ? 1 : 0; s.rip++; } },
      { asm: "mov rdx, 122", fn: (s) => { s.rdx = 122; s.rip++; } },
      { asm: "cmp rax, rdx", fn: (s) => { s.zf = s.rax === s.rdx ? 1 : 0; s.rip++; } },
      { asm: "je  loc_success (+2)", fn: (s) => { s.rip = s.zf === 1 ? 7 : s.rip + 1; } },
      { asm: "xor eax, eax ; thất bại -> RAX=0", fn: (s) => { s.rax = 0; s.zf = 1; s.rip = 8; } },
      { asm: "mov eax, 1   ; loc_success -> RAX=1 (Đúng khóa!)", fn: (s) => { s.rax = 1; s.rip = 8; } },
      { asm: "ret", fn: (s) => { s.halt = true; } }
    ];
    let cpu;
    function reset() { cpu = { rax: 0, rcx: 0, rdx: 0, rip: 0, zf: 0, halt: false }; }
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-primary" id="l10Step">▶ Step RIP (Chạy 1 lệnh x86-64)</button>
        <button type="button" class="btn btn-ghost" id="l10Rst">↺ Reset CPU</button>
      </div>
      <div class="vm-grid">
        <div class="vm-box"><h4>Cửa sổ Disassembly x86-64</h4><div class="disasm-list" id="l10Asm"></div></div>
        <div class="vm-box"><h4>Thanh ghi 64-bit &amp; Cờ Trạng thái</h4><div class="lab-output" id="l10Regs" style="min-height:175px;"></div></div>
      </div>
    `;
    function draw() {
      el.querySelector("#l10Asm").innerHTML = code
        .map((c, i) => `<div class="disasm-line ${!cpu.halt && i === cpu.rip ? "current" : ""}">0x1400010${i * 4}:  ${esc(c.asm)}</div>`)
        .join("");
      el.querySelector("#l10Regs").textContent =
        `RAX = 0x${cpu.rax.toString(16).toUpperCase().padStart(8, "0")}  (${cpu.rax})\n` +
        `RCX = 0x${cpu.rcx.toString(16).toUpperCase().padStart(8, "0")}  (${cpu.rcx})\n` +
        `RDX = 0x${cpu.rdx.toString(16).toUpperCase().padStart(8, "0")}  (${cpu.rdx})\n` +
        `RIP = Dòng lệnh #${cpu.rip} ${cpu.halt ? "(Đã RET)" : ""}\n` +
        `──────────────────────────\n` +
        `Cờ Zero Flag (ZF) = ${cpu.zf}  ${cpu.zf ? "[BẰNG NHAU / BẰNG 0]" : "[KHÁC NHAU]"}`;
    }
    el.querySelector("#l10Step").addEventListener("click", () => { if (!cpu.halt && cpu.rip < code.length) code[cpu.rip].fn(cpu); draw(); });
    el.querySelector("#l10Rst").addEventListener("click", () => { reset(); draw(); });
    reset(); draw();
  }

  /* 11. Calling Convention Translator (Win x64 vs Linux SysV x64) */
  function renderLab11ABI(el) {
    el.innerHTML = `
      <div class="lab-field">
        <label>Chọn Môi trường Hệ điều hành đích để xem Mã máy chuẩn bị 5 tham số trước lệnh <code>CALL decrypt_packet(buf, 64, keyPtr, 1, outBuf)</code>:</label>
        <select class="lab-select" id="l11Os">
          <option value="win">Windows x64 ABI (.exe / .dll — MSVC / MinGW)</option>
          <option value="sysv">Linux / macOS / Android x86-64 (System V AMD64 ABI)</option>
        </select>
      </div>
      <div class="lab-output" id="l11Out" style="color:#e2e8f0;"></div>
    `;
    const sel = el.querySelector("#l11Os");
    const out = el.querySelector("#l11Out");
    function draw() {
      if (sel.value === "win") {
        out.textContent =
          `; === CHUẨN WINDOWS x64 ABI (RCX, RDX, R8, R9 + Stack trên Shadow Space 0x20) ===\n` +
          `sub  rsp, 0x38               ; Cấp chỗ: 0x20 (32B Shadow Space) + Arg5 + căn lề 16B\n` +
          `lea  rax, [rbp - 0x80]\n` +
          `mov  [rsp + 0x20], rax       ; Tham số 5 (outBuf) -> đặt lên Stack ngay trên Shadow Space!\n` +
          `mov  r9d, 1                  ; Tham số 4 (flags  = 1)\n` +
          `lea  r8,  [rip + key_table]  ; Tham số 3 (keyPtr)\n` +
          `mov  edx, 64                 ; Tham số 2 (len    = 64)\n` +
          `lea  rcx, [rbp - 0x40]       ; Tham số 1 (buf)\n` +
          `call decrypt_packet          ; Giá trị trả về nằm ở RAX`;
      } else {
        out.textContent =
          `; === CHUẨN LINUX / SYSTEM V x86-64 ABI (RDI, RSI, RDX, RCX, R8, R9) ===\n` +
          `; Có tới 6 thanh ghi tham số nên cả 5 tham số đều truyền gọn qua Thanh ghi, KHÔNG cần đẩy Stack!\n` +
          `lea  r8,  [rbp - 0x80]       ; Tham số 5 (outBuf) -> nằm ngay trong thanh ghi R8!\n` +
          `mov  ecx, 1                  ; Tham số 4 (flags  = 1)\n` +
          `lea  rdx, [rip + key_table]  ; Tham số 3 (keyPtr)\n` +
          `mov  esi, 64                 ; Tham số 2 (len    = 64)\n` +
          `lea  rdi, [rbp - 0x40]       ; Tham số 1 (buf)\n` +
          `call decrypt_packet          ; Giá trị trả về nằm ở RAX`;
      }
    }
    sel.addEventListener("change", draw);
    draw();
  }

  /* 12. Windows PE & IAT Inspector */
  function renderLab12PE(el) {
    const BINS = {
      clean: {
        title: "video_converter.exe (Ứng dụng chuyển đổi video sạch)",
        sections: ".text (Entropy: 6.21, RX) | .rdata (Entropy: 4.88, R) | .data (Entropy: 2.10, RW) | .rsrc (Entropy: 5.12, R)",
        imports: "kernel32.dll: CreateFileW, ReadFile, WriteFile, CloseHandle\nuser32.dll  : CreateWindowExW, MessageBoxW",
        verdict: "✅ Đánh giá Triage: Cấu trúc Section chuẩn, Entropy bình thường (< 6.8), bảng IAT chỉ thao tác đọc/ghi file và giao diện cửa sổ cơ bản."
      },
      packed: {
        title: "cracked_tool_2026.exe (File lạ tải từ link rút gọn)",
        sections: "UPX0 (VirtualSize: 1.4MB, RawSize: 0B, RWX) | UPX1 (Entropy: 7.94, RWX)",
        imports: "kernel32.dll: LoadLibraryA, GetProcAddress, VirtualProtect",
        verdict: "⚠️ Đánh giá Triage: BỊ ĐÓNG GÓI (PACKED)! Entropy 7.94 cực cao, Section có quyền RWX và bảng IAT bị giấu sạch (chỉ còn LoadLibraryA + GetProcAddress). Cần giải nén tĩnh trong máy ảo Lab trước khi đọc code!"
      },
      injector: {
        title: "svchost_helper.exe (Mẫu đáng ngờ giả tên tiến trình hệ thống)",
        sections: ".text (Entropy: 6.45, RX) | .rdata (Entropy: 5.30, R) | .rsrc (Entropy: 7.89 - Chứa payload mã hóa!)",
        imports: "kernel32.dll: OpenProcess, VirtualAllocEx, WriteProcessMemory, CreateRemoteThread\ncrypt32.dll : CryptUnprotectData\nwinhttp.dll : WinHttpOpen, WinHttpSendRequest",
        verdict: "🚨 BÁO ĐỘNG ĐỎ: Tổ hợp IAT cực kỳ nguy hiểm! Có đủ bộ tứ Process Injection + giải mã dữ liệu DPAPI (CryptUnprotectData) + gửi mạng (WinHttpSendRequest) + giấu dữ liệu mã hóa (Entropy 7.89) trong .rsrc!"
      }
    };
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" data-pe="clean">Mẫu 1: Tiện ích bình thường</button>
        <button type="button" class="btn btn-secondary" data-pe="packed">Mẫu 2: File bị Pack ẩn IAT</button>
        <button type="button" class="btn btn-secondary" data-pe="injector">Mẫu 3: Mẫu nghi ngờ Stealer/Injector</button>
      </div>
      <div class="lab-output" id="l12Out"></div>
    `;
    const out = el.querySelector("#l12Out");
    function show(k) {
      const b = BINS[k];
      out.textContent =
        `📂 Mẫu kiểm tra : ${b.title}\n` +
        `──────────────────────────────────────────────────\n` +
        `[PE Sections]  : ${b.sections}\n\n` +
        `[Bảng Import IAT]:\n${b.imports}\n\n` +
        `${b.verdict}`;
    }
    el.querySelectorAll("[data-pe]").forEach((btn) => btn.addEventListener("click", () => show(btn.getAttribute("data-pe"))));
    show("injector");
  }

  /* 13. Ghidra Decompiler Interactive Cleanup */
  function renderLab13Ghidra(el) {
    let retyped = false, renamed = false;
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" id="l13Type">1. Đổi kiểu tham số (Ctrl+L): <code>longlong param_1</code> → <code>const char *serial</code></button>
        <button type="button" class="btn btn-primary" id="l13Name">2. Đổi tên hàm &amp; biến (Phím L): Đặt tên có nghĩa sau khi đọc Xrefs</button>
        <button type="button" class="btn btn-ghost" id="l13Rst">↺ Về mã thô ban đầu</button>
      </div>
      <div class="lab-output" id="l13Out" style="color:#e2e8f0; min-height:190px;"></div>
    `;
    const out = el.querySelector("#l13Out");
    function draw() {
      if (!retyped && !renamed) {
        out.textContent =
          `// [Mã giả thô Ghidra vừa Decompile từ file stripped .exe]\n` +
          `undefined8 FUN_140001180(longlong param_1)\n{\n` +
          `  longlong lVar1;\n` +
          `  lVar1 = FUN_140001020(param_1);\n` +
          `  if (lVar1 != 8) return 0;\n` +
          `  if ((*(byte *)(param_1 + 0) ^ 0x11) == 0x43 && *(byte *)(param_1 + 1) == 0x45) {\n` +
          `    FUN_140001300("Access Granted!"); // <-- Tìm thấy hàm này nhờ Xref từ chuỗi!\n` +
          `    return 1;\n` +
          `  }\n  return 0;\n}`;
      } else if (retyped && !renamed) {
        out.textContent =
          `// [Sau bước 1: Gán đúng kiểu const char * cho param_1 -> mất hết phép ép kiểu *(byte *)!]\n` +
          `bool FUN_140001180(const char *param_1)\n{\n` +
          `  size_t lVar1 = FUN_140001020(param_1);\n` +
          `  if (lVar1 != 8) return false;\n` +
          `  if ((param_1[0] ^ 0x11) == 0x43 && param_1[1] == 'E') {\n` +
          `    FUN_140001300("Access Granted!");\n` +
          `    return true;\n` +
          `  }\n  return false;\n}`;
      } else {
        out.textContent =
          `// [Sau bước 2: Đổi tên hàm & biến -> Đọc rõ ràng chẳng khác gì mã nguồn C gốc!]\n` +
          `// Suy ra ngay: serial dài 8 ký tự, ký tự đầu = (0x43 ^ 0x11) = 0x52 ('R'), ký tự hai = 'E' ("RE...")!\n` +
          `bool check_license_serial(const char *serial)\n{\n` +
          `  size_t len = str_length(serial);\n` +
          `  if (len != 8) return false;\n` +
          `  if ((serial[0] ^ 0x11) == 0x43 && serial[1] == 'E') {\n` +
          `    print_banner("Access Granted!");\n` +
          `    return true;\n` +
          `  }\n  return false;\n}`;
      }
    }
    el.querySelector("#l13Type").addEventListener("click", () => { retyped = true; draw(); });
    el.querySelector("#l13Name").addEventListener("click", () => { retyped = true; renamed = true; draw(); });
    el.querySelector("#l13Rst").addEventListener("click", () => { retyped = false; renamed = false; draw(); });
    draw();
  }

  /* 14. Frida Dynamic Hook Simulator */
  function renderLab14Frida(el) {
    el.innerHTML = `
      <div class="lab-grid-2">
        <div class="vm-box">
          <h4>Script Frida nạp vào tiến trình (<code>frida -l hook.js app.exe</code>)</h4>
          <pre class="mono" style="font-size:12px; margin:0; white-space:pre-wrap; color:#a5f3fc;">const fn = Module.findBaseAddress("crypto.dll").add(0x1940);
Interceptor.attach(fn, {
  onEnter(args) {
    console.log("[onEnter] key  =", args[0].readUtf8String());
    console.log("[onEnter] data =", args[1].readUtf8String());
  },
  onLeave(retval) {
    console.log("[onLeave] HMAC =", retval.readUtf8String());
  }
});</pre>
        </div>
        <div class="lab-field">
          <label>Giả lập hành động của người dùng trong App đang chạy:</label>
          <input type="text" class="lab-input" id="l14Msg" value="order_id=9021&amount=500" />
          <button type="button" class="btn btn-primary" id="l14Trig" style="margin-top:8px;">▶ Bấm nút Gửi trong App (Kích hoạt hàm Native)</button>
          <div class="lab-output" id="l14Out" style="margin-top:8px;"></div>
        </div>
      </div>
    `;
    const msgEl = el.querySelector("#l14Msg");
    const outEl = el.querySelector("#l14Out");
    function fire() {
      const msg = msgEl.value;
      let fakeHash = 0x811c9dc5;
      for (let i = 0; i < msg.length; i++) fakeHash = Math.imul(fakeHash ^ msg.charCodeAt(i), 0x01000193) >>> 0;
      outEl.textContent =
        `[Frida Attached @ crypto.dll+0x1940 (ASLR Base: 0x7FF91A400000)]\n` +
        `🟢 [onEnter] key  = "NATIVE_HMAC_KEY_v4_2026"  <-- Bắt sống khóa bí mật trong RAM!\n` +
        `🟢 [onEnter] data = "${msg}"\n` +
        `🔵 [onLeave] HMAC = "a94f${fakeHash.toString(16).padStart(8, "0")}77c1"`;
    }
    el.querySelector("#l14Trig").addEventListener("click", fire);
    fire();
  }

  /* 15. Multi-Language Crypto & Dropper Static Scanner */
  function renderLab15Scanner(el) {
    const SAMPLES = {
      chacha: `// Đoạn dữ liệu trong vùng .rdata của binary C++:\nconst char SIGMA[16] = "expand 32-byte k";\nuint32_t crc_poly = 0xEDB88320;`,
      md5_tea: `function _0x88a(v) {\n  var a=0x67452301, b=0xefcdab89, delta=0x9e3779b9;\n  var alpha="9876543210zyxwvutsrqponmlkjihgfedcbaZYXWVUTSRQPONMLKJIHGFEDCBA-_";\n}`,
      dropper: `window.SITE = {\n  virusScan: "Virus scan: clean",\n  archivePassword: "2026",\n  releaseUrl: "https://%67it%64%6F%77nl%6F%61%64.%6Ci%76e/Bot-Pro.zip"\n};`
    };
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" data-s="chacha">Mẫu 1: Hằng số C++ (.rdata)</button>
        <button type="button" class="btn btn-secondary" data-s="md5_tea">Mẫu 2: JS kết hợp nhiều thuật toán</button>
        <button type="button" class="btn btn-secondary" data-s="dropper">Mẫu 3: Config Dropper giả mạo</button>
      </div>
      <textarea class="lab-textarea" id="l15In" style="width:100%; min-height:105px;">${SAMPLES.chacha}</textarea>
      <button type="button" class="btn btn-primary" id="l15Btn" style="margin-top:8px;">🔍 Quét Nhận diện Tĩnh</button>
      <div class="lab-output" id="l15Out" style="margin-top:10px;"></div>
    `;
    const inEl = el.querySelector("#l15In");
    const outEl = el.querySelector("#l15Out");
    function scan() {
      const c = inEl.value, hits = [];
      if (/expand 32-byte k/i.test(c)) hits.push("🔐 [ChaCha20 / Salsa20] Phát hiện hằng ma trận 16 byte 'expand 32-byte k'.");
      if (/0xedb88320/i.test(c)) hits.push("🔐 [CRC32] Phát hiện đa thức đảo IEEE 802.3 (0xEDB88320).");
      if (/0x67452301/i.test(c) && /0xefcdab89/i.test(c)) hits.push("🔐 [MD5 / SHA-1] Phát hiện thanh ghi khởi tạo Merkle-Damgard (0x67452301, 0xEFCDAB89).");
      if (/0x6a09e667|0x428a2f98/i.test(c)) hits.push("🔐 [SHA-256] Phát hiện hằng số SHA-256.");
      if (/0x9e3779b9|-1640531527/i.test(c)) hits.push("🔐 [TEA / XTEA / XXTEA] Phát hiện hằng số tỷ lệ vàng DELTA 0x9E3779B9.");
      const b64 = c.match(/["']([A-Za-z0-9+/=_-]{64})["']/);
      if (b64) hits.push(`🔤 [Custom Base64] Bảng 64 ký tự tùy biến: "${b64[1]}"`);
      if (/%[0-9a-fA-F]{2}.*%[0-9a-fA-F]{2}/.test(c)) {
        const u = c.match(/https?:\/\/[^\s"']+/);
        let d = "";
        if (u) { try { d = " -> " + decodeURIComponent(u[0]); } catch (_) {} }
        hits.push(`🚨 [RED FLAG] URL bị làm rối bằng Percent-Encoding${d}`);
      }
      if (/archivePassword/i.test(c)) hits.push("🚨 [RED FLAG] Đặt mật khẩu file nén nhằm né trình quét virus tự động.");
      if (/Virus scan:\s*clean/i.test(c)) hits.push("🚨 [RED FLAG] Chuỗi 'Virus scan: clean' giả mạo gõ cứng trong code.");
      outEl.textContent = hits.length ? hits.join("\n\n") : "Không phát hiện hằng số đặc trưng nào.";
    }
    el.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { inEl.value = SAMPLES[b.getAttribute("data-s")]; scan(); }));
    el.querySelector("#l15Btn").addEventListener("click", scan);
    scan();
  }

  /* 16. Shannon Entropy Calculator & Packer OEP Flow */
  function renderLab16Entropy(el) {
    el.innerHTML = `
      <div class="lab-actions">
        <button type="button" class="btn btn-secondary" data-e="text">Mẫu 1: Vùng .rdata chứa chuỗi chữ thường</button>
        <button type="button" class="btn btn-secondary" data-e="padding">Mẫu 2: Vùng đệm toàn số 0</button>
        <button type="button" class="btn btn-secondary" data-e="packed">Mẫu 3: Vùng Section bị Mã hóa / Pack ngẫu nhiên (256 byte)</button>
      </div>
      <textarea class="lab-textarea" id="l16In" style="width:100%;">Hello World! Welcome to Reverse Engineering Master Academy. Static analysis first!</textarea>
      <button type="button" class="btn btn-primary" id="l16Btn" style="margin-top:8px;">📊 Tính Shannon Entropy (0.00 -> 8.00)</button>
      <div class="lab-output" id="l16Out" style="margin-top:10px;"></div>
    `;
    const inEl = el.querySelector("#l16In");
    const outEl = el.querySelector("#l16Out");
    let modeBytes = null;

    function calcEntropy(bytes) {
      if (!bytes.length) return 0;
      const freq = new Array(256).fill(0);
      for (const b of bytes) freq[b & 0xff]++;
      let ent = 0;
      for (let i = 0; i < 256; i++) {
        if (freq[i] > 0) {
          const p = freq[i] / bytes.length;
          ent -= p * Math.log2(p);
        }
      }
      return ent;
    }

    function run(customBytes) {
      const bytes = customBytes || Array.from(new TextEncoder().encode(inEl.value));
      const e = calcEntropy(bytes);
      let label = "✅ Thấp / Văn bản rõ hoặc vùng dữ liệu thưa (< 5.0)";
      if (e >= 7.2) label = "🚨 RẤT CAO (>= 7.2 / 8.0) -> Đặc trưng của dữ liệu NÉN hoặc MÃ HÓA (Packer / Crypter)!";
      else if (e >= 5.0) label = "ℹ️ Trung bình (5.0 - 7.1) -> Tương đương mã máy thực thi bình thường.";
      outEl.textContent =
        `Số lượng byte mẫu : ${bytes.length} bytes\n` +
        `Shannon Entropy   : ${e.toFixed(3)} / 8.000 bits/byte\n` +
        `Kết luận          : ${label}`;
    }

    el.querySelectorAll("[data-e]").forEach((b) => {
      b.addEventListener("click", () => {
        const k = b.getAttribute("data-e");
        if (k === "text") {
          modeBytes = null;
          inEl.value = "Error: Invalid license key! Please contact support or enter valid serial number.";
          run();
        } else if (k === "padding") {
          modeBytes = null;
          inEl.value = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
          run();
        } else {
          // 256 distinct bytes shuffled -> max entropy 8.000!
          const arr = Array.from({ length: 256 }, (_, i) => (i * 73 + 19) & 0xff);
          modeBytes = arr;
          inEl.value = "[256 byte nhị phân bị Pack/Mã hóa]: " + arr.slice(0, 32).map((x) => x.toString(16).padStart(2, "0")).join(" ") + " ...";
          run(arr);
        }
      });
    });
    el.querySelector("#l16Btn").addEventListener("click", () => run(modeBytes));
    inEl.addEventListener("input", () => { modeBytes = null; });
    run();
  }

  /* 17. Simulated C2 Config Extractor & YARA Rule Tester */
  function renderLab17Yara(el) {
    // Simulated safe sample hex/text artifact: XORed with 0x23 -> "c2.fake-malware-lab.invalid/gate.php"
    const simPlain = "https://c2.sandbox-simulation.invalid/gate";
    const simXor = Array.from(simPlain).map((c) => c.charCodeAt(0) ^ 0x23);

    el.innerHTML = `
      <div class="lab-grid-2">
        <div class="vm-box">
          <h4>Bước 1: Trích xuất Tĩnh Cấu hình (Mẫu mô phỏng an toàn)</h4>
          <p style="font-size:12.5px; margin:0 0 8px;">Mảng byte trích từ <code>.data</code> (được mã hóa XOR với khóa <code>0x23</code>):</p>
          <div class="mono" style="font-size:11.5px; word-break:break-all; color:var(--text-muted);">[${simXor.join(", ")}]</div>
          <button type="button" class="btn btn-secondary" id="l17Dec" style="margin-top:10px;">🔓 Giải mã Cấu hình Tĩnh ra IOC</button>
          <div class="lab-output" id="l17Ioc" style="margin-top:8px; min-height:54px;"></div>
        </div>
        <div class="vm-box">
          <h4>Bước 2: Kiểm thử Luật YARA trên Tập Mẫu</h4>
          <label style="font-size:12px; color:var(--text-muted);">Nhập từ khóa chuỗi bắt buộc trong YARA Rule (cách nhau dấu phẩy):</label>
          <input type="text" class="lab-input" id="l17Keywords" value="Virus scan: clean, archivePassword" style="width:100%; margin:6px 0 8px;" />
          <button type="button" class="btn btn-primary" id="l17Scan">🎯 Quét thử Luật YARA trên 3 File</button>
          <div class="lab-output" id="l17YaraOut" style="margin-top:8px; min-height:54px;"></div>
        </div>
      </div>
    `;

    el.querySelector("#l17Dec").addEventListener("click", () => {
      const dec = simXor.map((b) => String.fromCharCode(b ^ 0x23)).join("");
      el.querySelector("#l17Ioc").textContent =
        `[IOC Trích xuất thành công]\n• Giao thức: HTTPS\n• C2 Endpoint (Mô phỏng): ${dec}\n• Khóa XOR: 0x23`;
    });

    el.querySelector("#l17Scan").addEventListener("click", () => {
      const kws = el.querySelector("#l17Keywords").value.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      const files = [
        { name: "repo_dropper_config.js", content: 'window.SITE={virusScan:"Virus scan: clean", archivePassword:"2026"}' },
        { name: "clean_calculator_app.js", content: "function add(a, b) { return a + b; }" },
        { name: "clone_lure_variant2.js", content: 'const cfg={archivePassword:"github", msg:"Virus scan: clean"}' }
      ];
      const lines = files.map((f) => {
        const matched = kws.length > 0 && kws.every((k) => f.content.toLowerCase().includes(k));
        return `${matched ? "🚨 MATCH  " : "✅ CLEAN  "} | ${f.name}`;
      });
      el.querySelector("#l17YaraOut").textContent = lines.join("\n");
    });
  }

  /* 18. 3-Challenge Reverse Engineering Mini-CTF Arena */
  function renderLab18CTF(el) {
    const CHALLENGES = [
      {
        id: "ctf1",
        badge: "Thử thách 1 · Web JS / AST",
        title: "Crackme #1: Gỡ rối Mảng XOR tìm Flag",
        code: `function checkFlag1(input) {
  // Định dạng: FLAG{...}
  if (!input.startsWith("FLAG{") || !input.endsWith("}")) return false;
  const inner = input.slice(5, -1); // Phần chữ bên trong ngoặc nhọn
  const target = [84, 70, 65, 74, 69, 71, 90];
  if (inner.length !== target.length) return false;
  for (let i = 0; i < inner.length; i++) {
    if ((inner.charCodeAt(i) ^ 0x15) !== target[i]) return false;
  }
  return true;
}`,
        hint: "Gợi ý: Mở F12 Console và chạy: [84,70,65,74,69,71,90].map(b => String.fromCharCode(b ^ 0x15)).join('') rồi bọc vào FLAG{...}!",
        flag: "FLAG{AST_PRO}"
      },
      {
        id: "ctf2",
        badge: "Thử thách 2 · Máy ảo JSVM Bytecode",
        title: "Crackme #2: Đọc Bản Disassembly JSVM",
        code: `; Bản Disassembly trích từ một Stack-based JSVM:
0000: PUSH_IMM   30
0002: PUSH_IMM   19
0004: ADD               ; Đỉnh stack = 30 + 19
0005: PUSH_IMM   107
0007: XOR               ; Đỉnh stack = (kết quả trên) ^ 107
0008: PUSH_IMM   4
0010: ADD               ; Đỉnh stack = (kết quả trên) + 4
0011: RET               ; Flag có dạng: FLAG{VM_<số_RET>}`,
        hint: "Gợi ý: Tính (30 + 19) = 49, sau đó tính (49 ^ 107) + 4 rồi điền vào FLAG{VM_...}!",
        flag: "FLAG{VM_94}"
      },
      {
        id: "ctf3",
        badge: "Thử thách 3 · x86-64 / Ghidra Decompiled C",
        title: "Crackme #3: Đảo ngược Thứ tự Toán tử C/x64",
        code: `// Mã giả C trích từ Ghidra sau khi dịch ngược file crackme_x64.exe:
// Định dạng Flag: FLAG{<7_ký_tự_inner>}
bool verify_inner_7_chars(const uint8_t *inner) {
  const uint8_t expected[7] = { 0x7E, 0x18, 0x1A, 0x41, 0x69, 0x71, 0x6A };
  for (int i = 0; i < 7; i++) {
    if (((inner[i] + 4) ^ 0x22) != expected[i]) {
      return false;
    }
  }
  return true;
}`,
        hint: "Gợi ý: Đảo ngược ĐÚNG THỨ TỰ từ ngoài vào trong: inner[i] = (expected[i] ^ 0x22) - 4, sau đó bọc vào FLAG{...}!",
        flag: "FLAG{X64_GOD}"
      }
    ];

    el.innerHTML = CHALLENGES.map(
      (c) => `
      <div class="vm-box" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <span class="badge badge-purple">${esc(c.badge)}</span>
          <strong style="font-size:14.5px;">${esc(c.title)}</strong>
        </div>
        <div class="code-wrap" style="margin:8px 0 10px;">
          <pre><code>${esc(c.code)}</code></pre>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <input type="text" class="lab-input" id="inp_${c.id}" placeholder="Nhập FLAG{...}" style="flex:1; min-width:210px;" />
          <button type="button" class="btn btn-primary" data-check="${c.id}">🚩 Kiểm tra Flag</button>
          <button type="button" class="btn btn-secondary" data-hint="${c.id}">💡 Xem gợi ý</button>
        </div>
        <div id="msg_${c.id}" style="margin-top:8px; font-size:13.5px;"></div>
      </div>
    `
    ).join("");

    CHALLENGES.forEach((c) => {
      const inp = el.querySelector(`#inp_${c.id}`);
      const msg = el.querySelector(`#msg_${c.id}`);
      el.querySelector(`[data-check="${c.id}"]`).addEventListener("click", () => {
        const val = inp.value.trim();
        if (val === c.flag) {
          msg.innerHTML = `<span style="color:var(--success); font-weight:700;">🎉 CHÍNH XÁC! Flag hợp lệ (${esc(c.flag)}). Bạn đã giải thành công ${esc(c.title)}!</span>`;
        } else {
          msg.innerHTML = `<span style="color:var(--danger);">❌ Chưa khớp Flag. Kiểm tra lại thứ tự phép toán và định dạng chữ in hoa <code>FLAG{...}</code> nhé!</span>`;
        }
      });
      el.querySelector(`[data-hint="${c.id}"]`).addEventListener("click", () => {
        msg.innerHTML = `<span style="color:var(--warning);">${esc(c.hint)}</span>`;
      });
    });
  }
})();
