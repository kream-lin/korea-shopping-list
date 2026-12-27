{
  const KEY = "kr-shopping-v1";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const won = (n) => "₩" + n.toLocaleString("en-US");
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const src = (img) => `img/${img}.webp`;

  // ---------- 資料 ----------
  const okRecord = (r) => r && typeof r.id === "string" && ITEMS.some((i) => i.id === r.item) &&
    Number.isSafeInteger(r.krw) && r.krw > 0 && Number.isSafeInteger(r.qty) && r.qty > 0 && !Number.isNaN(Date.parse(r.at));
  const clean = (d) => ({
    records: (Array.isArray(d?.records) ? d.records : []).filter(okRecord)
      .map((r) => ({ id: r.id, item: r.item, opt: r.opt ? String(r.opt) : undefined, krw: r.krw, qty: r.qty, store: String(r.store || "").slice(0, 40), at: r.at })),
    pick: d?.pick && typeof d.pick === "object" ? d.pick : {},
  });
  const load = () => {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(null); }
  };
  const BALLOONS = `<svg class="balloons" viewBox="0 0 108 44" width="108" height="44" aria-hidden="true">${[["#8dc8e0", 18], ["#f7b1b9", 54], ["#f3d27a", 90]].map(([c, x]) => `<g transform="translate(${x} 17)"><g stroke="#fff" stroke-width="7" stroke-linejoin="round"><ellipse rx="11" ry="13" fill="#fff"/><path d="M0 14q-4 6 0 11" fill="none"/></g><g stroke="#8e6461" stroke-width="2"><path d="M0 14q-4 6 0 11" fill="none"/><ellipse rx="11" ry="13" fill="${c}"/><path d="M-3 16L0 12.500 3 16z" fill="${c}"/></g><path d="M-5-5q1-3 4-4" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>`).join("")}</svg>`;

  let state = load();
  let filter = "all";
  let editing = null; // 正在修改的記錄 id
  let current = null; // 對話框裡的商品

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      navigator.storage?.persist?.();
      $("warn").hidden = true;
      return true;
    } catch {
      $("warn").textContent = "這個瀏覽器不讓網站存資料（可能是無痕模式），關掉頁面後記錄會消失。請改用一般模式開啟。";
      $("warn").hidden = false;
      return false;
    }
  };

  const optOf = (item, id) => item.options?.find((o) => o.id === id) || item.options?.[0];
  // 有候選商品的項目，顯示目前選的那一款
  const view = (item, optId = state.pick[item.id]) => (item.options ? { ...item, ...optOf(item, optId), id: item.id } : item);
  const recsOf = (item) => state.records.filter((r) => r.item === item.id);
  const got = (item) => sum(recsOf(item), (r) => r.qty);
  const isDone = (item) => got(item) >= (item.need || 1);
  const itemOf = (r) => ITEMS.find((i) => i.id === r.item);
  const day = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };

  // ---------- 畫面 ----------
  const badge = (item) => {
    const n = got(item);
    if (isDone(item)) return `<span class="badge on">${item.need ? "買到了" : `買了 ${n} 件`}</span>`;
    return `<span class="badge">${!item.need ? "不限" : n ? `${n} / ${item.need} 件` : `×${item.need}`}</span>`;
  };
  const action = (item) => {
    const paid = sum(recsOf(item), (r) => r.krw);
    return `${paid ? `<p class="price">${won(paid)}</p>` : ""}
      <button type="button" class="${isDone(item) ? "sub" : "buy"}" data-open="${item.id}">${isDone(item) ? "看記錄" : paid ? "再記一筆" : "買到了"}</button>`;
  };
  const card = (item) => {
    if (item.options) {
      const v = view(item);
      const now = optOf(item, state.pick[item.id]).id;
      return `<article class="pick">${badge(item)}
        <img class="main" src="${src(v.img)}" alt="" width="560" height="560">
        <div class="side">
          <p class="lead">幫媽媽挑了三款，點圖選要買的那款</p>
          <div class="opts" role="radiogroup" aria-label="${esc(item.name)}候選">${item.options.map((o) => `
            <label><input type="radio" name="${item.id}" value="${o.id}" ${o.id === now ? "checked" : ""}><img src="${src(o.img)}" alt="${esc(o.name)}" width="100" height="100"><span>${esc(o.tag)}</span></label>`).join("")}</div>
          <h3>${esc(v.name)}</h3><p class="sub-t">${esc(v.sub)}</p>
          <p class="spec">${esc(v.spec)}｜${esc(v.price)}</p><p class="why">${esc(v.why)}</p>
          ${action(item)}</div></article>`;
    }
    return `<article class="card">${badge(item)}
      <button type="button" class="pic" data-open="${item.id}" aria-label="看 ${esc(item.name)} 大圖"><img src="${src(item.img)}" alt="" width="280" height="280"></button>
      <div class="info"><h3>${esc(item.name)}</h3><p class="sub-t">${esc(item.sub)}</p><p class="spec">${esc(item.spec)}</p>${action(item)}</div></article>`;
  };
  const recordRow = (r) => {
    const v = view(itemOf(r), r.opt);
    return `<li><button type="button" data-edit="${esc(r.id)}"><img src="${src(v.img)}" alt="" width="52" height="52">
      <span><span class="n">${esc(v.name)}</span><span class="sub-t">${[day(r.at), `${r.qty} 件`, r.store].filter(Boolean).map(esc).join("・")}</span></span>
      <strong>${won(r.krw)}</strong></button></li>`;
  };

  const render = () => {
    const done = ITEMS.filter(isDone).length;
    $("total").textContent = won(sum(state.records, (r) => r.krw));
    $("progress").textContent = done === ITEMS.length ? `${ITEMS.length} 項全部買到了` : `${ITEMS.length} 項買到 ${done} 項`;
    $("count").textContent = state.records.length || "";
    document.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === filter));

    $("groups").innerHTML = PEOPLE.map((p) => {
      const all = ITEMS.filter((i) => i.who === p.id);
      const items = all.filter((i) => filter === "all" || (filter === "done") === isDone(i));
      if (!items.length) return "";
      return `<section class="band ${p.id}"><header><span class="bubble">買到 ${all.filter(isDone).length} / ${all.length}</span><h2 class="big">${esc(p.name)}</h2>${BALLOONS}</header>
        <div class="cards">${items.map(card).join("")}</div></section>`;
    }).join("") || `<div class="page"><p class="empty">${filter === "done" ? "還沒有買到的商品。買到時按「買到了」，記下韓幣金額。" : "全部買齊了！"}</p></div>`;

    $("sums").innerHTML = PEOPLE.map((p) => {
      const t = sum(state.records.filter((r) => itemOf(r).who === p.id), (r) => r.krw);
      return `<div class="sum ${p.id}">${esc(p.name)}<strong>${won(t)}</strong></div>`;
    }).join("");
    $("rec-list").innerHTML = state.records.length
      ? `<ul class="recs">${[...state.records].sort((a, b) => b.at.localeCompare(a.at)).map(recordRow).join("")}</ul>`
      : `<p class="empty">還沒有記錄。買到商品後，金額會列在這裡。</p>`;
  };

  const route = () => {
    const rec = location.hash === "#records";
    $("view-list").hidden = rec;
    $("view-records").hidden = !rec;
    document.querySelectorAll(".bar a").forEach((a) => {
      if ((a.hash === "#records") === rec) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    scrollTo(0, 0);
  };

  // ---------- 記帳對話框 ----------
  const digits = (s) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/\D/g, "");
  const setMoney = (n) => { $("krw").value = n ? Number(n).toLocaleString("en-US") : ""; };

  const fill = (rec) => {
    editing = rec?.id || null;
    const v = view(current, rec?.opt);
    $("d-img").src = src(v.img);
    $("d-img").alt = v.name;
    $("d-name").textContent = v.name;
    $("d-sub").textContent = v.sub;
    $("d-spec").textContent = v.price ? `${v.spec}｜${v.price}` : v.spec;
    $("d-tip").textContent = v.tip || "";
    $("d-title").textContent = rec ? "修改這筆記錄" : recsOf(current).length ? "再記一筆" : "記錄這次購買";
    $("save").textContent = rec ? "儲存修改" : "記下來";
    setMoney(rec?.krw);
    $("qty").value = rec?.qty || Math.max(1, (current.need || 1) - got(current));
    $("store").value = rec?.store || "";
    $("err").textContent = "";
    $("stores").innerHTML = [...new Set(state.records.map((r) => r.store).filter(Boolean))].map((s) => `<option value="${esc(s)}">`).join("");
    const past = recsOf(current);
    $("d-past").innerHTML = past.length ? `<ul class="recs">${past.map((r) => `<li class="line"><span>${won(r.krw)}<span class="sub-t">・${r.qty} 件・${day(r.at)}${r.store ? "・" + esc(r.store) : ""}</span></span>
      <button type="button" data-edit="${esc(r.id)}">修改</button><button type="button" data-del="${esc(r.id)}">刪除</button></li>`).join("")}</ul>` : "";
  };
  const open = (item, rec) => {
    current = item;
    fill(rec);
    if (!$("dlg").open) $("dlg").showModal();
    $("dlg").scrollTop = 0;
  };

  let timer;
  let undo = null;
  const toast = (text, back) => {
    clearTimeout(timer);
    undo = back || null;
    $("toast").firstElementChild.textContent = text;
    $("toast").lastElementChild.hidden = !back;
    $("toast").hidden = false;
    timer = setTimeout(() => { $("toast").hidden = true; }, back ? 7000 : 3000);
  };
  const change = (next, text) => {
    const before = state;
    state = { ...state, ...next };
    save();
    render();
    toast(text, () => { state = before; save(); render(); });
  };

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const krw = Number(digits($("krw").value));
    const qty = Number(digits($("qty").value));
    if (!krw || krw > 1e9) { $("err").textContent = "請填這次付的韓幣金額。"; $("krw").focus(); return; }
    if (!qty || qty > 999) { $("err").textContent = "數量至少要 1 件。"; $("qty").focus(); return; }
    const store = $("store").value.trim();
    const v = view(current);
    if (editing) {
      change({ records: state.records.map((r) => (r.id === editing ? { ...r, krw, qty, store } : r)) }, "已更新記錄");
    } else {
      const rec = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), item: current.id, krw, qty, store, at: new Date().toISOString() };
      if (current.options) rec.opt = optOf(current, state.pick[current.id]).id;
      change({ records: [...state.records, rec] }, `記下 ${v.name} ${won(krw)}`);
    }
    $("dlg").close();
  });
  $("krw").addEventListener("input", () => {
    const el = $("krw");
    const right = digits(el.value.slice(el.selectionStart)).length;
    setMoney(digits(el.value).slice(0, 10));
    let p = el.value.length;
    for (let n = right; n > 0 && p > 0; p--) if (/\d/.test(el.value[p - 1])) n--;
    el.setSelectionRange(p, p);
    $("err").textContent = "";
  });
  const bump = (n) => { $("qty").value = Math.min(999, Math.max(1, (Number(digits($("qty").value)) || 0) + n)); };
  $("minus").addEventListener("click", () => bump(-1));
  $("plus").addEventListener("click", () => bump(1));
  $("close").addEventListener("click", () => $("dlg").close());
  $("dlg").addEventListener("click", (e) => { if (e.target === $("dlg")) $("dlg").close(); });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open],[data-edit],[data-del],[data-f]");
    if (!b) return;
    const { open: o, edit, del, f } = b.dataset;
    if (f) { filter = f; render(); }
    if (o) open(ITEMS.find((i) => i.id === o));
    if (edit) { const r = state.records.find((x) => x.id === edit); if (r) { open(itemOf(r), r); $("krw").focus(); } }
    if (del) {
      change({ records: state.records.filter((r) => r.id !== del) }, "已刪除記錄");
      $("dlg").close();
    }
  });
  $("groups").addEventListener("change", (e) => {
    const item = ITEMS.find((i) => i.options && i.id === e.target.name);
    if (item) { state = { ...state, pick: { ...state.pick, [item.id]: e.target.value } }; save(); render(); document.querySelector(`[name="${item.id}"]:checked`)?.focus(); }
  });
  $("toast").lastElementChild.addEventListener("click", () => { undo?.(); $("toast").hidden = true; });

  // ---------- 備份 ----------
  const asText = () => PEOPLE.map((p) => {
    const rs = state.records.filter((r) => itemOf(r).who === p.id);
    if (!rs.length) return "";
    return [`【${p.name}】${won(sum(rs, (r) => r.krw))}`, ...rs.map((r) => `${view(itemOf(r), r.opt).name} ×${r.qty} ${won(r.krw)}`)].join("\n");
  }).filter(Boolean).concat(`合計 ${won(sum(state.records, (r) => r.krw))}`).join("\n\n");

  $("copy").addEventListener("click", async () => {
    if (!state.records.length) return toast("還沒有記錄可以複製");
    try { await navigator.clipboard.writeText(asText()); toast("已複製，可以直接貼到 LINE"); } catch { toast("複製失敗，請再試一次"); }
  });
  $("export").addEventListener("click", () => {
    if (!state.records.length) return toast("還沒有記錄可以備份");
    const d = new Date();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    a.download = `韓國代購備份-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  $("restore").addEventListener("click", () => $("import").click());
  $("import").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const d = clean(JSON.parse(await file.text()));
      if (!d.records.length) throw 0;
      // 合併：同一筆以備份為準，現有的其他記錄保留
      const ids = new Set(d.records.map((r) => r.id));
      change({ records: [...state.records.filter((r) => !ids.has(r.id)), ...d.records], pick: { ...state.pick, ...d.pick } }, `已還原 ${d.records.length} 筆記錄`);
    } catch { toast("這個檔案不是這個網站的備份"); }
  });

  addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); render(); } });
  addEventListener("hashchange", route);
  render();
  route();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
}
