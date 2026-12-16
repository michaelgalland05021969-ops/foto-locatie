# StraatMeld AI 5.0 – installatie (proefversie)
1. Maak in Cloudflare Workers & Pages een NIEUWE Worker `straatmeld-ai`, niet die van Mozaïek.
2. Open Edit code en vervang de volledige standaardcode door `worker.js` in deze map. Deploy.
3. Voeg bij Bindings een Workers AI-binding toe met naam `AI`.
4. Voeg bij Settings > Variables and Secrets een Secret toe met naam `APP_TOKEN`. Kies een zelf gegenereerde lange willekeurige testcode van minimaal 24 tekens. Deel deze niet in GitHub of chat. Deploy de instellingen.
5. Kopieer de HTTPS workers.dev URL en open https://michaelgalland05021969-ops.github.io/foto-locatie/v5/.
6. Vul URL en persoonlijke testcode in. Test verbinding. Lees de Meta-modelvoorwaarden en aanvaard indien vereist. Neem een foto en druk op analyseren.
7. Bevestig openbare ruimte en Antwerpen alleen indien correct. Corrigeer de categorie en tekst, open het officiële meldpunt. Er wordt niets automatisch verstuurd.

Geen D1, geen Cloudflare API-token in de browser, geen permanente foto-opslag in deze Worker. Houd het Cloudflare-account op het gratis plan als je geen AI-meerkosten wilt. Dit prototype heeft nog geen eigen dagelijkse quotumregistratie of harde server-side daglimiet. Deel de testcode niet. GPS en adres worden niet meegestuurd naar het AI-model. Live AI, snelheid, privacy-instellingen van het account en meldpunten moeten nog end-to-end worden getest. De vorige versie staat ongewijzigd in de root.

Bronnen: https://developers.cloudflare.com/workers-ai/guides/tutorials/llama-vision-tutorial/ ; https://developers.cloudflare.com/workers-ai/models/llama-3.2-11b-vision-instruct/ ; https://www.antwerpen.be/info/contacteer-stad-antwerpen ; https://wegenenverkeer.be/meldingen-defecten-en-problemen ; https://www.fluvius.be/nl/storingen-en-werken/storing-straatverlichting
