// Nouveaux rayons « bébé » et « cuisine » alimentés par bol seulement (format : voir config/bol.mjs).
// Plusieurs filtres ne regardent que le début du titre, avant le premier « - » ou « – » : les vendeurs listent ensuite
// les accessoires fournis (« Inclus Housse de Pluie, Porte-gobelet… », « + 2 protège-casseroles offerts »), qu'il ne faut pas confondre avec le produit.
export default {
  // bol : « Poussettes » (bol.com/be/fr/l/poussettes/11274/), 618 articles : combinés 2-en-1 et trios (Maxi-Cosi, Cybex, Joie, Bebeconfort, Lionelo…),
  //   et « Landaus » (bol.com/be/fr/l/landaus/11275/), qui contient en fait les buggys, citadines et cannes (Maxi-Cosi, Chicco, Hamilton, Lionelo…).
  // On écarte les accessoires (habillage pluie, ombrelle, chancelière, gants, planche à roulettes…), les poussettes de poupée ou pour animaux,
  // et les « poussettes de luxe 3 en 1 » sans marque.
  poussettes: { cats: ["11274", "11275"], max: 100, exclut: /^(?:(?! [-–—|] ).)*\b(habillages?|housses?|protections? (de |anti-?)?pluie|ombrelles?|parasols?|chancelières?|gants|moufles|planches? à roulettes|marche-?pieds?|arches?|moustiquaires?|porte-?gobelets?|crochets?|organi[sz]eurs?|mousquetons?|roues?|pneus?|chambres? à air)\b|poupées?|poupons?|\bchiens?\b|animaux|\bde luxe\b|^(poussette|landau)s?( bébé)? 3[- ]?en[- ]?1 *[-–]|^J&R\b/i },
  // bol : « Sièges auto » (bol.com/be/fr/l/sieges-auto/11277/), 875 articles : coques, sièges i-Size évolutifs et rehausseurs enfant (Maxi-Cosi, Cybex, Bebeconfort, Joie…).
  // On écarte bases Isofix seules, housses, protections, miroirs, coussins et réducteurs, et ce qui vise les chiens ou les adultes.
  "sieges-auto": { cats: ["11277"], max: 100, exclut: /^(?:(?!si[èe]ge|coque|\+|avec|incl|&).)*\bbases?\b|^(?:(?! [-–—|] ).)*\b(housses?|protections?|protège|miroirs?|rétroviseurs?|organi[sz]eurs?|coussins?|réducteurs?|pare-?soleil|tapis|alarmes?|capteurs?|clips?|boucles?)\b|guide-?ceinture|positionneur|\bchiens?\b|animaux|adultes?|poupées?/i },
  // bol : « Moniteurs de bébé » (bol.com/be/fr/l/moniteurs-de-bebe/11369/), 442 articles : babyphones audio et vidéo (Philips Avent, Alecto, Luvion, Motorola, Owlet…).
  // On écarte caméras et unités supplémentaires, supports et câbles, et les caméras de surveillance pour la maison ou les animaux.
  babyphones: { cats: ["11369"], max: 100, exclut: /^(?:(?! [-–—|] ).)*\b(supports?|fixations?|câbles?|adaptateurs?|batteries?|piles?|housses?)\b|(?:^|\s)étuis?\b|cam[ée]ras? (bébé )?suppl[ée]mentaires?|unités? (bébé |parent |enfant )?suppl[ée]mentaires?|extra (cam[ée]ra|unité)|kit d'extension|pour (babyphone|babyfoon|baby ?monitor)|surveillance (ext[ée]rieure|maison|domicile)|cam[ée]ra (de sécurité|ext[ée]rieure|ip)|\bchiens?\b|animaux/i },
  // bol : « Poêles à frire » (bol.com/be/fr/l/poeles-a-frire/34796/), 3 601 articles,
  //   « Batteries de cuisine » (bol.com/be/fr/l/batteries-de-cuisine/34802/), 2 934 articles (sets de poêles et de casseroles),
  //   et « Casseroles de cuisson » (bol.com/be/fr/l/casseroles-de-cuisson/34798/), 2 728 articles ; Tefal, BK, Demeyere, GreenPan, WMF, Dagelijkse Kost…
  // La catégorie mère « Poêles » (11767) mêle plats à fondue et moules à pâtisserie. On écarte couvercles, poignées, protège-poêles
  // et ustensiles vendus seuls (le mot vient avant tout nom d'ustensile de cuisson), plats à four, moules, fondues et appareils électriques.
  "poeles-casseroles": { cats: ["34796", "34802", "34798"], max: 100, exclut: /^(?:(?!po[êe]les?|casseroles?|batteries?|sets? |lots? |ensembles? |sauteuses?|woks?|faitouts?|marmites?|cocottes?|ragoûts?|braisières?|poêlons?|\bpans?\b| [-–—|] ).)*\b(couvercles?|poignées?|manches?|protège|ustensiles?|spatules?|louches?|moules?)\b|moules? à|fondue|plats? (à|au|pour( le)?) four|\b(woks?|po[êe]les?|plats?|crêpières?|marmites?|sauteuses?|casseroles?|cuiseurs?) (à \S+ )?électriques?\b|cuit-?vapeur|anti-?débordement/i },
};
