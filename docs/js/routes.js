// Hash зам → хуудас зурах функц, хуудасны гарчиг (орчуулгын түлхүүр).
import { renderHomePage } from "./pages/homePage.js";
import { renderTournamentsPage } from "./pages/tournamentsPage.js";
import { renderTournamentPage, tournamentTitle } from "./pages/tournamentPage.js";
import { renderPlayersPage } from "./pages/playersPage.js";
import { renderPlayerPage, playerTitle } from "./pages/playerPage.js";
import { renderOverviewPage } from "./pages/overviewPage.js";
import { renderCalculatorPage } from "./pages/calculatorPage.js";
import { renderGuidesPage } from "./pages/guidesPage.js";
import { renderContactPage } from "./pages/contactPage.js";
import { renderRegisterPage } from "./pages/registerPage.js";
import { renderLoginPage } from "./pages/loginPage.js";
import { renderProfilePage } from "./pages/profilePage.js";
import { renderNotFoundPage } from "./pages/notFoundPage.js";

export const DEFAULT_ROUTE = "#/home";

export const routes = {
  "#/home": { titleKey: "title.home", render: renderHomePage },
  "#/tournaments": { titleKey: "title.tournaments", render: renderTournamentsPage },
  "#/tournament": { title: tournamentTitle, render: renderTournamentPage },
  "#/players": { titleKey: "title.players", render: renderPlayersPage },
  "#/player": { title: playerTitle, render: renderPlayerPage },
  "#/overview": { titleKey: "title.overview", render: renderOverviewPage },
  "#/calculator": { titleKey: "title.calculator", render: renderCalculatorPage },
  "#/guides": { titleKey: "title.guides", render: renderGuidesPage },
  "#/contact": { titleKey: "title.contact", render: renderContactPage },
  "#/register": { titleKey: "title.register", render: renderRegisterPage },
  "#/login": { titleKey: "title.login", render: renderLoginPage },
  "#/profile": { titleKey: "title.profile", render: renderProfilePage },
  "#/404": { titleKey: "title.404", render: renderNotFoundPage },
};
