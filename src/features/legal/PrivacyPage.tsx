export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-5 pt-10 leading-relaxed md:px-8">
      <h1 className="text-4xl font-bold">Ochrana soukromí</h1>
      <p className="mt-4 text-lg text-muted">Krámek je ukázkový projekt. Klidně si při objednávce vymyslete jméno i adresu.</p>
      <h2 className="mt-10 text-2xl font-bold">Co ukládáme</h2>
      <p className="mt-3">
        Když dokončíte objednávku, uložíme jméno, e-mail, telefon a adresu nebo výdejní místo. Potřebujeme je k tomu, aby ukázka fungovala jako skutečný obchod: zobrazí
        se na stránce vaší objednávky a v administraci.
      </p>
      <h2 className="mt-10 text-2xl font-bold">Kdo je uvidí</h2>
      <p className="mt-3">
        Vaši objednávku otevře každý, kdo zná její odkaz, proto ho nesdílejte. Do administrace se dá nahlédnout i veřejným ukázkovým přihlášením, které ale osobní údaje
        skrývá. E-maily z veřejné ukázky neodesíláme, jen je uložíme.
      </p>
      <h2 className="mt-10 text-2xl font-bold">Jak dlouho</h2>
      <p className="mt-3">Ve veřejné ukázce objednávky i e-maily po 7 dnech automaticky mažeme. Košík mizí po 30 dnech.</p>
      <h2 className="mt-10 text-2xl font-bold">Cookies</h2>
      <p className="mt-3">
        Používáme jen nezbytné: jedna si pamatuje košík, druhá chrání formuláře před zneužitím a třetí drží přihlášení do administrace. Nic neměříme a nikoho nesledujeme.
      </p>
    </article>
  );
}
