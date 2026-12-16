// Fonts are self-hosted via @fontsource (bundled by Vite)
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/poppins/600.css";
import "../styles/main.scss";

import { http } from "./api/http.js";
import { showOfflineBanner } from "./components/states.js";
import { initHomePage } from "./pages/home.js";
import { initCoursesPage } from "./pages/courses.js";
import { initEnrollmentPage } from "./pages/enrollment.js";

http.onOffline(showOfflineBanner);

const pages = { home: initHomePage, courses: initCoursesPage, enrollment: initEnrollmentPage };
const init = pages[document.body.dataset.page];
if (init) { init(); }
