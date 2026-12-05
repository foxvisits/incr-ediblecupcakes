# GSC / Bing - kolejka zgłoszeń do indeksacji

Stan na 5 grudnia 2026 (dane z Search Console za 16 miesięcy):

- W sitemapie jest 274 adresów, a Google pokazał w wynikach tylko 75 z nich.
- Żadna strona opublikowana po 24 sierpnia 2026 (ok. 95 przepisów i ok. 30
  poradników) nie dostała ani jednego wyświetlenia.
- Zastój zaczął się w tygodniu sierpniowej aktualizacji Google przeciw spamowi
  (start 18.08.2026). Technicznie strony są poprawne (index, follow, canonical,
  sitemap pobrana 26.11.2026).

Ręczne zgłaszanie pomaga tylko trochę: Google sam decyduje, co indeksuje.
Najwięcej daje dalsze dodawanie unikalnych treści i linkowanie ich z mocnych stron.

## Google Search Console (robi agent w przeglądarce)

1. Indeksowanie > Mapy witryn: zgłoś ponownie `https://incr-ediblecupcakes.com/sitemap.xml`.
2. Sprawdzenie adresu URL > Poproś o zindeksowanie, maksymalnie 10 adresów dziennie,
   w kolejności poniżej. Jeśli adres jest już „zindeksowany”, pomiń go i weź następny.
3. Zapisz przy każdym adresie status sprzed zgłoszenia (np. „Wykryta - obecnie nie
   zindeksowana”, „Zeskanowana - obecnie nie zindeksowana”) i wyślij zrzut raportu
   Indeksowanie > Strony.

### Dzień 1 (poradniki odpowiadające na częste pytania)
1. /guides/cupcakes-for-afternoon-tea-sizes-flavors-presentation (od 6 grudnia; Google już pokazuje stronie frazę „high tea cupcakes”)
2. /guides/how-many-cupcakes-do-you-need-for-a-party
3. /guides/how-much-frosting-do-you-need-for-cupcakes
4. /guides/types-of-frosting-for-cupcakes-compared
5. /guides/how-to-test-cupcakes-for-doneness
6. /guides/what-oven-temperature-makes-the-best-cupcakes
7. /guides/why-are-my-cupcakes-dry
8. /guides/cupcake-troubleshooting
9. /guides/how-to-fix-runny-or-too-stiff-frosting
10. /guides/frosting-vs-icing-vs-glaze-difference

### Dzień 2
11. /guides/how-to-make-pipeable-cream-cheese-frosting
12. /guides/stabilized-whipped-cream-frosting-for-cupcakes
13. /guides/how-to-frost-cupcakes-without-a-piping-bag
14. /guides/cupcake-storage-room-temp-fridge-or-freezer
15. /guides/how-to-halve-or-double-a-cupcake-recipe
16. /guides/why-do-cupcakes-crack-on-top
17. /guides/why-do-cupcakes-dome-or-balloon
18. /guides/high-altitude-cupcake-baking-adjustments
19. /guides/keto-sweeteners-for-cupcakes-erythritol-vs-allulose-vs-monk-fruit
20. /guides/how-to-make-any-cupcake-recipe-vegan

### Dzień 3 (przepisy, których Google jeszcze nie pokazał)
21. /recipe/speculoos-brown-butter-cupcakes
22. /recipe/brown-sugar-eggnog-cupcakes
23. /recipe/spiced-gingerbread-latte-cupcakes
24. /recipe/red-velvet-reindeer-cupcakes
25. /recipe/christmas-tree-swirl-cupcakes
26. /recipe/caramel-apple-cider-cupcakes
27. /recipe/apple-cider-donut-cupcakes
28. /recipe/banana-pudding-cupcakes
29. /recipe/salted-caramel-harvest-cupcakes
30. /recipe/cherry-blossom-cupcakes

### Dalej
- Zbiory przepisów (strony, które linkują wiele przepisów naraz) zgłaszaj w dniu publikacji:
  - 9 grudnia: /guides/christmas-cupcake-ideas
  - 22 stycznia: /guides/valentines-day-cupcake-ideas
  - 25 stycznia: /guides/easy-cupcake-recipes-for-beginners
  - 27 stycznia: /guides/birthday-cupcake-ideas-for-kids-parties
  - 2 lutego: /guides/cupcakes-from-around-the-world
  - 4 lutego: /guides/unique-cupcake-flavors-to-try
  - 6 lutego: /guides/boozy-cupcakes-cocktail-liqueur-flavors
- Nowe unikalne przepisy wychodzą codziennie od 17 grudnia do 1 lutego (lista w arkuszu,
  zakładka Recipes, wiersze 185-230). Zgłaszaj je w dniu publikacji, w limicie 10 dziennie.
- Powtarzaj zgłoszenie tego samego adresu najwyżej raz na 2 tygodnie.

## Bing Webmaster Tools

1. Dodaj witrynę przez „Import z Google Search Console” (najszybsza weryfikacja).
2. Zgłoś sitemapę `https://incr-ediblecupcakes.com/sitemap.xml`.
3. IndexNow zgłasza nowe adresy automatycznie przy każdej publikacji.
   Klucz zmieniony 5 grudnia 2026 na `d29e493defd0ac51b2e935a5de7bb501`
   (stary klucz był trwale odrzucany: „UserForbiddedToAccessSite”).

## Metryki do sprawdzenia
- Po 14 dniach: ile adresów z listy ma status „zindeksowana”.
- Po 30 dniach: liczba stron z wyświetleniami w Search Console (dziś 75 z 274).
