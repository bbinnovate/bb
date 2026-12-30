"use client";
import { useEffect, useState } from "react";
import { api } from "./store";
import { box, Btn, Chip, Oops, Pick } from "./ui";

type P = { uid: string; email: string; name?: string; role?: string };
const ROLES: [string, string][] = [
  ["editor", "Editor: content and inbox"],
  ["admin", "Admin: also people"],
];
export function People({ me }: { me: { email: string; role: string } }) {
  const [d, setD] = useState<{ people: P[]; before: P[] } | null>(null),
    [error, setError] = useState(""),
    [said, setSaid] = useState(""),
    [f, setF] = useState({ email: "", name: "", role: "editor", password: "" }),
    [pass, setPass] = useState(""),
    boss = me.role != "editor";
  const get = () =>
    boss
      ? api<{ people: P[]; before: P[] }>("people").then(setD, (e) =>
          setError(e.message),
        )
      : undefined;
  useEffect(() => {
    get();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = (p: Promise<unknown>, ok: string) => {
    setError("");
    setSaid("");
    return p.then(
      () => {
        setSaid(ok);
        return get();
      },
      (e) => setError(e.message),
    );
  };
  return (
    <main className="mx-auto w-full max-w-[860px] grow p-5 lg:py-8">
      <h1 className="text-[30px] leading-tight font-bold">People</h1>
      <p className="mb-5 text-dim">Who can sign in to this panel.</p>
      <Oops>{error}</Oops>
      {said && (
        <p
          role="status"
          className="rounded-md bg-gold/30 px-3 py-2 font-semibold"
        >
          {said}
        </p>
      )}
      {boss && (
        <>
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-white">
            <li className="flex items-center justify-between gap-4 p-4">
              <b className="truncate">{me.email}</b>
              <Chip tone="gold">You, {me.role}</Chip>
            </li>
            {d?.people
              .filter((p) => p.email != me.email)
              .map((p) => (
                <li
                  key={p.uid}
                  className="flex flex-wrap items-center gap-3 p-4"
                >
                  <span className="min-w-0 grow">
                    <b className="block truncate">{p.name || p.email}</b>
                    {p.name && (
                      <span className="block truncate text-[14px] text-dim">
                        {p.email}
                      </span>
                    )}
                  </span>
                  <Pick
                    aria-label={`Role of ${p.email}`}
                    className="w-auto"
                    value={p.role ?? "editor"}
                    onChange={(role) =>
                      run(api("people", "POST", { ...p, role }), "Saved.")
                    }
                    options={ROLES}
                  />
                  <Btn
                    kind="risk"
                    onClick={() => {
                      if (confirm(`Stop ${p.email} from signing in here?`))
                        run(
                          api("people", "DELETE", { uid: p.uid }),
                          "Access removed.",
                        );
                    }}
                  >
                    Remove
                  </Btn>
                </li>
              ))}
          </ul>
          <section className="mt-8">
            <h2 className="mb-3 text-[20px] font-bold">Add someone</h2>
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                run(
                  api("people", "POST", f),
                  `${f.email} can sign in now.`,
                ).then(() => setF({ ...f, email: "", name: "", password: "" }));
              }}
            >
              <label className="grid gap-1 text-[14px] font-semibold">
                Email
                <input
                  type="email"
                  required
                  value={f.email}
                  onChange={(e) => setF({ ...f, email: e.target.value })}
                  className={box}
                />
              </label>
              <label className="grid gap-1 text-[14px] font-semibold">
                Name
                <input
                  value={f.name}
                  onChange={(e) => setF({ ...f, name: e.target.value })}
                  className={box}
                />
              </label>
              <label className="grid gap-1 text-[14px] font-semibold">
                Can do
                <Pick
                  value={f.role}
                  onChange={(role) => setF({ ...f, role })}
                  options={ROLES}
                />
              </label>
              <label className="grid gap-1 text-[14px] font-semibold">
                Password, if they’re new
                <input
                  type="password"
                  autoComplete="new-password"
                  value={f.password}
                  onChange={(e) => setF({ ...f, password: e.target.value })}
                  className={box}
                />
              </label>
              <div>
                <Btn kind="main" type="submit">
                  Give access
                </Btn>
              </div>
            </form>
          </section>
          {!!d?.before.length && (
            <section className="mt-8">
              <h2 className="text-[20px] font-bold">
                Admins of the previous panel
              </h2>
              <p className="mb-3 text-dim">
                They can’t sign in here until you add them. Only add people you
                know.
              </p>
              <ul className="divide-y divide-line rounded-lg border border-line bg-white">
                {d.before.map((p) => (
                  <li
                    key={p.uid}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <span className="min-w-0">
                      <b className="block truncate">{p.name || p.email}</b>
                      <span className="block truncate text-[14px] text-dim">
                        {p.email}
                      </span>
                    </span>
                    <Btn
                      onClick={() =>
                        run(
                          api("people", "POST", {
                            email: p.email,
                            name: p.name,
                            role: "editor",
                          }),
                          `${p.email} can sign in now.`,
                        )
                      }
                    >
                      Give access
                    </Btn>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <section className="mt-8">
        <h2 className="text-[20px] font-bold">Your password</h2>
        <p className="mb-3 text-dim">
          This changes it for the current live admin too, and signs you out
          everywhere.
        </p>
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              api("people", "PATCH", { password: pass }),
              "Password changed. Sign in again.",
            ).then(() => setPass(""));
          }}
        >
          <input
            type="password"
            aria-label="New password"
            autoComplete="new-password"
            minLength={10}
            required
            placeholder="At least 10 characters"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className={`${box} h-10 max-w-80`}
          />
          <Btn type="submit">Change password</Btn>
        </form>
      </section>
    </main>
  );
}
