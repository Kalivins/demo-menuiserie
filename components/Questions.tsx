import { site } from "../content/fr/site";
import type { Question } from "../lib/fusion-textes";
import type { SourceRendue } from "../lib/image-site";
import { ImageSite } from "./ImageSite";

/**
 * Les questions qu'on pose avant de commander, et le visage qui y répond.
 *
 * L'idée vient d'un site d'office de tourisme, où cinq questions sont posées
 * à côté du portrait de la personne qui y répond. Ce qui la rend bonne n'est
 * pas la liste : c'est le visage. Une réponse signée engage quelqu'un, une
 * réponse anonyme est un texte de plus.
 *
 * Elle est reprise ici parce qu'un particulier qui commande un escalier se
 * pose exactement cinq questions avant d'appeler, toujours les mêmes, et qu'il
 * les pose au téléphone quand la page ne les traite pas. Chaque question
 * traitée ici est un appel qui devient un devis au lieu d'être un
 * renseignement.
 *
 * Rendu en `<details>` natif : aucun JavaScript, l'ouverture et la fermeture
 * sont du navigateur, et le texte des réponses reste dans le document, donc
 * lisible par un moteur de recherche même replié.
 */
export function Questions({
  questions,
  portrait,
}: {
  questions: readonly Question[];
  portrait: SourceRendue;
}) {
  if (questions.length === 0) return null;

  return (
    <section className="apparait border-t border-filet/70 py-20 sm:py-28">
      <div className="grid gap-12 lg:grid-cols-[22rem_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-16 lg:self-start">
          <p className="surtitre">{site.questions.surtitre}</p>
          <h2 className="titre-section mt-5 text-3xl sm:text-4xl">
            {site.questions.titre}
          </h2>

          <figure className="mt-10 max-w-[16rem]">
            {/* Le cadre reprend la couture de la marque : deux coins
                d'assemblage, en haut à gauche et en bas à droite. */}
            <div className="assemblage">
              <ImageSite
                source={portrait}
                sizes="(min-width: 1024px) 16rem, 60vw"
                className="w-full bg-ombre object-cover"
              />
            </div>
            <figcaption className="mt-4">
              <span className="block text-base">{site.questions.repondant}</span>
              <span className="mt-1 block text-sm text-gris">
                {site.questions.repondantRole}
              </span>
            </figcaption>
          </figure>
        </div>

        {/**
         * Ni `<dl>`, ni `<dt>`, ni `<dd>`, et c'est une correction.
         *
         * La première version enveloppait chaque question dans une liste de
         * définitions, ce qui paraissait le balisage évident. Il est invalide :
         * un `<dl>` n'accepte que des `<div>`, des `<dt>` et des `<dd>`, et le
         * `<details>` glissé entre les deux casse le groupe. Lighthouse l'a
         * chiffré, l'accessibilité de la page est tombée de 100 à 92.
         *
         * `<details>` et `<summary>` portent déjà la relation : le résumé est
         * la question, le contenu est la réponse, et le navigateur l'annonce
         * sans qu'on ait à le redire.
         */}
        <div className="border-t border-filet/70">
          {questions.map((entree, rang) => (
            <details
              key={entree.question}
              className="groupe-question border-b border-filet/70"
              name="questions"
              open={rang === 0}
            >
              <summary className="question">
                <span className="question__texte">{entree.question}</span>
                <span className="question__signe" aria-hidden="true" />
              </summary>
              <p className="reponse">{entree.reponse}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
