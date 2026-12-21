// Supabase Edge Function: admin-users
// Deploy with the Supabase Dashboard (Edge Functions -> admin-users -> paste -> Deploy)
// or `supabase functions deploy admin-users`.
// Secrets used: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (built in),
// SETUP_CODE (the one-time setup code for the first main Admin).
//
// Actions: bootstrap, create, update, delete, reset_password, set_active, bulk_create

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const UNAME = /^[a-z0-9._-]{2,32}$/;
const ROLES = ["viewer", "editor", "admin"];
const PW_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const MAX_BULK = 300;

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

function err(message: string, status = 200) {
  return json({ ok: false, error: message }, status);
}

const uname = (v: unknown) => String(v ?? "").trim().toLowerCase();
const clean = (v: unknown, max = 80) => String(v ?? "").trim().slice(0, max);
const mail = (u: string) => u + "@pricelist.local";

function genPassword(n = 12) {
  const buf = new Uint32Array(n);
  crypto.getRandomValues(buf);
  let out = "";
  for (let i = 0; i < n; i++) out += PW_CHARS[buf[i] % PW_CHARS.length];
  return out;
}

function slug(name: string) {
  let s = String(name || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  s = s.slice(0, 24).replace(/\.+$/g, "");
  if (s.length < 2) s = "client";
  return s;
}

function friendly(msg: string) {
  if (/already|registered|exists|duplicate/i.test(msg))
    return "That username is already taken.";
  if (/rate|limit|too many/i.test(msg))
    return "Too many requests - wait a moment and try again.";
  return msg || "Something went wrong.";
}

async function audit(me: any, action: string, details: any) {
  try {
    await admin.from("audit_log").insert({
      actor: me.id,
      actor_name: me.full_name || me.username || "admin",
      action,
      details,
    });
  } catch (_) {
    // audit is best effort and must never block an account change
  }
}

// Only price lists that still exist are accepted. An empty selection is valid
// here; callers decide whether that is allowed for the action.
async function checkLists(raw: unknown) {
  const ids = Array.isArray(raw)
    ? [...new Set(raw.map((x) => String(x)))]
    : [];
  if (!ids.length) return { ok: true, ids: [] as string[], names: [] as string[] };
  const { data, error } = await admin
    .from("price_lists")
    .select("id,name")
    .in("id", ids);
  if (error)
    return {
      ok: false,
      error: "Could not check the price lists: " + error.message,
      ids: [] as string[],
      names: [] as string[],
    };
  const valid = new Set((data || []).map((r: any) => r.id));
  const kept = ids.filter((i) => valid.has(i));
  if (kept.length !== ids.length)
    return {
      ok: false,
      error:
        "One of the selected price lists no longer exists. Reload and try again.",
      ids: [] as string[],
      names: [] as string[],
    };
  const names = (data || [])
    .filter((r: any) => kept.includes(r.id))
    .map((r: any) => r.name);
  return { ok: true, ids: kept, names };
}

async function currentListId(): Promise<string | null> {
  const { data } = await admin
    .from("price_lists")
    .select("id,is_current,created_at")
    .order("created_at");
  const rows = data || [];
  const cur = rows.find((r: any) => r.is_current) || rows[0];
  return cur ? cur.id : null;
}

async function caller(
  req: Request,
): Promise<{ me?: any; error?: string }> {
  const auth = req.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return { error: "Please log in again." };
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    {
      global: { headers: { Authorization: "Bearer " + token } },
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
  const { data, error } = await userClient.auth.getUser(token);
  if (error || !data?.user) return { error: "Please log in again." };
  const { data: prof } = await admin
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!prof || !prof.active) return { error: "This account is not active." };
  if (prof.role !== "admin") return { error: "Admin only." };
  return { me: prof };
}

async function bootstrap(b: any) {
  const code = [
    "SETUP_CODE",
    "ADMIN_SETUP_CODE",
    "ADMIN_USERS_SETUP_CODE",
    "BOOTSTRAP_CODE",
    "SETUP_SECRET",
  ]
    .map((k) => Deno.env.get(k))
    .find((v) => !!v);
  const { count, error } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true });
  if (error) return err("Database not ready: " + error.message);
  if ((count || 0) > 0)
    return err("Setup is already done. Log in as the main Admin.");
  if (!code)
    return err(
      "Setup code is not configured for this function (secret SETUP_CODE).",
    );
  if (String(b.code ?? "").trim() !== code) return err("Wrong setup code.");
  const username = uname(b.username);
  const full_name = clean(b.full_name) || "Main Admin";
  const password = String(b.password ?? "");
  if (!UNAME.test(username))
    return err(
      "Username must be 2-32 characters: letters, numbers, . _ -",
    );
  if (password.length < 8) return err("Password must be 8 or more characters.");
  const { data: cu, error: ce } = await admin.auth.admin.createUser({
    email: mail(username),
    password,
    email_confirm: true,
    user_metadata: { username },
  });
  if (ce) return err(friendly(ce.message));
  const { error: pe } = await admin.from("profiles").insert({
    id: cu.user.id,
    username,
    full_name,
    role: "admin",
    active: true,
    is_main: true,
    list_ids: null,
  });
  if (pe) {
    try {
      await admin.auth.admin.deleteUser(cu.user.id);
    } catch (_) {}
    return err(friendly(pe.message));
  }
  return json({ ok: true });
}

async function createAccount(me: any, b: any) {
  const username = uname(b.username);
  const full_name = clean(b.full_name);
  const role = String(b.role ?? "viewer");
  const password = String(b.password ?? "");
  if (!full_name) return err("Type the person's name.");
  if (!UNAME.test(username))
    return err(
      "Username must be 2-32 characters: letters, numbers, . _ -",
    );
  if (!ROLES.includes(role)) return err("Unknown permission.");
  if (role === "admin" && !me.is_main)
    return err("Only the main Admin can create Admins.");
  if (password.length < 8) return err("Password must be 8 or more characters.");
  let lids: string[] | null = null;
  let names: string[] = [];
  if (role === "viewer") {
    const v = await checkLists(b.list_ids);
    if (!v.ok) return err(v.error);
    if (!v.ids.length)
      return err("Tick at least one price list for a View Only account.");
    lids = v.ids;
    names = v.names;
  }
  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (existing) return err("That username is already taken.");
  const { data: cu, error: ce } = await admin.auth.admin.createUser({
    email: mail(username),
    password,
    email_confirm: true,
    user_metadata: { username },
  });
  if (ce) return err(friendly(ce.message));
  const { error: pe } = await admin.from("profiles").insert({
    id: cu.user.id,
    username,
    full_name,
    role,
    active: true,
    is_main: false,
    list_ids: lids,
  });
  if (pe) {
    try {
      await admin.auth.admin.deleteUser(cu.user.id);
    } catch (_) {}
    return err(friendly(pe.message));
  }
  await audit(me, "account_create", { username, role, lists: names });
  return json({ ok: true });
}

async function updateAccount(me: any, b: any) {
  const id = String(b.id ?? "");
  if (!id) return err("Account not found.");
  const { data: t } = await admin
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!t) return err("Account not found.");
  if (!me.is_main && t.role === "admin" && id !== me.id)
    return err("Only the main Admin can change Admins.");
  if (t.is_main && !me.is_main)
    return err("Only the main Admin can change the main Admin.");

  const patch: any = {};
  if (b.full_name !== undefined) {
    const n = clean(b.full_name);
    if (!n) return err("Type a name.");
    patch.full_name = n;
  }
  const wantedRole = b.role !== undefined ? String(b.role) : t.role;
  if (b.role !== undefined && wantedRole !== t.role) {
    if (!ROLES.includes(wantedRole)) return err("Unknown permission.");
    if (t.is_main)
      return err("The main Admin's permission cannot be changed.");
    if (id === me.id) return err("You cannot change your own permission.");
    if ((t.role === "admin" || wantedRole === "admin") && !me.is_main)
      return err("Only the main Admin can change Admins.");
    patch.role = wantedRole;
  }

  const newRole = patch.role || t.role;
  let listNames: string[] | undefined;
  if (newRole === "viewer") {
    if (b.list_ids !== undefined) {
      const v = await checkLists(b.list_ids);
      if (!v.ok) return err(v.error);
      if (!v.ids.length)
        return err("Tick at least one price list for a View Only account.");
      patch.list_ids = v.ids;
      listNames = v.names;
    } else if (t.role !== "viewer" || !(t.list_ids || []).length) {
      const cur = await currentListId();
      if (!cur)
        return err(
          "Create a price list first, then tick it for this View Only account.",
        );
      patch.list_ids = [cur];
    }
  } else if (patch.role !== undefined) {
    patch.list_ids = null;
  }

  if (!Object.keys(patch).length) return json({ ok: true });
  const { error } = await admin.from("profiles").update(patch).eq("id", id);
  if (error) return err(error.message);
  await audit(me, "account_update", {
    username: t.username,
    role: newRole,
    lists: patch.list_ids !== undefined ? listNames : undefined,
  });
  return json({ ok: true });
}

async function deleteAccount(me: any, b: any) {
  const id = String(b.id ?? "");
  const { data: t } = await admin
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!t) return err("Account not found.");
  if (t.is_main) return err("The main Admin cannot be deleted.");
  if (id === me.id) return err("You cannot delete your own account.");
  if (t.role === "admin" && !me.is_main)
    return err("Only the main Admin can delete Admins.");
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return err(friendly(error.message));
  await admin.from("profiles").delete().eq("id", id);
  await audit(me, "account_delete", { username: t.username, role: t.role });
  return json({ ok: true });
}

async function resetPassword(me: any, b: any) {
  const id = String(b.id ?? "");
  const pw = String(b.password ?? "");
  const { data: t } = await admin
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!t) return err("Account not found.");
  if (t.is_main && !me.is_main)
    return err("Only the main Admin can reset the main Admin's password.");
  if (!me.is_main && t.role === "admin" && id !== me.id)
    return err("Only the main Admin can reset another Admin's password.");
  if (pw.length < 8) return err("Password must be 8 or more characters.");
  const { error } = await admin.auth.admin.updateUserById(id, { password: pw });
  if (error) return err(friendly(error.message));
  await audit(me, "account_reset_password", {
    username: t.username,
    role: t.role,
  });
  return json({ ok: true });
}

async function setActive(me: any, b: any) {
  const id = String(b.id ?? "");
  const active = !!b.active;
  const { data: t } = await admin
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!t) return err("Account not found.");
  if (t.is_main) return err("The main Admin cannot be deactivated.");
  if (id === me.id) return err("You cannot deactivate your own account.");
  if (t.role === "admin" && !me.is_main)
    return err("Only the main Admin can change Admins.");
  const { error } = await admin
    .from("profiles")
    .update({ active })
    .eq("id", id);
  if (error) return err(error.message);
  try {
    await admin.auth.admin.updateUserById(id, {
      ban_duration: active ? "none" : "876000h",
    } as any);
  } catch (_) {}
  await audit(me, active ? "account_activate" : "account_deactivate", {
    username: t.username,
    role: t.role,
  });
  return json({ ok: true });
}

async function bulkCreate(me: any, b: any) {
  const list = Array.isArray(b.people) ? b.people : [];
  if (!list.length) return err("Type at least one client name.");
  if (list.length > MAX_BULK) return err("Maximum 300 at a time.");
  const v = await checkLists(b.list_ids);
  if (!v.ok) return err(v.error);
  if (!v.ids.length) return err("Tick at least one price list.");

  const { data: profs } = await admin.from("profiles").select("username");
  const taken = new Set<string>(
    (profs || []).map((p: any) => String(p.username || "").toLowerCase()),
  );
  const results: any[] = [];

  for (const row of list) {
    const name = clean(row?.name);
    const want = uname(row?.username);
    const label = name || want || "(no name)";
    let username = want;
    try {
      if (username) {
        if (!UNAME.test(username))
          throw new Error(
            "Username must be 2-32 characters: letters, numbers, . _ -",
          );
        if (taken.has(username)) throw new Error("That username is already taken");
      } else {
        username = slug(name);
        if (taken.has(username)) {
          const base = username.replace(/\d+$/, "").slice(0, 26) || "client";
          let n = 2;
          while (taken.has(base + n)) n++;
          username = base + n;
        }
      }
      if (taken.has(username)) throw new Error("That username is already taken");
      const password = genPassword(12);
      const { data: cu, error: ce } = await admin.auth.admin.createUser({
        email: mail(username),
        password,
        email_confirm: true,
        user_metadata: { username },
      });
      if (ce) throw new Error(friendly(ce.message));
      const { error: pe } = await admin.from("profiles").insert({
        id: cu.user.id,
        username,
        full_name: name || username,
        role: "viewer",
        active: true,
        is_main: false,
        list_ids: v.ids,
      });
      if (pe) {
        try {
          await admin.auth.admin.deleteUser(cu.user.id);
        } catch (_) {}
        throw new Error(
          /duplicate|unique|exists/i.test(pe.message)
            ? "That username is already taken"
            : pe.message,
        );
      }
      taken.add(username);
      results.push({
        ok: true,
        name: name || username,
        username,
        password,
      });
    } catch (e) {
      results.push({
        ok: false,
        name: label,
        username: username || undefined,
        error: String((e as Error)?.message || e),
      });
    }
  }

  const made = results.filter((r) => r.ok).length;
  if (made)
    await audit(me, "account_bulk_create", {
      username: made + " client account(s)",
      role: "viewer",
      lists: v.names,
    });
  return json({ ok: true, results });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return err("Method not allowed", 405);
  let body: any = {};
  try {
    body = await req.json();
  } catch (_) {
    return err("Bad request");
  }
  const action = String(body?.action || "");
  if (action === "bootstrap") return bootstrap(body);
  const c = await caller(req);
  if (!c.me) return err(c.error || "Admin only.", 401);
  const me = c.me;
  switch (action) {
    case "create":
      return createAccount(me, body);
    case "update":
      return updateAccount(me, body);
    case "delete":
      return deleteAccount(me, body);
    case "reset_password":
      return resetPassword(me, body);
    case "set_active":
      return setActive(me, body);
    case "bulk_create":
      return bulkCreate(me, body);
    default:
      return err("Unknown action.");
  }
});
