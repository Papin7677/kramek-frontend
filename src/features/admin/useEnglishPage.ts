import { useEffect } from "react";

/** Marks the page as English while the admin is open; the shop itself is Czech. */
export function useEnglishPage() {
  useEffect(() => {
    const { lang, dataset } = document.documentElement;
    const title = document.title;
    document.documentElement.lang = "en";
    document.title = "Krámek admin";
    dataset.admin = "";
    return () => {
      document.documentElement.lang = lang;
      document.title = title;
      delete dataset.admin;
    };
  }, []);
}
