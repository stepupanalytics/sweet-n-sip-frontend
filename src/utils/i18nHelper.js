import i18n from "../translations/i18n";

const setAppLanguage = async lng => {
  if (i18n.language === lng) return;
  try {
    await i18n.changeLanguage(lng);
    localStorage.setItem("lang", lng);
    document.documentElement.lang = lng;
    // document.documentElement.dir = i18n.dir(lng);
  } catch (error) {
    console.error("Language change failed", error);
  }
};

export default setAppLanguage;
