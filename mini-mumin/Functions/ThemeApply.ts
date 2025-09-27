import { getCookie } from "./cookies/cookieAbstractions";

export function onPageLoadApplyTheme(){
    const theme = getCookie("theme") ?? "default";
      
          document.documentElement.removeAttribute("class");
          document.documentElement.setAttribute("data-theme", theme);
          document.documentElement.classList.add(theme);
}