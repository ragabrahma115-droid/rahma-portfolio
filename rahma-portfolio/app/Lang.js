"use client";
import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext({ lang: "en", setLang: () => {} });
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("lang");
    const saved = q || localStorage.getItem("lang");
    if (saved === "ar" || saved === "en") setLang(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", lang);
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
