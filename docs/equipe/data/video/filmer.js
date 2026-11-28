// Tournage automatisé de la vidéo de démo What'Sup (plans v0 à v4 ; v5, la prépa, n'est plus dans la vidéo), sur une version
// de production locale. Voir docs/equipe/data/tournage.md.
// Chaque prise enregistre les images du navigateur (CDP screencast) avec leur horodatage, et des « segments »
// (vitesse 1 = normale, 2 = accélérée, 0 = coupée) que montage.py applique ensuite.
// Usage : node filmer.js <dossier de sortie> [plans séparés par des virgules]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_DEMO || "http://localhost:3100";
const SORTIE = process.argv[2];
const PLANS = (process.argv[3] || "v0,v1,v2,v3,v4").split(",");
// Mot de passe des comptes de démo : dans un fichier privé, jamais dans le dépôt.
const MDP = fs.readFileSync(process.env.MDP_DEMO_FICHIER || path.join(SORTIE, "..", "mdp-provisoire.txt"), "utf8").trim();
const LEA = "lea.demo@example.com";
const HUGO = "hugo.demo@example.com";
const TEXTES = {
  projet: "Je veux un master en science des données et statistique.",
  lea: "Bonjour ! Le M1 est-il accessible avec une licence MIASHS ?",
  hugo: "Oui ! Dans ma promo, environ la moitié vient d'une licence de maths ou de MIASHS. Parle de tes projets en stats dans ta lettre.",
};

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Curseur visible, ondes de clic, et indicateur de développement de Next masqué.
const SCRIPT_PAGE = (zoom) => `
(() => {
  const zoomer = () => { document.documentElement.style.zoom = '${zoom}'; };
  if (document.documentElement) zoomer(); document.addEventListener('DOMContentLoaded', zoomer);
  const css = 'nextjs-portal{display:none!important}' +
    '#demo-curseur{position:fixed;z-index:2147483647;width:22px;height:22px;margin:-3px 0 0 -3px;pointer-events:none;transition:transform .08s}' +
    '#demo-curseur svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}' +
    '.demo-onde{position:fixed;z-index:2147483646;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;border:3px solid #1f72b8;pointer-events:none;animation:demo-onde .45s ease-out forwards}' +
    '@keyframes demo-onde{from{transform:scale(.3);opacity:.9}to{transform:scale(1.4);opacity:0}}' +
    'html{scroll-behavior:auto!important}';
  const poser = () => {
    if (document.getElementById('demo-curseur')) return;
    const st = document.createElement('style'); st.textContent = css; document.documentElement.appendChild(st);
    const c = document.createElement('div'); c.id = 'demo-curseur';
    c.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2 L2 21 L7 16.5 L10.5 24 L14 22.5 L10.6 15.2 L17 15 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const p = JSON.parse(sessionStorage.getItem('demo-curseur') || '{"x":640,"y":400}');
    c.style.left = p.x + 'px'; c.style.top = p.y + 'px';
    document.documentElement.appendChild(c);
  };
  document.addEventListener('mousemove', (e) => {
    poser();
    const c = document.getElementById('demo-curseur');
    c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px';
    sessionStorage.setItem('demo-curseur', JSON.stringify({ x: e.clientX, y: e.clientY }));
  }, true);
  document.addEventListener('mousedown', (e) => {
    const o = document.createElement('div'); o.className = 'demo-onde';
    o.style.left = e.clientX + 'px'; o.style.top = e.clientY + 'px';
    document.documentElement.appendChild(o); setTimeout(() => o.remove(), 500);
    const c = document.getElementById('demo-curseur'); if (c) { c.style.transform = 'scale(.85)'; setTimeout(() => c.style.transform = '', 120); }
  }, true);
  if (document.readyState !== 'loading') poser(); else document.addEventListener('DOMContentLoaded', poser);
})();
`;

class Prise {
  constructor(nom, page, client) { this.nom = nom; this.page = page; this.client = client; this.images = []; this.segments = []; this.dossier = null; }
  async debut(sousDossier) {
    this.dossier = path.join(SORTIE, sousDossier || this.nom);
    fs.mkdirSync(this.dossier, { recursive: true });
    let n = 0;
    this.ecouteur = async ({ data, metadata, sessionId }) => {
      const fichier = `img-${String(n++).padStart(5, "0")}.jpg`;
      fs.writeFileSync(path.join(this.dossier, fichier), Buffer.from(data, "base64"));
      this.images.push({ fichier, t: metadata.timestamp });
      try { await this.client.send("Page.screencastFrameAck", { sessionId }); } catch {}
    };
    this.client.on("Page.screencastFrame", this.ecouteur);
    await this.client.send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 });
    this.vitesse(1);
  }
  vitesse(v) { this.segments.push({ t: Date.now() / 1000, vitesse: v }); }
  async fin() {
    this.segments.push({ t: Date.now() / 1000, vitesse: -1 });
    await this.client.send("Page.stopScreencast");
    this.client.off("Page.screencastFrame", this.ecouteur);
    fs.writeFileSync(path.join(this.dossier, "prise.json"), JSON.stringify({ images: this.images, segments: this.segments }, null, 1));
    console.log(`  ${path.basename(this.dossier)} : ${this.images.length} images, ${(this.segments.at(-1).t - this.segments[0].t).toFixed(1)} s`);
  }
}

async function bouger(page, x, y, ms = 350) {
  const pas = Math.max(8, Math.round(ms / 16));
  await page.mouse.move(x, y, { steps: pas });
}
async function cliquer(page, loc, { attente = 180, trajet = 350 } = {}) {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  await bouger(page, b.x + b.width / 2, b.y + b.height / 2, trajet);
  await pause(attente);
  await page.mouse.down(); await pause(60); await page.mouse.up();
}
async function taper(page, loc, texte, delai = 32) {
  await cliquer(page, loc);
  await page.keyboard.type(texte, { delay: delai });
}
async function defiler(page, dy, ms = 900) {
  const pas = Math.max(10, Math.round(ms / 30));
  for (let i = 0; i < pas; i++) { await page.mouse.wheel(0, dy / pas); await pause(ms / pas); }
}
async function defilerVers(page, loc, marge = 140, ms = 1000) {
  const b = await loc.boundingBox();
  if (!b) return;
  await defiler(page, b.y - marge, ms);
}

async function nouvelleSession(navigateur, { largeur, hauteur, zoom }) {
  const ctx = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 1, locale: "fr-FR" });
  await ctx.addInitScript(SCRIPT_PAGE(zoom));
  const page = await ctx.newPage();
  const client = await ctx.newCDPSession(page);
  return { ctx, page, client };
}
async function connecter(page, email) {
  await page.goto(`${BASE}/connexion`, { waitUntil: "networkidle" });
  await page.getByLabel("Ton adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(MDP);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/connexion"), { timeout: 30000 });
}
async function suivant(page) {
  await cliquer(page, page.getByRole("button", { name: /^(Suivant|Passer|Voir mes formations)$/ }), { attente: 120 });
}
async function choisir(page, nom) {
  const loc = page.getByRole("radio", { name: nom }).or(page.getByRole("button", { name: nom })).first();
  await cliquer(page, loc, { attente: 100 });
  await pause(220);
}

(async () => {
  fs.mkdirSync(SORTIE, { recursive: true });
  const navigateur = await chromium.launch({ channel: "chrome" });
  const lea = await nouvelleSession(navigateur, { largeur: 1920, hauteur: 1080, zoom: 1.5 });
  await connecter(lea.page, LEA);
  console.log("Léa connectée");
  let urlResultats = null;

  // Préchauffage (le serveur de dev compile chaque page à sa première visite).
  for (const u of ["/orientation?niveau=master", "/formations/mm-1701347rrjgm", "/formations/psup-4671", "/social/uai-0353074b?onglet=canal"]) {
    await lea.page.goto(BASE + u, { waitUntil: "networkidle" });
  }

  if (PLANS.includes("v0")) {
    // V0 : l'accueil, le classement par les étudiants vérifiés, puis « Trouver une formation ».
    const p = lea.page;
    await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await p.evaluate(() => window.scrollTo(0, 0));
    await bouger(p, 960, 300, 1);
    const v0 = new Prise("v0", p, lea.client);
    await v0.debut();
    await pause(2200); // « Et après ? »
    const recherche = p.getByRole("searchbox").or(p.getByPlaceholder(/Licence de psycho/)).first();
    if (await recherche.count()) { const b = await recherche.boundingBox(); if (b) await bouger(p, b.x + b.width * 0.4, b.y + b.height / 2, 700); }
    await pause(1400);
    const titre = p.getByRole("heading", { name: /Notre classement/ }).first();
    await defilerVers(p, titre, 90, 1300); // le classement entre à l'écran
    await pause(900);
    const section = titre.locator("xpath=ancestor::section[1]");
    const rangs = section.locator("a[href^='/etablissements/']");
    for (let i = 0; i < 3 && i < await rangs.count(); i++) {
      const b = await rangs.nth(i).boundingBox();
      if (b) await bouger(p, b.x + Math.min(b.width * 0.55, 420), b.y + b.height / 2, 650);
      await pause(1300);
    }
    const bouton = section.getByRole("link", { name: "Trouver une formation" }).first();
    await pause(400);
    await cliquer(p, bouton, { attente: 500 });
    v0.vitesse(0); // chargement du questionnaire : coupé
    await p.waitForURL(/\/orientation/, { timeout: 30000, waitUntil: "commit" });
    await p.getByRole("radio", { name: /Bac\+3/ }).first().waitFor({ timeout: 30000 });
    await pause(300);
    await v0.fin();
  }

  if (PLANS.includes("v1")) {
    // V1 : le questionnaire de Léa, à vitesse normale, une seconde de lecture par question.
    const p = lea.page;
    if (!p.url().includes("/orientation")) {
      await p.goto(`${BASE}/orientation`, { waitUntil: "networkidle" });
      await p.getByRole("radio", { name: /Bac\+3/ }).first().waitFor({ timeout: 30000 });
    }
    await bouger(p, 1100, 500, 1);
    const v1 = new Prise("v1", p, lea.client);
    await v1.debut();
    const lire = (ms = 1100) => pause(ms);
    const lent = { attente: 750, trajet: 1000 };
    const suivantLent = () => cliquer(p, p.getByRole("button", { name: /^(Suivant|Passer|Voir mes formations)$/ }), lent);
    await lire(1600); // « Où en es-tu ? »
    await cliquer(p, p.getByRole("radio", { name: /Bac\+3/ }).first(), lent);
    await lire(1000); // le choix reste affiché
    await suivantLent();
    await lire(1300);
    const champ = p.getByRole("combobox");
    await cliquer(p, champ, lent);
    await p.keyboard.type("Licence MIASHS, 3e année", { delay: 60 });
    await pause(1400); // les suggestions arrivent
    for (let i = 0; i < 4 && await p.getByRole("listbox").isVisible().catch(() => false); i++) { await p.keyboard.press("Escape"); await pause(300); }
    if ((await champ.inputValue()) !== "Licence MIASHS, 3e année") { await champ.fill("Licence MIASHS, 3e année"); await p.keyboard.press("Escape"); }
    await lire(900);
    await suivantLent();
    v1.vitesse(2.5); // les domaines : visibles mais accélérés
    await lire(1300); // « Dans quels domaines as-tu étudié ? »
    for (const n of ["Sciences", "Économie, droit, politique"]) {
      const l = p.getByRole("button", { name: n }).first();
      if (await l.count() && (await l.getAttribute("aria-pressed")) !== "true") { await cliquer(p, l, lent); await pause(700); }
    }
    await lire(800);
    await suivantLent();
    v1.vitesse(0); // sous-domaines, métiers, orientation, préférences : coupés (le profil à gauche les montre)
    await lire(); // « Que veux-tu approfondir ? »
    await lire(700); // sous-domaines : Léa passe la question (« Passer »)
    await suivant(p);
    await lire(1500); // « Quels métiers t'intéressent ? » (liste chargée)
    const metier = p.getByRole("button", { name: /statisticien/i }).first();
    await metier.waitFor({ timeout: 20000 }).catch(() => {});
    if (await metier.count()) { await cliquer(p, metier, { attente: 250 }); await pause(400); }
    await lire(600);
    await suivant(p);
    await lire(); // « Après tes études, tu vises plutôt… »
    await choisir(p, "Un métier rapidement");
    await lire(500);
    await suivant(p);
    await lire(900); // préférences : rien à changer
    await suivant(p);
    v1.vitesse(1);
    await lire(); // « Ton projet en une ou deux phrases »
    await taper(p, p.getByRole("textbox").last(), TEXTES.projet, 45);
    await lire(900);
    await suivant(p);
    v1.vitesse(0); // attente des résultats : coupée
    await p.waitForURL(/\/resultats/, { timeout: 60000, waitUntil: "commit" });
    await p.getByRole("link", { name: /Science des Données, Statistique et Econom/i }).first().waitFor({ timeout: 90000 });
    await pause(800);
    await v1.fin();
    urlResultats = p.url();
    fs.writeFileSync(path.join(SORTIE, "url-resultats.txt"), urlResultats);
  }

  if (PLANS.includes("v2")) {
    const p = lea.page;
    if (!p.url().includes("/resultats")) {
      await p.goto(fs.readFileSync(path.join(SORTIE, "url-resultats.txt"), "utf8").trim(), { waitUntil: "networkidle" });
      await p.getByRole("link", { name: /Science des Données, Statistique et Econom/i }).first().waitFor({ timeout: 90000 });
    }
    await p.evaluate(() => window.scrollTo(0, 0));
    await bouger(p, 1350, 450, 1);
    const v2 = new Prise("v2", p, lea.client);
    await v2.debut();
    await pause(2000);
    const premiere = p.locator("a[href^='/formations/']").first();
    await defilerVers(p, premiere, 170, 1300);
    const bp = await premiere.boundingBox();
    if (bp) await bouger(p, bp.x + 220, bp.y + 150, 700);
    await pause(3800); // l'explication et les chiffres sourcés de la 1re carte
    const carte = p.locator('a[href="/formations/mm-1701347rrjgm"]').first();
    await defilerVers(p, carte, 150, 2200);
    const bc = await carte.boundingBox();
    if (bc) await bouger(p, bc.x + 260, bc.y + 190, 700);
    await pause(3800); // le master de Rennes : explication et ressenti de 12 étudiants vérifiés
    await pause(400);
    await cliquer(p, carte, { attente: 400 });
    v2.vitesse(0);
    try { await p.waitForURL(/\/formations\/mm-1701347rrjgm/, { timeout: 5000, waitUntil: "commit" }); }
    catch { await carte.click(); await p.waitForURL(/\/formations\/mm-1701347rrjgm/, { timeout: 30000, waitUntil: "commit" }); }
    await p.waitForLoadState("networkidle");
    await pause(500);
    await v2.fin();
  }

  if (PLANS.includes("v3")) {
    const p = lea.page;
    if (!p.url().includes("/formations/mm-1701347rrjgm")) await p.goto(`${BASE}/formations/mm-1701347rrjgm`, { waitUntil: "networkidle" });
    await p.evaluate(() => window.scrollTo(0, 0));
    const v3 = new Prise("v3", p, lea.client);
    await v3.debut();
    await pause(1000);
    const officiels = p.getByText("Les chiffres officiels").first();
    await defilerVers(p, officiels, 110, 900);
    await bouger(p, 780, 570, 600);
    await pause(2400);
    const avant = p.getByRole("heading", { name: "D’où viennent ses étudiants" }).first();
    await defilerVers(p, avant, 110, 1400);
    await pause(2000);
    const avis = p.getByRole("heading", { name: "Avis des étudiants" }).first();
    if (await avis.count()) { await defilerVers(p, avis, 110, 1400); }
    else { await defiler(p, 600, 1400); }
    await pause(1800);
    // Vers l'espace social : « Voir la fiche de l'établissement », onglet « Social », puis « Canal ».
    const lent = { attente: 650, trajet: 900 };
    const fiche = p.getByRole("link", { name: "Voir la fiche de l’établissement" }).first();
    await defilerVers(p, fiche, 260, 1400);
    await cliquer(p, fiche, lent);
    v3.vitesse(0);
    await p.waitForURL(/\/etablissements\/uai-0353074b/, { timeout: 30000, waitUntil: "commit" });
    const social = p.getByRole("link", { name: "Social", exact: true }).first();
    await social.waitFor({ timeout: 30000 });
    await pause(600);
    v3.vitesse(1);
    await defilerVers(p, social, 260, 900);
    await pause(500);
    await cliquer(p, social, lent);
    v3.vitesse(0);
    await p.waitForURL(/\/social\/uai-0353074b/, { timeout: 30000, waitUntil: "commit" });
    const canal = p.getByRole("link", { name: "Canal", exact: true }).first();
    await canal.waitFor({ timeout: 30000 });
    await pause(600);
    v3.vitesse(1);
    await pause(900);
    await cliquer(p, canal, lent);
    v3.vitesse(0);
    await p.waitForURL(/onglet=canal/, { timeout: 30000, waitUntil: "commit" });
    await p.getByLabel("Ton message").waitFor({ timeout: 30000 });
    await pause(400);
    v3.vitesse(1);
    await pause(1500);
    await v3.fin();
  }

  if (PLANS.includes("v4")) {
    // Deux fenêtres côte à côte, chacune de 960 × 1080.
    const gauche = await nouvelleSession(navigateur, { largeur: 956, hauteur: 1080, zoom: 1.2 });
    const droite = await nouvelleSession(navigateur, { largeur: 956, hauteur: 1080, zoom: 1.2 });
    await connecter(gauche.page, LEA);
    await connecter(droite.page, HUGO);
    const canal = `${BASE}/social/uai-0353074b?onglet=canal`;
    await Promise.all([gauche.page.goto(canal, { waitUntil: "networkidle" }), droite.page.goto(canal, { waitUntil: "networkidle" })]);
    for (const s of [gauche, droite]) {
      const champ = s.page.getByLabel("Ton message");
      await champ.scrollIntoViewIfNeeded();
      await s.page.mouse.wheel(0, 200);
      await bouger(s.page, 480, 700, 1);
    }
    await pause(2500); // le temps réel se connecte
    const pg = new Prise("v4", gauche.page, gauche.client);
    const pd = new Prise("v4", droite.page, droite.client);
    await Promise.all([pg.debut("v4-lea"), pd.debut("v4-hugo")]);
    await pause(3500);
    await taper(gauche.page, gauche.page.getByLabel("Ton message"), TEXTES.lea, 60);
    await pause(400);
    await cliquer(gauche.page, gauche.page.getByRole("button", { name: "Envoyer" }));
    await droite.page.getByText(TEXTES.lea).first().waitFor({ timeout: 20000 });
    await pause(3000);
    await taper(droite.page, droite.page.getByLabel("Ton message"), TEXTES.hugo, 32);
    await pause(300);
    await cliquer(droite.page, droite.page.getByRole("button", { name: "Envoyer" }));
    await gauche.page.getByText(TEXTES.hugo).first().waitFor({ timeout: 20000 });
    await bouger(gauche.page, 600, 600, 500);
    await pause(5000);
    await Promise.all([pg.fin(), pd.fin()]);
    await gauche.ctx.close(); await droite.ctx.close();
  }

  if (PLANS.includes("v5")) {
    const p = lea.page;
    await p.goto(`${BASE}/formations/psup-4671`, { waitUntil: "networkidle" });
    await p.evaluate(() => window.scrollTo(0, 0));
    await bouger(p, 960, 450, 1);
    const v5 = new Prise("v5", p, lea.client);
    await v5.debut();
    await pause(1200);
    const officiels = p.getByText("Les chiffres officiels").first();
    await defilerVers(p, officiels, 110, 900);
    const etoilees = p.getByText("Classes étoilées en 2e année").first();
    if (await etoilees.count()) { const b = await etoilees.boundingBox(); if (b) await bouger(p, b.x + 60, b.y + 10, 700); }
    await pause(3000);
    const admis = p.getByText(/Profil des admis/).first();
    if (await admis.count()) { await defilerVers(p, admis, 110, 1100); await pause(2200); }
    const anciens = p.getByText("INSA Rennes").first();
    if (await anciens.count()) { await defilerVers(p, anciens, 260, 1300); await pause(3000); }
    await v5.fin();
  }

  await navigateur.close();
  console.log("Tournage terminé");
})().catch((e) => { console.error(e); process.exit(1); });
