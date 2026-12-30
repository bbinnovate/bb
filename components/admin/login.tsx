"use client";
import { useState } from "react";
import { box, Btn, Oops } from "./ui";

export default function Login() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const [
        { getApps, initializeApp },
        {
          connectAuthEmulator,
          getAuth,
          inMemoryPersistence,
          setPersistence,
          signInWithEmailAndPassword,
          signOut,
        },
      ] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
      const app =
          getApps()[0] ??
          initializeApp({
            apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "missing",
            authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          }),
        auth = getAuth(app);
      if (process.env.NEXT_PUBLIC_AUTH_EMULATOR && !auth.emulatorConfig)
        connectAuthEmulator(auth, process.env.NEXT_PUBLIC_AUTH_EMULATOR, {
          disableWarnings: true,
        });
      await setPersistence(auth, inMemoryPersistence);
      const { user } = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        ),
        idToken = await user.getIdToken();
      await signOut(auth); // from here on this site's own cookie does the work
      const r = await fetch("/api/cms/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!r.ok)
        throw new Error(
          (await r.json().catch(() => ({}))).error ||
            "Couldn’t sign in. Try again.",
        );
      location.href = "/admin";
    } catch (x) {
      const c = (x as { code?: string }).code ?? "";
      setError(
        /credential|password|user-not|invalid-email/.test(c)
          ? "That email and password don’t match."
          : /too-many/.test(c)
            ? "Too many tries. Wait a few minutes."
            : /network/.test(c)
              ? "You seem to be offline."
              : c
                ? "Couldn’t sign in. Try again."
                : (x as Error).message,
      );
      setBusy(false);
    }
  };
  return (
    <main className="grid min-h-dvh place-items-center bg-gold p-5">
      <form
        onSubmit={go}
        className="grid w-full max-w-[420px] gap-4 bg-white p-7"
      >
        <img
          src="/lp/logo-ink.svg"
          width={214}
          height={32}
          alt="Bombay Blokes"
          className="mb-2"
        />
        <h1 className="text-[26px] leading-tight font-bold">
          Sign in to the admin panel
        </h1>
        <label className="grid gap-1 font-semibold">
          Email
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={box}
          />
        </label>
        <label className="grid gap-1 font-semibold">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={box}
          />
        </label>
        <Oops>{error}</Oops>
        <Btn kind="main" type="submit" disabled={busy} className="h-12">
          {busy ? "Signing in…" : "Sign in"}
        </Btn>
      </form>
    </main>
  );
}
