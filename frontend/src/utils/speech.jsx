export const speak = (text, lang = "en-US") => {
    if (!text || typeof text !== 'string') return;
    if ("speechSynthesis" in window) {
      try {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        speechSynthesis.speak(utterance);
      } catch (error) {
        console.error("Speech synthesis error:", error);
      }
    } else {
      console.log("Speech Synthesis not supported in this browser.");
    }
  };
  