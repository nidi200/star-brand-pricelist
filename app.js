var CFG = {
    url: "https://omhvzowwxzokwrofnceh.supabase.co",
    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9taHZ6b3d3eHpva3dyb2ZuY2VoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3Mjg1MTgsImV4cCI6MjExMzMwNDUxOH0.IMzQ5KHQhJ00DvvTqOu8Uc0qLlFh5gBQA6k0DXpuFtg",
  },
  LOGO =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='14' fill='%230b2a6f'/%3E%3Cpath d='M50 12l11 26 28 2-21 18 7 27-25-15-25 15 7-27-21-18 28-2z' fill='%23fff'/%3E%3C/svg%3E",
  sb = supabase.createClient(CFG.url, CFG.key),
  S = {
    me: null,
    tab: "home",
    page: null,
    q: "",
    fp: "",
    fc: "",
    products: [],
    lists: [],
    profiles: [],
    listId: null,
    imgs: {},
    pend: 0,
    live: !1,
    syncAt: null,
    lastInput: 0,
    err: "",
    stat: "",
    af: { actor: "", model: "", from: "", to: "" },
    cmpOut: "",
    cap: { listAccess: false },
    pick: null,
    cmp: !1,
    all: null,
    cq: "",
    cpg: "",
    aq: "",
    alim: 30,
    bulkRes: null,
  },
  ch = null,
  rT = null,
  imgBusy = !1;
function $(s) {
  return document.querySelector(s);
}
function esc(x) {
  return String(null == x ? "" : x).replace(/[&<>"']/g, function (c) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c];
  });
}
function norm(s) {
  return String(s || "")
    .toUpperCase()
    .replace(/[\s\-]/g, "");
}
function role() {
  return S.me ? S.me.role : "none";
}
function canEdit() {
  return "admin" === role() || "editor" === role();
}
function isAdmin() {
  return "admin" === role();
}
function fmt(d) {
  return d
    ? new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";
}
function money(v) {
  return null == v || "" === v ? "-" : Number(v).toFixed(2);
}
function toast(t) {
  var e = $("#toast");
  ((e.textContent = t),
    (e.style.display = "block"),
    clearTimeout(toast.t),
    (toast.t = setTimeout(function () {
      e.style.display = "none";
    }, 3500)));
}
function userMail(u) {
  return String(u).trim().toLowerCase() + "@pricelist.local";
}
function curList() {
  return S.lists.filter(function (l) {
    return l.id === S.listId;
  })[0];
}
function sortP() {
  S.products.sort(function (a, b) {
    return a.page - b.page || a.sort - b.sort;
  });
}
function pages() {
  var o = {};
  return (
    S.products.forEach(function (p) {
      o[p.page] = 1;
    }),
    Object.keys(o)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      })
  );
}
function cats() {
  var o = {};
  return (
    S.products.forEach(function (p) {
      p.category && (o[p.category] = 1);
    }),
    Object.keys(o).sort()
  );
}
function statusPill() {
  var t,
    k = "ok";
  return (
    S.pend > 0
      ? ((k = "busy"), (t = "Saving..."))
      : S.stat && "bad" === S.stat.k
        ? ((k = "bad"), (t = S.stat.t))
        : navigator.onLine
          ? S.live
            ? (t =
                "Live • synced " +
                (S.syncAt ? S.syncAt.toLocaleTimeString("en-GB") : ""))
            : ((k = "busy"), (t = "Not live - tap to refresh"))
          : ((k = "bad"), (t = "Offline - changes NOT saved")),
    { k: k, t: t }
  );
}
function paintStatus() {
  var p = $("#pill");
  if (p) {
    var s = statusPill();
    ((p.className = "pill " + s.k), (p.textContent = s.t));
  }
}
function bad(t) {
  ((S.stat = { k: "bad", t: t }), paintStatus());
}
function clearBad() {
  ((S.stat = null), paintStatus());
}
function synced() {
  ((S.syncAt = new Date()), (S.stat = null), paintStatus());
}
async function start() {
  try {
    if ((await sb.auth.getSession()).data.session) return void (await enter());
  } catch (e) {}
  showLogin();
}
async function showLogin() {
  cleanup();
  var need = !1;
  try {
    need = !0 === (await sb.rpc("needs_setup")).data;
  } catch (e) {}
  $("#app").innerHTML = need ? setupView() : loginView();
}
function loginView() {
  return (
    '<div class="center"><div style="text-align:center"><img src="' +
    LOGO +
    '" height="54" style="border-radius:10px"><h2>Star Brand Price List</h2></div><div class="card"><label>Username</label><input id="lu" autocapitalize="none" autocomplete="username"><label>Password</label><input id="lp" type="password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')doLogin()"><div class="err" id="er">' +
    esc(S.err) +
    '</div><div class="acts"><button class="btn" onclick="doLogin()">Login</button></div></div><div class="small" style="text-align:center">Forgot your password? Ask the Admin to reset it.</div></div>'
  );
}
function setupView() {
  return (
    '<div class="center"><div style="text-align:center"><img src="' +
    LOGO +
    '" height="54" style="border-radius:10px"><h2>First-time setup</h2></div><div class="card"><div class="small">Create the main Admin account. You need the one-time setup code from Claude.</div><label>Setup code</label><input id="sc" autocapitalize="characters"><label>Your name</label><input id="sn"><label>Username (letters, numbers)</label><input id="su" autocapitalize="none"><label>Password (8+ characters)</label><input id="sp" type="password" autocomplete="new-password"><div class="err" id="er"></div><div class="acts"><button class="btn" onclick="doSetup()">Create main Admin</button></div></div></div>'
  );
}
async function doSetup() {
  var er = $("#er");
  er.textContent = "Creating...";
  var r = await fn(
    {
      action: "bootstrap",
      code: $("#sc").value,
      full_name: $("#sn").value,
      username: $("#su").value,
      password: $("#sp").value,
    },
    !0,
  );
  if (r.ok) {
    var u = $("#su").value,
      p = $("#sp").value;
    ((S.err = ""), await login(u, p));
  } else er.textContent = r.error || "Could not create";
}
async function doLogin() {
  ((S.err = ""),
    ($("#er").textContent = "Checking..."),
    await login($("#lu").value, $("#lp").value));
}
async function login(u, p) {
  if (u && p) {
    var r;
    try {
      r = await sb.auth.signInWithPassword({ email: userMail(u), password: p });
    } catch (e) {
      return void ($("#er").textContent = "No internet connection.");
    }
    r.error
      ? ($("#er").textContent = /network|fetch/i.test(r.error.message)
          ? "No internet connection."
          : "Wrong username or password.")
      : await enter();
  } else $("#er").textContent = "Enter username and password.";
}
async function enter() {
  var t;
  try {
    t = await sb.rpc("touch_login");
  } catch (e) {
    return showOffline();
  }
  if (t.error || !t.data || !t.data.ok)
    return (
      await sb.auth.signOut(),
      (S.err = "This account is deactivated or not allowed."),
      showLogin()
    );
  ((S.me = t.data.profile), (S.tab = "home"), (S.err = ""));
  try {
    await loadAll();
  } catch (e) {
    return showOffline();
  }
  (subscribe(), render());
}
function showOffline() {
  $("#app").innerHTML =
    '<div class="center"><div class="card"><h2>No internet</h2><p class="small">Could not reach the online price list. Your changes are never saved without internet.</p><div class="acts"><button class="btn" onclick="start()">Try again</button></div></div></div>';
}
async function logout() {
  (await sb.auth.signOut(), (S.err = ""), showLogin());
}
function cleanup() {
  if (ch) {
    try {
      sb.removeChannel(ch);
    } catch (e) {}
    ch = null;
  }
  ((S.live = !1),
    (S.me = null),
    (S.products = []),
    (S.lists = []),
    (S.profiles = []),
    (S.pick = null),
    (S.cmp = !1),
    (S.all = null));
}
async function fn(body, anon) {
  var tok = CFG.key;
  if (!anon) {
    var s = (await sb.auth.getSession()).data.session;
    s && (tok = s.access_token);
  }
  try {
    var r = await fetch(CFG.url + "/functions/v1/admin-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: CFG.key,
          Authorization: "Bearer " + tok,
        },
        body: JSON.stringify(body),
      }),
      j = await r.json().catch(function () {
        return {};
      });
    return r.ok && j.ok
      ? { ok: !0 }
      : { ok: !1, error: j.error || "Server error " + r.status };
  } catch (e) {
    return { ok: !1, error: "No internet connection." };
  }
}
async function fn2(body) {
  var s = (await sb.auth.getSession()).data.session,
    tok = s ? s.access_token : CFG.key;
  try {
    var r = await fetch(CFG.url + "/functions/v1/admin-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: CFG.key,
          Authorization: "Bearer " + tok,
        },
        body: JSON.stringify(body),
      }),
      j = await r.json().catch(function () {
        return {};
      });
    return r.ok && j.ok
      ? j
      : { ok: !1, error: j.error || "Server error " + r.status };
  } catch (e) {
    return { ok: !1, error: "No internet connection." };
  }
}
function short(n) {
  return (
    String(n).replace(/^\s*G\s*Star(\s*Price\s*List)?\s*/i, "") || String(n)
  );
}
function boxes(pfx, sel) {
  return S.lists
    .map(function (l) {
      return (
        '<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" data-lb="' +
        pfx +
        '" value="' +
        l.id +
        '"' +
        (sel.indexOf(l.id) >= 0 ? " checked" : "") +
        ' style="width:auto"> ' +
        esc(l.name) +
        "</label>"
      );
    })
    .join("");
}
function getLists(pfx) {
  return Array.prototype.map.call(
    document.querySelectorAll('input[data-lb="' + pfx + '"]:checked'),
    function (x) {
      return x.value;
    },
  );
}
function csvq(v) {
  return '"' + String(null == v ? "" : v).replace(/"/g, '""') + '"';
}
function lname(ids) {
  return (ids || [])
    .map(function (i) {
      var l = S.lists.filter(function (x) {
        return x.id === i;
      })[0];
      return l ? short(l.name) : null;
    })
    .filter(Boolean)
    .join(", ");
}
function dl2(name, text) {
  var b = new Blob(["\ufeff" + text], { type: "text/csv" }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1500);
}
async function fetchProducts(id) {
  for (var out = [], a = 0; ;) {
    var r = await sb
      .from("products")
      .select("*")
      .eq("list_id", id)
      .order("page")
      .order("sort")
      .range(a, a + 999);
    if (r.error) throw r.error;
    if (((out = out.concat(r.data)), r.data.length < 1e3)) break;
    a += 1e3;
  }
  return out;
}
async function loadAll() {
  S.all = null;
  var l = await sb.from("price_lists").select("*").order("created_at");
  if (l.error) throw l.error;
  S.lists = l.data;
  var has = function (id) {
    return (
      !!id &&
      S.lists.some(function (x) {
        return x.id === id;
      })
    );
  };
  var c =
    S.lists.filter(function (x) {
      return x.is_current;
    })[0] || S.lists[0];
  if (has(S.pick)) S.listId = S.pick;
  else if (!has(S.listId)) S.listId = c ? c.id : null;
  S.products = S.listId ? await fetchProducts(S.listId) : [];
  if (isAdmin()) {
    var p = await sb.from("profiles").select("*").order("created_at");
    if (!p.error) {
      S.profiles = p.data;
      S.cap.listAccess = p.data.length
        ? "list_ids" in p.data[0]
        : S.cap.listAccess;
    }
  }
  var pg = pages();
  pg.indexOf(S.page) < 0 && (S.page = pg[0] || null);
  synced();
}
async function refresh() {
  try {
    (await loadAll(), toast("Refreshed"), render());
  } catch (e) {
    bad("Offline - could not refresh");
  }
}
function subscribe() {
  if (ch)
    try {
      sb.removeChannel(ch);
    } catch (e) {}
  ch = sb
    .channel("pl-" + Date.now())
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "products" },
      onProd,
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "price_lists" },
      onList,
    )
    .subscribe(function (st) {
      var was = S.live;
      ((S.live = "SUBSCRIBED" === st),
        paintStatus(),
        S.live &&
          !1 === was &&
          S.me &&
          S.subOnce &&
          loadAll()
            .then(render)
            .catch(function () {}),
        S.live && (S.subOnce = !0));
    });
}
function onProd(p) {
  var n = p.new,
    o = p.old;
  if ("DELETE" === p.eventType)
    S.products = S.products.filter(function (x) {
      return x.id !== o.id;
    });
  else {
    if (!n || n.list_id !== S.listId) return;
    var i = S.products.findIndex(function (x) {
      return x.id === n.id;
    });
    if (i < 0) S.products.push(n);
    else {
      if (!(n.version >= S.products[i].version)) return;
      S.products[i] = n;
    }
    sortP();
  }
  S.cmp && (S.all = null);
  (synced(), softRender());
}
async function onList() {
  try {
    var l = await sb.from("price_lists").select("*").order("created_at");
    if (l.error) return;
    S.lists = l.data;
    S.all = null;
    if (S.lists.length < 2) S.cmp = !1;
    if (
      S.pick &&
      !S.lists.some(function (x) {
        return x.id === S.pick;
      })
    )
      S.pick = null;
    var c =
      S.lists.filter(function (x) {
        return x.is_current;
      })[0] || S.lists[0];
    var want = S.pick || (c && c.id) || null;
    if (want !== S.listId) {
      S.listId = want;
      S.products = want ? await fetchProducts(want) : [];
      S.page = pages()[0] || null;
      if (!S.pick && want) toast("The Admin switched the price list");
    }
    synced();
    softRender();
  } catch (e) {}
}
function typing() {
  var a = document.activeElement;
  return (
    (a &&
      "INPUT" === a.tagName &&
      a.closest &&
      a.closest(".g") &&
      Date.now() - S.lastInput < 4e3) ||
    "" !== $("#modal").innerHTML
  );
}
function softRender() {
  if ((clearTimeout(rT), typing())) rT = setTimeout(softRender, 1500);
  else {
    var y = window.scrollY,
      w = document.querySelector(".wrap"),
      sl = w ? w.scrollLeft : 0;
    (render(),
      window.scrollTo(0, y),
      (w = document.querySelector(".wrap")) && (w.scrollLeft = sl));
  }
}
function imgTag(path, cls) {
  return path
    ? '<img data-p="' +
        esc(path) +
        '" class="' +
        (cls || "") +
        '" src="' +
        (S.imgs[path] || "") +
        '" alt="">'
    : '<div class="noimg"></div>';
}
async function fillImages() {
  if (!imgBusy) {
    var miss = {};
    document.querySelectorAll("img[data-p]").forEach(function (i) {
      var p = i.getAttribute("data-p");
      S.imgs[p] ? (i.src = S.imgs[p]) : (miss[p] = 1);
    });
    var l = Object.keys(miss);
    if (l.length) {
      imgBusy = !0;
      try {
        for (var a = 0; a < l.length; a += 100) {
          var r = await sb.storage
            .from("product-images")
            .createSignedUrls(l.slice(a, a + 100), 3600);
          r.data &&
            r.data.forEach(function (d) {
              d.signedUrl && (S.imgs[d.path] = d.signedUrl);
            });
        }
      } catch (e) {}
      ((imgBusy = !1),
        document.querySelectorAll("img[data-p]").forEach(function (i) {
          var u = S.imgs[i.getAttribute("data-p")];
          u && (i.src = u);
        }));
    }
  }
}
function resizeImg(file, max) {
  return new Promise(function (res, rej) {
    var fr = new FileReader();
    ((fr.onload = function () {
      var im = new Image();
      ((im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        ((c.width = Math.round(im.width * k)),
          (c.height = Math.round(im.height * k)));
        var x = c.getContext("2d");
        ((x.fillStyle = "#fff"),
          x.fillRect(0, 0, c.width, c.height),
          x.drawImage(im, 0, 0, c.width, c.height),
          c.toBlob(
            function (b) {
              b ? res(b) : rej(new Error("resize"));
            },
            "image/jpeg",
            0.85,
          ));
      }),
        (im.onerror = rej),
        (im.src = fr.result));
    }),
      (fr.onerror = rej),
      fr.readAsDataURL(file));
  });
}
async function uploadBlob(b) {
  var path =
      (crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random().toString(16).slice(2)) + ".jpg",
    r = await sb.storage
      .from("product-images")
      .upload(path, b, { contentType: "image/jpeg" });
  if (r.error) throw r.error;
  return path;
}
async function rpcSave(patch, base) {
  (S.pend++, paintStatus());
  try {
    var r = await sb.rpc("save_product", { p: patch, base: base });
    if ((S.pend--, r.error))
      return /fetch|network|load failed/i.test(r.error.message) ||
        !navigator.onLine
        ? (bad("Offline - change NOT saved"), { ok: !1, error: "offline" })
        : (bad("Error: " + r.error.message),
          { ok: !1, error: r.error.message });
    var d = r.data;
    if (d.ok) {
      var i = S.products.findIndex(function (x) {
        return x.id === d.product.id;
      });
      return (
        i < 0 ? S.products.push(d.product) : (S.products[i] = d.product),
        sortP(),
        synced(),
        d
      );
    }
    if ("conflict" === d.error) {
      var j = S.products.findIndex(function (x) {
        return x.id === d.current.id;
      });
      return (j >= 0 && (S.products[j] = d.current), synced(), d);
    }
    return (paintStatus(), d);
  } catch (e) {
    return (
      S.pend--,
      bad("Offline - change NOT saved"),
      { ok: !1, error: "offline" }
    );
  }
}
async function cellSet(el) {
  var p = S.products.filter(function (x) {
      return x.id === el.getAttribute("data-id");
    })[0],
    f = el.getAttribute("data-f"),
    v = el.value.trim();
  if (p) {
    var num = "rate" === f || "ctn" === f || "cap_kg" === f;
    if (num)
      if ("" === v) v = null;
      else {
        var n = Number(v.replace(/,/g, ""));
        if (isNaN(n) || n < 0)
          return (
            toast("Please type a valid number."),
            void (el.value = null == p[f] ? "" : p[f])
          );
        v = n;
      }
    if ("model" === f && !v)
      return (toast("Model No. cannot be empty."), void (el.value = p.model));
    if (!(
      v === p[f] ||
      (num && null != v && null != p[f] && Number(p[f]) === v)
    )) {
      var patch = { id: p.id };
      patch[f] = v;
      var r = await rpcSave(patch, p.version);
      r.ok
        ? ((el.value =
            "rate" === f && null != r.product.rate
              ? Number(r.product.rate).toFixed(2)
              : null == r.product[f]
                ? ""
                : r.product[f]),
          toast("Saved (confirmed by server)"))
        : "conflict" === r.error
          ? (alert(
              "Someone else changed this product at the same time.\nYour change was NOT saved. The latest version is now shown.",
            ),
            render())
          : (alert(
              "Not saved: " +
                ("forbidden" === r.error
                  ? "you do not have permission to edit."
                  : r.error),
            ),
            render());
    }
  }
}
function cellKey(e, el) {
  if ("Enter" === e.key) {
    e.preventDefault();
    var f = el.getAttribute("data-f"),
      a = [].slice.call(document.querySelectorAll('input[data-f="' + f + '"]')),
      i = a.indexOf(el);
    el.blur();
    var n = a[i + 1];
    n && (n.focus(), n.select());
  }
}
async function catSet(page, old, val) {
  val = val.trim();
  var rows = S.products.filter(function (p) {
    return p.page === page && p.category === old;
  });
  if (val !== old) {
    for (var i = 0; i < rows.length; i++) {
      var r = await rpcSave({ id: rows[i].id, category: val }, rows[i].version);
      if (!r.ok) {
        alert("Could not rename the heading: " + (r.error || "conflict"));
        break;
      }
    }
    render();
  }
}
async function delRow(id) {
  var p = S.products.filter(function (x) {
    return x.id === id;
  })[0];
  if (
    p &&
    confirm(
      'Delete "' +
        p.model +
        '" from the price list? This is recorded in the activity log.',
    )
  ) {
    var r;
    (S.pend++, paintStatus());
    try {
      r = await sb.rpc("delete_product", { pid: id, base: p.version });
    } catch (e) {
      return (S.pend--, void bad("Offline - NOT deleted"));
    }
    if ((S.pend--, r.error || !r.data.ok)) {
      var d = r.data;
      if (d && "conflict" === d.error) {
        alert(
          "This product was changed by someone else. It was NOT deleted. Latest version shown.",
        );
        var j = S.products.findIndex(function (x) {
          return x.id === id;
        });
        j >= 0 && (S.products[j] = d.current);
      } else alert("Not deleted: " + (r.error ? r.error.message : d.error));
      return (paintStatus(), void render());
    }
    ((S.products = S.products.filter(function (x) {
      return x.id !== id;
    })),
      synced(),
      closeM(),
      render(),
      toast("Deleted"));
  }
}
async function chImg(id) {
  var p = S.products.filter(function (x) {
    return x.id === id;
  })[0];
  if (p) {
    var inp = document.createElement("input");
    ((inp.type = "file"),
      (inp.accept = "image/*"),
      (inp.onchange = async function () {
        var f = inp.files[0];
        if (f)
          try {
            toast("Uploading photo...");
            for (
              var path = await uploadBlob(await resizeImg(f, 420)),
                old = p.image_path,
                grp = S.products.filter(function (x) {
                  return (
                    x.page === p.page &&
                    x.category === p.category &&
                    x.image_path === old
                  );
                }),
                i = 0;
              i < grp.length;
              i++
            )
              await rpcSave(
                { id: grp[i].id, image_path: path },
                grp[i].version,
              );
            (render(), toast("Photo changed"));
          } catch (e) {
            alert("Photo upload failed: " + (e.message || e));
          }
      }),
      inp.click());
  }
}
function navItems() {
  var n = [
    ["home", "Home"],
    ["search", "Search"],
    ["pages", "Pages"],
  ];
  return (
    isAdmin()
      ? n.push(
          ["lists", "Price lists"],
          ["accounts", "Accounts"],
          ["activity", "Activity"],
        )
      : n.push(["activity", "My activity"]),
    n.push(["settings", "Settings"]),
    n
  );
}
function render() {
  if (S.me) {
    var nav = navItems(),
      cl = curList(),
      side = nav
        .map(function (n) {
          return (
            '<button class="n' +
            (S.tab === n[0] ? " on" : "") +
            '" onclick="go(\'' +
            n[0] +
            "')\">" +
            n[1] +
            "</button>"
          );
        })
        .join(""),
      bn = nav
        .map(function (n) {
          return (
            '<button class="' +
            (S.tab === n[0] ? "on" : "") +
            '" onclick="go(\'' +
            n[0] +
            "')\">" +
            n[1] +
            "</button>"
          );
        })
        .join(""),
      body = {
        home: homeView,
        search: searchView,
        pages: pagesView,
        lists: listsView,
        accounts: accountsView,
        activity: activityView,
        settings: settingsView,
      }[S.tab]();
    (($("#app").innerHTML =
      '<div class="shell"><div class="side"><div class="brand"><img src="' +
      LOGO +
      '" alt="">Star Brand</div>' +
      side +
      '</div><div class="main"><div class="top"><div class="t">' +
      esc(cl ? cl.name : "No price list") +
      '</div><span id="pill" class="pill" onclick="refresh()"></span><span class="small">' +
      esc(S.me.full_name || S.me.username) +
      " • " +
      esc(role()) +
      '</span><button class="btn sec sm" onclick="logout()">Logout</button></div><div class="content">' +
      body +
      '</div></div></div><div class="bnav">' +
      bn +
      "</div>"),
      paintStatus(),
      fillImages(),
      "search" === S.tab && showResults(),
      "pages" === S.tab && S.cmp && S.lists.length > 1 && cmpShow(),
      "activity" === S.tab && loadAudit());
  }
}
function go(t) {
  ((S.tab = t), render(), window.scrollTo(0, 0));
}
function chips() {
  if (S.lists.length < 2) return "";
  var h = '<div class="bar" style="flex-wrap:wrap">';
  S.lists.forEach(function (l) {
    var on = !S.cmp && l.id === S.listId;
    h +=
      '<button class="btn ' +
      (on ? "" : "sec ") +
      'sm" onclick="switchTo(\'' +
      l.id +
      '\')">' +
      esc(short(l.name)) +
      "</button>";
  });
  return (
    h +
    '<button class="btn ' +
    (S.cmp ? "" : "sec ") +
    'sm" onclick="switchTo(\'both\')">Both lists</button></div>'
  );
}
async function switchTo(id) {
  if ("both" === id) {
    S.cmp = !0;
    render();
    return;
  }
  S.cmp = !1;
  S.pick = id;
  if (id !== S.listId) {
    try {
      S.listId = id;
      S.products = await fetchProducts(id);
      S.page = pages()[0] || null;
    } catch (e) {
      bad("Could not load that list");
      return;
    }
  }
  render();
  window.scrollTo(0, 0);
}
function cmpBoxHtml() {
  return (
    '<h2>Both price lists</h2><div class="card"><input id="cq" placeholder="Type a code, e.g. 22100J or swivel" autocomplete="off" oninput="S.cq=this.value;cmpDraw()" value="' +
    esc(S.cq || "") +
    '" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px"><div class="bar" style="margin:8px 0 0"><select id="cp" onchange="S.cpg=this.value;cmpDraw()"><option value="">All pages</option></select></div><div class="small" id="cmsg"></div></div><div id="cbox"></div>'
  );
}
async function cmpShow() {
  var box = $("#cbox");
  if (!box) return;
  if (!S.all) {
    box.innerHTML = '<div class="card">Loading both lists...</div>';
    try {
      var a = {};
      for (var i = 0; i < S.lists.length; i++) {
        var id = S.lists[i].id;
        a[id] = id === S.listId ? S.products : await fetchProducts(id);
      }
      S.all = a;
    } catch (e) {
      box.innerHTML =
        '<div class="err">Could not load the lists. Tap the status pill to refresh.</div>';
      return;
    }
  }
  cmpDraw();
}
function cmpDraw() {
  var box = $("#cbox");
  if (!box || !S.all) return;
  var ids = S.lists.map(function (l) {
      return l.id;
    }),
    map = {},
    order = [],
    pgs = {};
  ids.forEach(function (id) {
    (S.all[id] || []).forEach(function (p) {
      pgs[p.page] = 1;
      var k = p.page + "|" + norm(p.model) + "|" + norm(p.size || "");
      var e = map[k];
      if (!e) {
        e = map[k] = { p: p, r: {} };
        order.push(k);
      }
      e.r[id] = p;
    });
  });
  var sel = $("#cp"),
    pl = Object.keys(pgs)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });
  if (sel && sel.options.length !== pl.length + 1) {
    sel.innerHTML =
      '<option value="">All pages</option>' +
      pl
        .map(function (p) {
          return (
            '<option value="' +
            p +
            '"' +
            (String(p) === S.cpg ? " selected" : "") +
            ">Page " +
            p +
            "</option>"
          );
        })
        .join("");
  }
  var t = (S.cq || "")
      .trim()
      .split(/\s+/)
      .map(norm)
      .filter(Boolean),
    pf = S.cpg || "";
  var a = order.filter(function (k) {
    var p = map[k].p;
    if (pf && String(p.page) !== pf) return !1;
    var h = norm([p.model, p.category, p.type, p.size, p.details].join(" "));
    return t.every(function (x) {
      return h.indexOf(x) >= 0;
    });
  });
  var m = $("#cmsg");
  if (m) m.textContent = a.length ? a.length + " item(s)" : "No match found";
  box.innerHTML =
    a
      .slice(0, 80)
      .map(function (k) {
        var e = map[k],
          p = e.p,
          img = null;
        ids.forEach(function (id) {
          if (!img && e.r[id] && e.r[id].image_path) img = e.r[id].image_path;
        });
        var rates = S.lists
          .map(function (l) {
            var q = e.r[l.id];
            return (
              "<div><b>" +
              esc(short(l.name)) +
              ":</b> " +
              (q
                ? "Rs " + money(q.rate)
                : '<span class="small">not in this list</span>') +
              "</div>"
            );
          })
          .join("");
        return (
          '<div class="res">' +
          imgTag(img) +
          '<div style="flex:1;min-width:0"><div class="m">' +
          esc(p.model) +
          '</div><div class="rate" style="font-size:16px">' +
          rates +
          "</div><div>" +
          chip("Size: ", p.size) +
          chip("Carton: ", null != p.ctn ? p.ctn + " nos" : "") +
          chip("Capacity: ", null != p.cap_kg ? p.cap_kg + " kg" : "") +
          chip("", p.type) +
          chip("Page ", p.page) +
          '</div><div class="small">' +
          esc(p.category) +
          "</div></div></div>"
        );
      })
      .join("") +
    (a.length > 80
      ? '<div class="small" style="padding:10px">Showing first 80 - type more to narrow down.</div>'
      : "");
  fillImages();
}
function homeView() {
  curList();
  var pg = pages().length,
    h =
      "<h2>Welcome, " +
      esc(S.me.full_name || S.me.username) +
      '</h2><div class="grid3"><div class="stat"><b>' +
      S.products.length +
      '</b>Products</div><div class="stat"><b>' +
      pg +
      "</b>Catalogue pages</div>" +
      (isAdmin()
        ? '<div class="stat"><b>' +
          S.profiles.filter(function (p) {
            return p.active;
          }).length +
          "</b>Active accounts</div>"
        : '<div class="stat"><b>' + esc(role()) + "</b>Your access</div>") +
      '<div class="stat"><b style="font-size:15px">' +
      (S.syncAt ? S.syncAt.toLocaleTimeString("en-GB") : "-") +
      "</b>Last sync</div></div>";
  return (
    (h +=
      '<div class="bar" style="margin-top:12px"><button class="btn" onclick="go(\'search\')">Search price list</button>' +
      (canEdit()
        ? '<button class="btn sec" onclick="go(\'pages\')">Edit pages</button>'
        : "") +
      "</div>"),
    S.products.length ||
      (h +=
        '<div class="card">' +
        (canEdit()
          ? "The price list is empty. Open <b>Pages</b> and tap <b>Import</b> to add pages, or add products by hand."
          : "The price list is empty. Ask the Admin to add products.") +
        "</div>"),
    (h +=
      "<h3>" +
      (isAdmin() ? "Recent changes (everyone)" : "Your recent activity") +
      '</h3><div class="card" id="rec">Loading...</div>'),
    setTimeout(loadRecent, 0),
    h
  );
}
async function loadRecent() {
  try {
    var r = await sb
        .from("audit_log")
        .select("*")
        .order("at", { ascending: !1 })
        .limit(8),
      e = $("#rec");
    e &&
      (e.innerHTML = r.error
        ? "Could not load."
        : r.data.length
          ? '<table class="al">' + r.data.map(auditRow).join("") + "</table>"
          : "No activity yet.");
  } catch (x) {}
}
function auditRow(a) {
  return (
    "<tr><td>" +
    fmt(a.at) +
    "</td><td>" +
    esc(a.actor_name || "-") +
    "</td><td>" +
    auditText(a) +
    "</td></tr>"
  );
}
function auditText(a) {
  var d = a.details || {};
  return "update" === a.action || "bulk_price" === a.action
    ? ("bulk_price" === a.action ? "Bulk price: " : "Changed ") +
        "<b>" +
        esc(a.model) +
        "</b> " +
        esc(labelF(a.field)) +
        ": " +
        esc(null == a.old_value || "" === a.old_value ? "-" : a.old_value) +
        " → " +
        esc(null == a.new_value || "" === a.new_value ? "-" : a.new_value)
    : "create" === a.action
      ? "Added <b>" +
        esc(a.model) +
        "</b>" +
        (a.new_value ? " at Rs " + esc(a.new_value) : "")
      : "delete" === a.action
        ? "Deleted <b>" +
          esc(a.model) +
          "</b>" +
          (a.old_value ? " (was Rs " + esc(a.old_value) + ")" : "")
        : "import" === a.action
          ? "Imported " + esc(d.rows) + " items"
          : 0 === a.action.indexOf("list_")
            ? "Price list " + esc(a.action.slice(5)) + ": " + esc(d.name || "")
            : 0 === a.action.indexOf("account_")
              ? "account_lists" === a.action
                ? "Price lists for " +
                  esc(d.username || "") +
                  " set to: " +
                  esc((d.lists || []).join(", ") || "default (list in use)")
                : "Account " +
                  esc(a.action.slice(8).replace("_", " ")) +
                  ": " +
                  esc(d.username || "") +
                  (d.role ? " (" + esc(d.role) + ")" : "")
              : esc(a.action);
}
function labelF(f) {
  return (
    {
      rate: "rate",
      cap_kg: "capacity",
      ctn: "carton",
      category: "category",
      image_path: "photo",
    }[f] || f
  );
}
function searchView() {
  var pg = pages(),
    ct = cats();
  return (
    '<h2>Search</h2><div class="card"><input id="q" placeholder="Type a code, e.g. 22100J or swivel" autocomplete="off" oninput="S.q=this.value;showResults()" value="' +
    esc(S.q) +
    '" style="border:2px solid #0b2a6f;background:#fffbe0;font-size:18px"><div class="bar" style="margin:8px 0 0"><select onchange="S.fp=this.value;showResults()"><option value="">All pages</option>' +
    pg
      .map(function (p) {
        return (
          '<option value="' +
          p +
          '"' +
          (String(p) === S.fp ? " selected" : "") +
          ">Page " +
          p +
          "</option>"
        );
      })
      .join("") +
    '</select><select onchange="S.fc=this.value;showResults()"><option value="">All categories</option>' +
    ct
      .map(function (c) {
        return (
          '<option value="' +
          esc(c) +
          '"' +
          (c === S.fc ? " selected" : "") +
          ">" +
          esc(c) +
          "</option>"
        );
      })
      .join("") +
    '</select></div><div class="small" id="msg"></div></div><div id="out"></div>'
  );
}
function showResults() {
  var t = S.q.trim().split(/\s+/).map(norm).filter(Boolean),
    a = S.products.filter(function (p) {
      if (S.fp && String(p.page) !== S.fp) return !1;
      if (S.fc && p.category !== S.fc) return !1;
      var h = norm([p.model, p.category, p.type, p.size, p.details].join(" "));
      return t.every(function (x) {
        return h.indexOf(x) >= 0;
      });
    });
  (($("#msg").textContent =
    t.length || S.fp || S.fc
      ? a.length
        ? a.length + " match(es)"
        : "No match found"
      : S.products.length + " items - type a code to search"),
    ($("#out").innerHTML =
      a
        .slice(0, 60)
        .map(function (p) {
          return (
            '<div class="res">' +
            imgTag(p.image_path) +
            '<div style="flex:1;min-width:0"><div class="m">' +
            esc(p.model) +
            '</div><div class="rate">Rs ' +
            money(p.rate) +
            "</div><div>" +
            chip("Size: ", p.size) +
            chip("Carton: ", null != p.ctn ? p.ctn + " nos" : "") +
            chip("Capacity: ", null != p.cap_kg ? p.cap_kg + " kg" : "") +
            chip("", p.type) +
            chip("", p.details) +
            chip("Page ", p.page) +
            '</div><div class="small">' +
            esc(p.category) +
            "</div>" +
            (p.note
              ? '<div class="note">Check: ' + esc(p.note) + "</div>"
              : "") +
            (canEdit()
              ? '<div style="margin-top:6px"><button class="btn sec sm" onclick="editItem(\'' +
                p.id +
                "')\">Edit</button></div>"
              : "") +
            "</div></div>"
          );
        })
        .join("") +
      (a.length > 60
        ? '<div class="small" style="padding:10px">Showing first 60 - type more to narrow down.</div>'
        : "")),
    fillImages());
}
function chip(l, v) {
  return null == v || "" === v
    ? ""
    : '<span class="chip">' + l + esc(v) + "</span>";
}
function pagesView() {
  if (S.cmp && S.lists.length > 1) return chips() + cmpBoxHtml();
  return chips() + pagesMain();
}
function pagesMain() {
  var pg = pages(),
    h = "<h2>Pages</h2>";
  if (
    (canEdit()
      ? (h +=
          '<div class="bar"><button class="btn" onclick="editItem(null,' +
          (S.page || 1) +
          ')">+ Add product</button><button class="btn sec" onclick="bulkM()">Bulk price</button><button class="btn sec" onclick="impM()">Import</button><button class="btn sec" onclick="expM()">Export</button></div>')
      : (h +=
          '<div class="bar"><button class="btn sec" onclick="expM()">Export</button></div>'),
    !pg.length)
  )
    return (
      h +
      '<div class="card">' +
      (canEdit()
        ? "No products yet. Tap <b>Import</b> or <b>Add product</b>."
        : S.lists.length
          ? "No products yet."
          : "No price list is assigned to your account yet. Please contact the Admin.") +
      "</div>"
    );
  pg.indexOf(S.page) < 0 && (S.page = pg[0]);
  var i = pg.indexOf(S.page);
  h +=
    '<div class="bar"><button class="btn sec sm" onclick="goPage(' +
    (i - 1) +
    ')">&lt;</button><select onchange="S.page=Number(this.value);render()">' +
    pg
      .map(function (p) {
        return (
          '<option value="' +
          p +
          '"' +
          (p === S.page ? " selected" : "") +
          ">Page " +
          p +
          "</option>"
        );
      })
      .join("") +
    '</select><button class="btn sec sm" onclick="goPage(' +
    (i + 1) +
    ')">&gt;</button></div>';
  var rows = S.products.filter(function (p) {
      return p.page === S.page;
    }),
    groups = [],
    gm = {};
  rows.forEach(function (r) {
    (gm[r.category] || ((gm[r.category] = []), groups.push(r.category)),
      gm[r.category].push(r));
  });
  var ed = canEdit();
  return (
    (h += '<div class="wrap"><table class="' + (ed ? "g" : "") + '">'),
    groups.forEach(function (c) {
      h +=
        '<tr><td colspan="8" class="ch">' +
        (ed
          ? '<input value="' +
            esc(c) +
            '" data-old="' +
            esc(c) +
            '" onchange="catSet(' +
            S.page +
            ",this.getAttribute('data-old'),this.value)\">"
          : esc(c)) +
        "</td></tr><tr><th class='sk'>Model</th><th>Rate</th><th>Size</th><th>Ctn</th><th>Cap kg</th><th>Type</th><th>Image</th>" +
        (ed ? "<th></th>" : "") +
        "</tr>";
      var rs = gm[c];
      rs.forEach(function (r, k) {
        var span = 0;
        if (0 === k || rs[k - 1].image_path !== r.image_path)
          for (
            span = 1;
            k + span < rs.length && rs[k + span].image_path === r.image_path;
          )
            span++;
        var im = span
          ? '<td class="ph" rowspan="' +
            span +
            '"' +
            (ed ? " onclick=\"chImg('" + r.id + "')\"" : "") +
            ">" +
            imgTag(r.image_path) +
            "</td>"
          : "";
        h += ed
          ? "<tr" +
            (r.note ? ' class="flag"' : "") +
            ">" +
            gc(r, "model", "sk") +
            gc(r, "rate", "rt") +
            gc(r, "size", "") +
            gc(r, "ctn", "") +
            gc(r, "cap_kg", "") +
            gc(r, "type", "") +
            im +
            '<td><button class="x" onclick="delRow(\'' +
            r.id +
            "')\">&times;</button></td></tr>"
          : "<tr><td><b>" +
            esc(r.model) +
            "</b></td><td><b>" +
            money(r.rate) +
            "</b></td><td>" +
            esc(r.size) +
            "</td><td>" +
            (null == r.ctn ? "" : r.ctn) +
            "</td><td>" +
            (null == r.cap_kg ? "" : r.cap_kg) +
            "</td><td>" +
            esc(r.type) +
            "</td>" +
            im +
            "</tr>";
      });
    }),
    (h += "</table></div>"),
    ed &&
      (h +=
        '<div class="small" style="margin-top:8px">Tap a cell and type. It is saved to the cloud when you leave the cell - the top badge shows "Saving..." until the server confirms. Tap a photo to change it. Tap Edit in Search for details and notes.</div>'),
    h
  );
}
function gc(r, f, cls) {
  var v = r[f];
  return (
    "rate" === f && null != v && (v = Number(v).toFixed(2)),
    '<td class="' +
      cls +
      '"><input data-id="' +
      r.id +
      '" data-f="' +
      f +
      '" ' +
      ("rate" === f || "ctn" === f || "cap_kg" === f
        ? 'inputmode="decimal" '
        : "") +
      'value="' +
      esc(null == v ? "" : v) +
      '" onchange="cellSet(this)" onkeydown="cellKey(event,this)"></td>'
  );
}
function goPage(i) {
  var p = pages();
  i < 0 || i >= p.length || ((S.page = p[i]), render());
}
function closeM() {
  $("#modal").innerHTML = "";
}
function fld(id, l, v, t) {
  return (
    "<div><label>" +
    l +
    '</label><input id="' +
    id +
    '" ' +
    ("n" === t ? 'inputmode="decimal" ' : "") +
    'value="' +
    esc(null == v ? "" : v) +
    '"></div>'
  );
}
function editItem(id, page) {
  var p = id
    ? S.products.filter(function (x) {
        return x.id === id;
      })[0]
    : {
        page: page || S.page || 1,
        category: "",
        model: "",
        type: "",
        size: "",
        ctn: null,
        cap_kg: null,
        rate: null,
        details: "",
        note: "",
        image_path: null,
      };
  if (p) {
    if (!id) {
      var last = S.products
        .filter(function (x) {
          return x.page === p.page;
        })
        .pop();
      last && (p.category = last.category);
    }
    ((S.edit = { p: p, id: id, newBlob: null }),
      ($("#modal").innerHTML =
        '<div class="modal"><div class="box"><h2>' +
        (id ? "Edit product" : "Add product") +
        "</h2>" +
        (id && p.updated_at
          ? '<div class="small">Last changed ' +
            fmt(p.updated_at) +
            " • version " +
            p.version +
            "</div>"
          : "") +
        fld("e_model", "Model No.", p.model) +
        '<div class="row2">' +
        fld(
          "e_rate",
          "Rate (Rs)",
          null == p.rate ? "" : Number(p.rate).toFixed(2),
          "n",
        ) +
        fld("e_type", "Type (Swivel / Fix / Brake)", p.type) +
        '</div><div class="row2">' +
        fld("e_size", "Size", p.size) +
        fld("e_ctn", "Carton qty", p.ctn, "n") +
        '</div><div class="row2">' +
        fld("e_cap", "Capacity (kg)", p.cap_kg, "n") +
        fld("e_page", "Catalogue page", p.page, "n") +
        "</div>" +
        fld("e_cat", "Category (heading on the page)", p.category) +
        fld("e_det", "Details", p.details) +
        fld("e_note", "Check note", p.note) +
        '<label>Photo</label><div style="display:flex;gap:10px;align-items:center"><span id="e_img">' +
        imgTag(p.image_path) +
        '</span><input type="file" accept="image/*" onchange="pickImg(this)"></div><div class="err" id="ee"></div><div class="acts"><button class="btn" id="sbtn" onclick="saveItem()">Save</button><button class="btn sec" onclick="closeM()">Cancel</button>' +
        (id
          ? '<button class="btn red" onclick="delRow(\'' +
            id +
            "')\">Delete</button>"
          : "") +
        "</div></div></div>"),
      fillImages());
  }
}
async function pickImg(el) {
  var f = el.files[0];
  if (f)
    try {
      ((S.edit.newBlob = await resizeImg(f, 420)),
        ($("#e_img").innerHTML =
          '<img src="' +
          URL.createObjectURL(S.edit.newBlob) +
          '" style="width:84px;height:84px;object-fit:contain">'));
    } catch (e) {
      $("#ee").textContent = "Could not read that image.";
    }
}
async function saveItem() {
  var e = S.edit,
    p = e.p,
    v = function (i) {
      return $("#" + i).value.trim();
    },
    nn = function (i) {
      var s = v(i).replace(/,/g, "");
      return "" === s ? null : Number(s);
    },
    patch = {
      model: v("e_model"),
      rate: nn("e_rate"),
      type: v("e_type"),
      size: v("e_size"),
      ctn: nn("e_ctn"),
      cap_kg: nn("e_cap"),
      page: nn("e_page"),
      category: v("e_cat"),
      details: v("e_det"),
      note: v("e_note"),
    },
    er = $("#ee");
  if (patch.model)
    if (!patch.page || patch.page < 1)
      er.textContent = "Page number is needed.";
    else if (
      ["rate", "ctn", "cap_kg"].some(function (k) {
        return null != patch[k] && (isNaN(patch[k]) || patch[k] < 0);
      })
    )
      er.textContent = "Rate, carton and capacity must be numbers (0 or more).";
    else {
      (($("#sbtn").disabled = !0), (er.textContent = "Saving..."));
      try {
        e.newBlob && (patch.image_path = await uploadBlob(e.newBlob));
      } catch (x) {
        return (
          (er.textContent = "Photo upload failed: " + (x.message || x)),
          void ($("#sbtn").disabled = !1)
        );
      }
      var r;
      (e.id
        ? ((patch.id = e.id), (r = await rpcSave(patch, p.version)))
        : ((patch.list_id = S.listId), (r = await rpcSave(patch, null))),
        r.ok
          ? ((S.page = r.product.page),
            closeM(),
            render(),
            toast("Saved (confirmed by server)"))
          : "conflict" === r.error
            ? ((er.textContent =
                "Someone else changed this product while you were editing. Nothing was saved. Close this window and open it again to see the latest."),
              ($("#sbtn").disabled = !1))
            : ((er.textContent =
                "forbidden" === r.error
                  ? "You do not have permission to edit."
                  : "offline" === r.error
                    ? "No internet - NOT saved."
                    : r.error),
              ($("#sbtn").disabled = !1)));
    }
  else er.textContent = "Model No. is needed.";
}
function bulkM() {
  var pg = pages(),
    ct = cats();
  $("#modal").innerHTML =
    '<div class="modal"><div class="box"><h2>Bulk price update</h2><div class="row2"><div><label>Page</label><select id="b_pg"><option value="">All pages</option>' +
    pg
      .map(function (p) {
        return "<option>" + p + "</option>";
      })
      .join("") +
    '</select></div><div><label>Category</label><select id="b_ct"><option value="">All categories</option>' +
    ct
      .map(function (c) {
        return "<option>" + esc(c) + "</option>";
      })
      .join("") +
    '</select></div></div><div class="row2"><div><label>Change by</label><select id="b_mode"><option value="percent">Percent (%)</option><option value="amount">Amount (Rs)</option></select></div><div><label>Value (use - for a decrease)</label><input id="b_val" inputmode="decimal"></div></div><div class="acts"><button class="btn sec" onclick="bulkPrev()">Preview</button></div><div id="b_out"></div><div class="acts"><button class="btn" id="b_go" disabled onclick="bulkGo()">Apply to cloud</button><button class="btn sec" onclick="closeM()">Cancel</button></div></div></div>';
}
function bulkSel() {
  return {
    pg: $("#b_pg").value,
    ct: $("#b_ct").value,
    mode: $("#b_mode").value,
    val: Number($("#b_val").value.replace(/,/g, "")),
  };
}
function bulkPrev() {
  var s = bulkSel();
  if ("" === $("#b_val").value.trim() || isNaN(s.val))
    $("#b_out").innerHTML = '<div class="err">Enter a number.</div>';
  else {
    var ch = [],
      neg = 0;
    (S.products.forEach(function (p) {
      if (!(
        null == p.rate ||
        (s.pg && String(p.page) !== s.pg) ||
        (s.ct && p.category !== s.ct)
      )) {
        var n =
          Math.round(
            100 *
              ("percent" === s.mode
                ? p.rate * (1 + s.val / 100)
                : Number(p.rate) + s.val),
          ) / 100;
        (n < 0 && neg++, n !== Number(p.rate) && ch.push([p, n]));
      }
    }),
      ($("#b_out").innerHTML =
        (neg
          ? '<div class="err">' +
            neg +
            " rate(s) would become negative - not allowed.</div>"
          : "") +
        '<p class="small"><b>' +
        ch.length +
        "</b> rate(s) will change. First 15:</p>" +
        ch
          .slice(0, 15)
          .map(function (c) {
            return (
              '<div class="chip" style="display:block">' +
              esc(c[0].model) +
              ": " +
              money(c[0].rate) +
              " → " +
              c[1].toFixed(2) +
              "</div>"
            );
          })
          .join("")),
      ($("#b_go").disabled = !(ch.length && !neg)),
      (S.bulk = s));
  }
}
async function bulkGo() {
  var r,
    s = S.bulk;
  (($("#b_go").disabled = !0), S.pend++, paintStatus());
  try {
    r = await sb.rpc("bulk_price", {
      p_list: S.listId,
      p_page: s.pg ? Number(s.pg) : null,
      p_cat: s.ct || null,
      p_mode: s.mode,
      p_value: s.val,
    });
  } catch (e) {
    return (
      S.pend--,
      bad("Offline - NOT applied"),
      void ($("#b_out").innerHTML =
        '<div class="err">No internet - nothing was changed.</div>')
    );
  }
  if ((S.pend--, r.error || !r.data.ok))
    return (
      paintStatus(),
      void ($("#b_out").innerHTML =
        '<div class="err">' +
        esc(r.error ? r.error.message : r.data.error) +
        "</div>")
    );
  (await loadAll(), closeM(), render(), toast(r.data.count + " rates updated"));
}
function expRows() {
  return S.products.map(function (p) {
    return {
      Page: p.page,
      Category: p.category,
      Model: p.model,
      Type: p.type,
      Size: p.size,
      Carton: p.ctn,
      "Capacity kg": p.cap_kg,
      Rate: p.rate,
      Details: p.details,
      Note: p.note,
    };
  });
}
function expM() {
  $("#modal").innerHTML =
    '<div class="modal"><div class="box"><h2>Export</h2><p class="small">Exports the price list in use (' +
    S.products.length +
    ' items). Photos stay in the cloud.</p><div class="acts"><button class="btn" onclick="expDo(\'xlsx\')">Excel (.xlsx)</button><button class="btn sec" onclick="expDo(\'csv\')">CSV</button><button class="btn sec" onclick="expDo(\'json\')">JSON</button></div><div class="acts"><button class="btn sec" onclick="closeM()">Close</button></div></div></div>';
}
function dl(name, data, type) {
  var a = document.createElement("a");
  ((a.href = URL.createObjectURL(new Blob([data], { type: type }))),
    (a.download = name),
    document.body.appendChild(a),
    a.click(),
    setTimeout(function () {
      a.remove();
    }, 1e3));
}
function lib(src) {
  return new Promise(function (res, rej) {
    if (window.XLSX) return res();
    var s = document.createElement("script");
    ((s.src = src),
      (s.onload = res),
      (s.onerror = function () {
        rej(new Error("Could not load the Excel library (internet needed)"));
      }),
      document.head.appendChild(s));
  });
}
async function expDo(k) {
  var nm =
      "PriceList-" +
      (curList() ? curList().name.replace(/[^A-Za-z0-9 _-]/g, "") : "export") +
      "-" +
      new Date().toISOString().slice(0, 10),
    rows = expRows();
  try {
    if ("json" === k)
      dl(
        nm + ".json",
        JSON.stringify({ rows: rows }, null, 1),
        "application/json",
      );
    else {
      await lib(
        "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",
      );
      var wb = XLSX.utils.book_new();
      (XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(rows),
        "Price list",
      ),
        "csv" === k
          ? dl(
              nm + ".csv",
              XLSX.utils.sheet_to_csv(wb.Sheets["Price list"]),
              "text/csv",
            )
          : XLSX.writeFile(wb, nm + ".xlsx"));
    }
    closeM();
  } catch (e) {
    alert(e.message);
  }
}
function impM() {
  $("#modal").innerHTML =
    '<div class="modal"><div class="box"><h2>Import</h2><p class="small">Choose a file: Excel (.xlsx), CSV, or a JSON pages file from Claude. Columns: Page, Category, Model, Type, Size, Carton, Capacity kg, Rate, Details, Note. You see a preview first - nothing changes until you publish.</p><input type="file" accept=".xlsx,.xls,.csv,.json" onchange="impRead(this)"><div id="i_out"></div><div class="acts"><button class="btn sec" onclick="closeM()">Close</button></div></div></div>';
}
function hkey(h) {
  return {
    page: "page",
    pageno: "page",
    category: "category",
    cat: "category",
    model: "model",
    modelno: "model",
    type: "type",
    size: "size",
    carton: "ctn",
    cartonqty: "ctn",
    ctn: "ctn",
    capacity: "cap_kg",
    capacitykg: "cap_kg",
    capkg: "cap_kg",
    cap: "cap_kg",
    rate: "rate",
    price: "rate",
    details: "details",
    detail: "details",
    note: "note",
  }[
    (h = String(h)
      .toLowerCase()
      .replace(/[^a-z]/g, ""))
  ];
}
function toNum(v) {
  if (null == v || "" === v) return null;
  var n = Number(String(v).replace(/,/g, ""));
  return isNaN(n) ? NaN : n;
}
function normRow(o, img) {
  return {
    page: toNum(o.page),
    category: String(
      null == o.category ? (null == o.cat ? "" : o.cat) : o.category,
    ).trim(),
    model: String(null == o.model ? "" : o.model).trim(),
    type: String(null == o.type ? "" : o.type).trim(),
    size: String(null == o.size ? "" : o.size).trim(),
    ctn: toNum(o.ctn),
    cap_kg: toNum(null != o.cap_kg ? o.cap_kg : o.cap),
    rate: toNum(o.rate),
    details: String(
      null == o.details ? (null == o.det ? "" : o.det) : o.details,
    ).trim(),
    note: String(null == o.note ? "" : o.note).trim(),
    img: img || null,
  };
}
function csvParse(t) {
  for (var rows = [], r = [], f = "", q = !1, i = 0; i < t.length; i++) {
    var c = t[i];
    q
      ? '"' === c
        ? '"' === t[i + 1]
          ? ((f += '"'), i++)
          : (q = !1)
        : (f += c)
      : '"' === c
        ? (q = !0)
        : "," === c
          ? (r.push(f), (f = ""))
          : "\n" === c || "\r" === c
            ? ("\r" === c && "\n" === t[i + 1] && i++,
              r.push(f),
              (f = ""),
              rows.push(r),
              (r = []))
            : (f += c);
  }
  return (
    ("" !== f || r.length) && (r.push(f), rows.push(r)),
    rows.filter(function (x) {
      return x.some(function (y) {
        return "" !== String(y).trim();
      });
    })
  );
}
async function impRead(el) {
  var f = el.files[0];
  if (f) {
    var out = $("#i_out");
    out.innerHTML = "Reading...";
    try {
      var rows = [],
        images = null,
        n = f.name.toLowerCase();
      if (n.endsWith(".json")) {
        var j = JSON.parse(await f.text());
        if (!j.rows || !j.rows.length) throw new Error("No rows in this file");
        ((images = j.images || null),
          (rows = j.rows.map(function (o) {
            return normRow(o, o.img && images && images[o.img] ? o.img : null);
          })));
      } else {
        var data;
        if (n.endsWith(".csv")) {
          var a = csvParse(await f.text());
          data = a.slice(1).map(function (r) {
            var o = {};
            return (
              a[0].forEach(function (h, i) {
                var k = hkey(h);
                k && (o[k] = r[i]);
              }),
              o
            );
          });
        } else {
          await lib(
            "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",
          );
          var wb = XLSX.read(await f.arrayBuffer());
          data = XLSX.utils
            .sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" })
            .map(function (r) {
              var o = {};
              return (
                Object.keys(r).forEach(function (h) {
                  var k = hkey(h);
                  k && (o[k] = r[h]);
                }),
                o
              );
            });
        }
        rows = data.map(function (o) {
          return normRow(o, null);
        });
      }
      var invalid = rows.filter(function (r) {
          return (
            !r.model ||
            null == r.page ||
            isNaN(r.page) ||
            r.page < 1 ||
            r.page > 1e3 ||
            [r.ctn, r.cap_kg, r.rate].some(function (v) {
              return null != v && (isNaN(v) || v < 0);
            })
          );
        }),
        pg = {};
      (rows.forEach(function (r) {
        pg[r.page] = 1;
      }),
        (S.imp = { rows: rows, images: images }));
      var pl = Object.keys(pg)
        .map(Number)
        .filter(function (x) {
          return !isNaN(x);
        })
        .sort(function (a, b) {
          return a - b;
        });
      out.innerHTML =
        '<div class="card"><b>' +
        rows.length +
        "</b> rows on page(s) " +
        esc(pl.join(", ")) +
        (images ? ", " + Object.keys(images).length + " photos" : "") +
        (invalid.length
          ? '<div class="err">' +
            invalid.length +
            " row(s) have a missing Model/Page or a bad number (e.g. " +
            esc(invalid[0].model || "no model") +
            "). Fix the file and try again.</div>"
          : "") +
        '<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="i_rep" checked style="width:auto"> Replace items already on these pages</label><div class="small">Unchecked: the rows are added next to existing ones.</div><div class="acts"><button class="btn" id="i_go" ' +
        (invalid.length ? "disabled" : "") +
        ' onclick="impGo()">Publish to cloud</button></div></div>';
    } catch (e) {
      out.innerHTML =
        '<div class="err">Could not read this file: ' +
        esc(e.message || e) +
        "</div>";
    }
    el.value = "";
  }
}
async function impGo() {
  var out = $("#i_out"),
    im = S.imp,
    rep = $("#i_rep").checked;
  $("#i_go").disabled = !0;
  try {
    var map = {},
      keys = [];
    if (im.images) {
      im.rows.forEach(function (r) {
        r.img && keys.indexOf(r.img) < 0 && keys.push(r.img);
      });
      for (var i = 0; i < keys.length; i++) {
        (out.insertAdjacentHTML("afterbegin", ""),
          ((
            $("#i_st") ||
            (out.insertAdjacentHTML(
              "beforeend",
              '<div class="small" id="i_st"></div>',
            ),
            $("#i_st"))
          ).textContent =
            "Uploading photos " + (i + 1) + " of " + keys.length + "..."));
        var b = await (await fetch(im.images[keys[i]])).blob();
        map[keys[i]] = await uploadBlob(b);
      }
    }
    var byPage = {};
    im.rows.forEach(function (r) {
      (byPage[r.page] = byPage[r.page] || []).push(r);
    });
    var groups = [],
      cur = [];
    (Object.keys(byPage)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      })
      .forEach(function (p) {
        (cur.length + byPage[p].length > 1900 &&
          cur.length &&
          (groups.push(cur), (cur = [])),
          (cur = cur.concat(byPage[p])));
      }),
      cur.length && groups.push(cur));
    for (var total = 0, g = 0; g < groups.length; g++) {
      $("#i_st") &&
        ($("#i_st").textContent =
          "Saving rows " + (g + 1) + " of " + groups.length + "...");
      var payload = groups[g].map(function (r) {
          return {
            page: r.page,
            category: r.category,
            model: r.model,
            type: r.type,
            size: r.size,
            ctn: r.ctn,
            cap_kg: r.cap_kg,
            rate: r.rate,
            details: r.details,
            note: r.note,
            image_path: r.img ? map[r.img] : null,
          };
        }),
        r = await sb.rpc("import_products", {
          p_list: S.listId,
          rows: payload,
          replace_pages: rep,
        });
      if (r.error || !r.data.ok)
        throw new Error(r.error ? r.error.message : r.data.error);
      total += r.data.count;
    }
    (await loadAll(),
      closeM(),
      render(),
      toast("Imported " + total + " items"));
  } catch (e) {
    (out.insertAdjacentHTML(
      "beforeend",
      '<div class="err">Import stopped: ' +
        esc(e.message || e) +
        " (items already saved are kept; run the import again to replace them).</div>",
    ),
      ($("#i_go").disabled = !1));
  }
}
function listsView() {
  var h =
    '<h2>Price lists</h2><p class="small">Everyone sees the list marked "in use". Make a new copy for every import project, change its rates, then switch to it. Old lists stay safe.</p>';
  return (
    S.lists.forEach(function (l) {
      h +=
        '<div class="card"><b>' +
        esc(l.name) +
        "</b>" +
        (l.is_current ? '<span class="tag">in use</span>' : "") +
        '<div class="small">Created ' +
        fmt(l.created_at) +
        '</div><div class="acts">' +
        (l.is_current
          ? ""
          : "<button class=\"btn sm\" onclick=\"listAct('use','" +
            l.id +
            "')\">Use this</button>") +
        "<button class=\"btn sec sm\" onclick=\"listAct('ren','" +
        l.id +
        "')\">Rename</button>" +
        (l.is_current
          ? ""
          : "<button class=\"btn sec sm\" onclick=\"listAct('del','" +
            l.id +
            "')\">Delete</button>") +
        "</div></div>";
    }),
    (h +=
      '<h3>New price list</h3><div class="card"><input id="nl" placeholder="Name, e.g. January 2027 import"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="nl_c" checked style="width:auto"> Copy all products from the list in use</label><div class="acts"><button class="btn" onclick="listNew()">Create</button></div></div>'),
    (h +=
      '<h3>Compare two lists</h3><div class="card"><div class="row2"><select id="ca">' +
      S.lists
        .map(function (l) {
          return '<option value="' + l.id + '">' + esc(l.name) + "</option>";
        })
        .join("") +
      '</select><select id="cb">' +
      S.lists
        .map(function (l) {
          return (
            '<option value="' +
            l.id +
            '"' +
            (l.is_current ? " selected" : "") +
            ">" +
            esc(l.name) +
            "</option>"
          );
        })
        .join("") +
      '</select></div><div class="acts"><button class="btn sec" onclick="cmpGo()">Show rate changes</button></div><div id="cmp"></div></div>')
  );
}
async function listRpc(name, args) {
  try {
    var r = await sb.rpc(name, args);
    return (
      !(r.error || !r.data.ok) ||
      (alert("Not done: " + (r.error ? r.error.message : r.data.error)), !1)
    );
  } catch (e) {
    return (alert("No internet - nothing was changed."), !1);
  }
}
async function listNew() {
  var n = $("#nl").value.trim();
  n
    ? (await listRpc("create_price_list", {
        p_name: n,
        p_copy: $("#nl_c").checked ? S.listId : null,
      })) && (await loadAll(), render(), toast("Price list created"))
    : alert("Type a name first.");
}
async function listAct(a, id) {
  var l = S.lists.filter(function (x) {
      return x.id === id;
    })[0],
    ok = !1;
  if ("use" === a) ok = await listRpc("set_current_list", { p_id: id });
  else if ("ren" === a) {
    var n = prompt("New name", l.name);
    if (!n) return;
    ok = await listRpc("rename_price_list", { p_id: id, p_name: n });
  } else if ("del" === a) {
    if (!confirm('Delete "' + l.name + '" and all its products for good?'))
      return;
    ok = await listRpc("delete_price_list", { p_id: id });
  }
  ok && (await loadAll(), render());
}
async function cmpGo() {
  var a = $("#ca").value,
    b = $("#cb").value,
    o = $("#cmp");
  o.textContent = "Loading...";
  try {
    var x = await fetchProducts(a),
      y = await fetchProducts(b),
      k = function (p) {
        return p.page + "|" + norm(p.model);
      },
      m = {};
    x.forEach(function (p) {
      m[k(p)] = p;
    });
    var ch = [],
      onlyB = 0;
    (y.forEach(function (p) {
      var q = m[k(p)];
      q
        ? Number(q.rate) !== Number(p.rate) &&
          ch.push(p.model + ": " + money(q.rate) + " → " + money(p.rate))
        : onlyB++;
    }),
      (o.innerHTML =
        '<p class="small"><b>' +
        ch.length +
        "</b> rate(s) changed, " +
        onlyB +
        " only in the second list.</p>" +
        ch
          .slice(0, 200)
          .map(function (c) {
            return (
              '<div class="chip" style="display:block">' + esc(c) + "</div>"
            );
          })
          .join("")));
  } catch (e) {
    o.textContent = "Could not load.";
  }
}
function acctCard(p) {
  var main = S.me.is_main,
    self = p.id === S.me.id,
    locked = p.is_main || ("admin" === p.role && !main && !self);
  var h =
    '<div class="card"><b>' +
    esc(p.full_name || p.username) +
    "</b> <span class='small'>@" +
    esc(p.username) +
    "</span>" +
    (p.is_main ? '<span class="tag main">main admin</span>' : "") +
    '<span class="tag' +
    (p.active ? "" : " off") +
    '">' +
    (p.active ? "active" : "deactivated") +
    '</span><div class="small">Last login: ' +
    fmt(p.last_login) +
    "</div>";
  if ("viewer" === p.role)
    h +=
      '<div class="small" style="margin-top:4px">Can see: ' +
      (lname(p.list_ids)
        ? "<b>" + esc(lname(p.list_ids)) + "</b>"
        : '<b style="color:#b00020">no price list (cannot see anything)</b>') +
      "</div>";
  else
    h += '<div class="small" style="margin-top:4px">Sees all price lists</div>';
  h +=
    '<div class="bar" style="margin-top:8px"><select ' +
    (locked ? "disabled" : "") +
    " onchange=\"acctRole('" +
    p.id +
    "',this.value)\">" +
    [
      ["viewer", "View Only"],
      ["editor", "Editor"],
      ["admin", "Admin"],
    ]
      .filter(function (r) {
        return "admin" !== r[0] || main || "admin" === p.role;
      })
      .map(function (r) {
        return (
          '<option value="' +
          r[0] +
          '"' +
          (p.role === r[0] ? " selected" : "") +
          ">" +
          r[1] +
          "</option>"
        );
      })
      .join("") +
    "</select></div>";
  if (!(locked && !p.is_main))
    h +=
      '<div class="acts">' +
      ("viewer" === p.role
        ? '<button class="btn sec sm" onclick="acctLists(\'' +
          p.id +
          '\')">Price lists</button>'
        : "") +
      '<button class="btn sec sm" onclick="acctName(\'' +
      p.id +
      '\')">Rename</button>' +
      '<button class="btn sec sm" onclick="acctPw(\'' +
      p.id +
      '\')">Reset password</button>' +
      (self || p.is_main
        ? ""
        : '<button class="btn sec sm" onclick="acctAct(\'' +
          p.id +
          "'," +
          !p.active +
          ')">' +
          (p.active ? "Deactivate" : "Activate") +
          '</button><button class="btn red sm" onclick="acctDel(\'' +
          p.id +
          '\')">Delete</button>') +
      "</div>";
  return h + "</div>";
}
function listHtml() {
  var q = (S.aq || "").trim().toLowerCase(),
    a = S.profiles.filter(function (p) {
      return (
        !q ||
        (p.full_name || "").toLowerCase().indexOf(q) >= 0 ||
        p.username.toLowerCase().indexOf(q) >= 0
      );
    });
  return (
    '<div class="small" style="margin:6px 2px">' +
    a.length +
    " of " +
    S.profiles.length +
    " accounts</div>" +
    a.slice(0, S.alim).map(acctCard).join("") +
    (a.length > S.alim
      ? '<div class="acts"><button class="btn sec" onclick="S.alim+=40;acctDrawList()">Show more</button></div>'
      : "")
  );
}
function acctDrawList() {
  var e = $("#alist");
  if (e) e.innerHTML = listHtml();
}
function acctQ(v) {
  S.aq = v;
  S.alim = 30;
  acctDrawList();
}
function accountsView() {
  var main = S.me.is_main,
    h =
      '<h2>Accounts &amp; permissions</h2><div class="card small"><b>View Only</b>: can only search and view the price lists you tick for them (good for clients). <b>Editor</b>: add and edit products and prices, import, bulk update; sees all lists. <b>Admin</b>: everything. Only the main Admin can create or change other Admins.</div>';
  if (S.lists.length > 1 && !S.cap.listAccess)
    h +=
      '<div class="card small note">Viewer price-list access is not switched on yet: run <b>supabase/migrations/20261221_viewer_list_access.sql</b> in the Supabase SQL editor and deploy the updated <b>admin-users</b> function. Until then every viewer sees the list marked "in use".</div>';
  h +=
    '<div class="bar"><button class="btn" onclick="bulkAcctM()">+ Bulk create clients</button><button class="btn sec" onclick="acctCsv()">Download account list</button></div>' +
    '<details class="card"><summary><b>Create one account</b></summary>' +
    '<label>Name</label><input id="a_n">' +
    '<label>Username (letters, numbers, . _ -)</label><input id="a_u" autocapitalize="none">' +
    '<label>Permission</label><select id="a_r"><option value="viewer">View Only</option><option value="editor">Editor</option>' +
    (main ? '<option value="admin">Admin</option>' : "") +
    "</select>" +
    '<label>Price lists they can see (needed for View Only)</label>' +
    boxes("a_l", []) +
    '<label>Password (8+ characters)</label><input id="a_p" type="text" autocomplete="off">' +
    '<div class="small">Tell the person their password in person. They can change it in Settings.</div>' +
    '<div class="err" id="a_e"></div><div class="acts"><button class="btn" onclick="acctNew()">Create account</button></div></details>' +
    '<div class="card"><input id="aq" placeholder="Search name or username" value="' +
    esc(S.aq) +
    '" oninput="acctQ(this.value)"></div>' +
    '<div id="alist">' +
    listHtml() +
    "</div>";
  return h;
}
async function acctCall(b) {
  var r = await fn(b);
  return r.ok
    ? (await loadAll(), render(), !0)
    : (alert("Not done: " + r.error), !1);
}
async function acctNew() {
  var e = $("#a_e"),
    rl = $("#a_r").value,
    ids = getLists("a_l");
  if ("viewer" === rl && !ids.length) {
    e.textContent = "Tick at least one price list for a View Only account.";
    return;
  }
  e.textContent = "Creating...";
  var r = await fn2({
    action: "create",
    full_name: $("#a_n").value,
    username: $("#a_u").value,
    role: rl,
    password: $("#a_p").value,
    list_ids: ids,
  });
  if (r.ok) {
    await loadAll();
    render();
    toast("Account created");
  } else e.textContent = r.error;
}
function acctLists(id) {
  var p = S.profiles.filter(function (x) {
    return x.id === id;
  })[0];
  $("#modal").innerHTML =
    '<div class="modal"><div class="box"><h2>Price lists: ' +
    esc(p.full_name || p.username) +
    '</h2><div class="small">This person can only see the lists ticked here.</div>' +
    boxes("e_l", p.list_ids || []) +
    '<div class="acts"><button class="btn" onclick="acctListsSave(\'' +
    id +
    '\')">Save</button><button class="btn sec" onclick="closeM()">Cancel</button></div></div></div>';
}
async function acctListsSave(id) {
  if (await acctCall({ action: "update", id: id, list_ids: getLists("e_l") })) {
    closeM();
    toast("Saved");
  }
}
function acctCsv() {
  var rows = [
    ["Name", "Username", "Role", "Price lists", "Active", "Last login"],
  ];
  S.profiles.forEach(function (p) {
    rows.push([
      p.full_name,
      p.username,
      p.role,
      "viewer" === p.role ? lname(p.list_ids) : "all",
      p.active ? "yes" : "no",
      p.last_login || "",
    ]);
  });
  dl2(
    "accounts-" + new Date().toISOString().slice(0, 10) + ".csv",
    rows
      .map(function (r) {
        return r.map(csvq).join(",");
      })
      .join("\r\n"),
  );
}
function bulkAcctM() {
  $("#modal").innerHTML =
    '<div class="modal"><div class="box"><h2>Bulk create client accounts</h2><p class="small">Type or paste one client per line. Optional: a comma then the username you want, e.g. <i>Sharma Traders, sharma</i>. Otherwise a username is made from the name. A strong password is created for each. All accounts are <b>View Only</b>.</p><textarea id="b_t" rows="8" placeholder="Sharma Traders\\nPatel Wheels, patelwheels\\nGupta Castors" style="width:100%"></textarea><label style="margin-top:8px">Price lists these clients can see</label>' +
    boxes("b_l", []) +
    '<div class="err" id="b_e"></div><div id="b_o"></div><div class="acts"><button class="btn" id="b_go" onclick="bulkAcctGo()">Create accounts</button><button class="btn sec" onclick="closeM()">Close</button></div></div></div>';
}
async function bulkAcctGo() {
  var e = $("#b_e"),
    o = $("#b_o"),
    ids = getLists("b_l");
  e.textContent = "";
  var seen = {},
    people = [];
  $("#b_t")
    .value.split(/\r?\n/)
    .forEach(function (ln) {
      ln = ln.trim();
      if (!ln) return;
      var p = ln.split(/[,\t]/);
      var nm = p[0].trim(),
        us = (p[1] || "").trim();
      if (!nm && !us) return;
      var k = (nm + "|" + us).toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      people.push({ name: nm, username: us });
    });
  if (!people.length) {
    e.textContent = "Type at least one client name.";
    return;
  }
  if (!ids.length) {
    e.textContent = "Tick at least one price list.";
    return;
  }
  if (people.length > 300) {
    e.textContent = "Maximum 300 at a time.";
    return;
  }
  if (!confirm("Create " + people.length + " View Only accounts?")) return;
  $("#b_go").disabled = !0;
  var res = [],
    fail = [];
  for (var i = 0; i < people.length; i += 20) {
    o.textContent =
      "Creating " +
      Math.min(i + 20, people.length) +
      " of " +
      people.length +
      "...";
    var r = await fn2({
      action: "bulk_create",
      people: people.slice(i, i + 20),
      list_ids: ids,
    });
    if (!r.ok) {
      fail = fail.concat(
        people.slice(i, i + 20).map(function (p) {
          return { name: p.name, error: r.error };
        }),
      );
      continue;
    }
    (r.results || []).forEach(function (x) {
      x.ok ? res.push(x) : fail.push(x);
    });
  }
  try {
    await loadAll();
    render();
  } catch (x) {}
  S.bulkRes = res;
  var h =
    '<div class="card"><b>' +
    res.length +
    " account(s) created</b>" +
    (fail.length
      ? ', <span style="color:#b00020">' + fail.length + " failed</span>"
      : "") +
    '<div class="err" style="margin-top:6px">Passwords are shown only now and cannot be looked up later. Download the list before closing. (You can always reset a password.)</div><div class="acts"><button class="btn" onclick="bulkCsv()">Download CSV</button><button class="btn sec" onclick="bulkCopy()">Copy all</button></div>';
  h +=
    '<div class="small" style="max-height:220px;overflow:auto;margin-top:8px"><table style="width:100%">' +
    res
      .map(function (x) {
        return (
          "<tr><td>" +
          esc(x.name) +
          "</td><td><b>" +
          esc(x.username) +
          "</b></td><td><b>" +
          esc(x.password) +
          "</b></td></tr>"
        );
      })
      .join("") +
    "</table></div>";
  if (fail.length)
    h +=
      '<div class="small" style="margin-top:8px">' +
      fail
        .map(function (x) {
          return "⛔ " + esc(x.name || "") + ": " + esc(x.error || "");
        })
        .join("<br>") +
      "</div>";
  o.innerHTML = h;
  $("#b_go").style.display = "none";
}
function bulkCsv() {
  var rows = [["Name", "Username", "Password", "Login link"]];
  (S.bulkRes || []).forEach(function (x) {
    rows.push([x.name, x.username, x.password, location.origin]);
  });
  dl2(
    "client-logins-" + new Date().toISOString().slice(0, 10) + ".csv",
    rows
      .map(function (r) {
        return r.map(csvq).join(",");
      })
      .join("\r\n"),
  );
}
async function bulkCopy() {
  var t = (S.bulkRes || [])
    .map(function (x) {
      return x.name + "\t" + x.username + "\t" + x.password;
    })
    .join("\n");
  try {
    await navigator.clipboard.writeText(t);
    toast("Copied");
  } catch (e) {
    alert("Could not copy. Use Download CSV.");
  }
}
async function acctRole(id, role) {
  (await acctCall({ action: "update", id: id, role: role }))
    ? toast("Permission changed")
    : render();
}
async function acctName(id) {
  var p = S.profiles.filter(function (x) {
      return x.id === id;
    })[0],
    n = prompt("Name", p.full_name || "");
  null != n && acctCall({ action: "update", id: id, full_name: n });
}
async function acctPw(id) {
  var n = prompt("New password (8 or more characters)");
  n &&
    (n.length < 8
      ? alert("Too short.")
      : (await acctCall({ action: "reset_password", id: id, password: n })) &&
        toast("Password reset"));
}
async function acctAct(id, a) {
  (a ||
    confirm(
      "Deactivate this account? They are logged out and cannot log in.",
    )) &&
    acctCall({ action: "set_active", id: id, active: a });
}
async function acctDel(id) {
  var p = S.profiles.filter(function (x) {
    return x.id === id;
  })[0];
  confirm(
    'Delete account "' +
      p.username +
      '" for good? Their past activity stays in the log.',
  ) && acctCall({ action: "delete", id: id });
}
function activityView() {
  return (
    "<h2>" +
    (isAdmin() ? "Activity history" : "My activity") +
    '</h2><div class="card"><div class="bar" style="margin:0">' +
    (isAdmin()
      ? '<select id="f_a" onchange="S.af.actor=this.value;loadAudit()"><option value="">All accounts</option>' +
        S.profiles
          .map(function (p) {
            return (
              '<option value="' +
              p.id +
              '"' +
              (S.af.actor === p.id ? " selected" : "") +
              ">" +
              esc(p.full_name || p.username) +
              "</option>"
            );
          })
          .join("") +
        "</select>"
      : "") +
    '<input id="f_m" placeholder="Product / model" value="' +
    esc(S.af.model) +
    '" oninput="S.af.model=this.value;clearTimeout(S.ft);S.ft=setTimeout(loadAudit,400)"><input id="f_f" type="date" value="' +
    S.af.from +
    '" onchange="S.af.from=this.value;loadAudit()"><input id="f_t" type="date" value="' +
    S.af.to +
    '" onchange="S.af.to=this.value;loadAudit()"></div></div><div class="wrap"><div id="aout" style="padding:8px">Loading...</div></div>'
  );
}
async function loadAudit() {
  var q = sb
    .from("audit_log")
    .select("*")
    .order("at", { ascending: !1 })
    .limit(300);
  (S.af.actor && (q = q.eq("actor", S.af.actor)),
    S.af.model.trim() &&
      (q = q.ilike(
        "model",
        "%" + S.af.model.trim().replace(/[%,]/g, "") + "%",
      )),
    S.af.from && (q = q.gte("at", S.af.from + "T00:00:00")),
    S.af.to && (q = q.lte("at", S.af.to + "T23:59:59")));
  try {
    var r = await q,
      e = $("#aout");
    if (!e) return;
    e.innerHTML = r.error
      ? "Could not load: " + esc(r.error.message)
      : r.data.length
        ? '<table class="al">' +
          r.data.map(auditRow).join("") +
          "</table>" +
          (300 === r.data.length
            ? '<div class="small">Showing the latest 300.</div>'
            : "")
        : "No activity found.";
  } catch (x) {
    var e2 = $("#aout");
    e2 && (e2.textContent = "No internet.");
  }
}
function settingsView() {
  return (
    '<h2>Account settings</h2><div class="card"><b>' +
    esc(S.me.full_name || "") +
    '</b> <span class="small">@' +
    esc(S.me.username) +
    " • " +
    esc(role()) +
    '</span><div class="acts"><button class="btn sec" onclick="setName()">Change my name</button><button class="btn sec" onclick="setPw()">Change my password</button></div></div><div class="card small"><b>Backup</b><br>Export the price list from Pages &rarr; Export (Excel / CSV / JSON). The cloud database also keeps its own backups.<div class="acts"><button class="btn sec" onclick="expM()">Export</button></div></div><div class="acts"><button class="btn red" onclick="logout()">Logout</button></div>'
  );
}
async function setName() {
  var n = prompt("Your name", S.me.full_name || "");
  if (n) {
    var r = await sb.rpc("set_my_name", { p_name: n });
    !r.error && r.data.ok
      ? ((S.me.full_name = n.trim()), render(), toast("Name saved"))
      : alert("Not saved.");
  }
}
async function setPw() {
  var o = prompt("Your current password");
  if (null != o)
    if (
      (
        await sb.auth.signInWithPassword({
          email: userMail(S.me.username),
          password: o,
        })
      ).error
    )
      alert("Wrong current password.");
    else {
      var n = prompt("New password (8 or more characters)");
      if (n)
        if (n.length < 8) alert("Too short.");
        else {
          var r = await sb.auth.updateUser({ password: n });
          r.error
            ? alert("Could not change: " + r.error.message)
            : toast("Password changed");
        }
    }
}
(document.addEventListener(
  "input",
  function () {
    S.lastInput = Date.now();
  },
  !0,
),
  window.addEventListener("online", function () {
    S.me ? (clearBad(), refresh()) : start();
  }),
  window.addEventListener("offline", paintStatus),
  document.addEventListener("visibilitychange", function () {
    !document.hidden &&
      S.me &&
      0 === S.pend &&
      loadAll()
        .then(function () {
          softRender();
        })
        .catch(function () {});
  }),
  start());
