"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { getRemote } from "../lib/remote";

const Ctx = createContext({ profile: null, projects: [] });
export const useRemote = () => useContext(Ctx);

// `initial` is read on the server (refreshed every 60 s); the browser then re-reads it so a
// change she just saved in /admin shows up without waiting for the cache.
export function DataProvider({ initial, children }) {
  const [data, setData] = useState(initial);
  useEffect(() => {
    let live = true;
    getRemote({ cache: "no-store" }).then((d) => { if (live) setData(d); });
    return () => { live = false; };
  }, []);
  const setProfile = (p) => setData((o) => ({ ...o, profile: { ...(o.profile || {}), ...p } }));
  return <Ctx.Provider value={{ ...data, setProfile }}>{children}</Ctx.Provider>;
}
