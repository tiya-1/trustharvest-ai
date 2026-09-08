import React, { useEffect } from "react";

export default function SidebarLanguageSelector() {
  useEffect(() => {
    // Check if Google Translate script is already added, if not add it dynamically
    if (!window.google || !window.google.translate) {
      const addScript = document.createElement("script");
      addScript.type = "text/javascript";
      addScript.async = true;
      addScript.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      document.body.appendChild(addScript);

      window.googleTranslateElementInit = () => {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,hi", // English aur Hindi
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
          },
          "google_translate_element"
        );
      };
    } else {
      // Re-initialize if already loaded
      try {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,hi",
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
          },
          "google_translate_element"
        );
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  return (
    <div style={{ padding: "10px 15px", margin: "10px 0" }}>
      <div style={{ fontSize: "13px", fontWeight: "600", color: "#475569", marginBottom: "6px" }}>
        🌐 Select Language / भाषा
      </div>
      {/* Yeh div Google Translate widget ko render karega */}
      <div id="google_translate_element"></div>
    </div>
  );
}