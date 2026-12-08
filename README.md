# Arréa House

Site d'un hôtel de luxe imaginaire à Santorin : on découvre le lieu en vidéo, puis les suites, le spa et la réservation, au fil du défilement. **Maquette de démonstration**, l'établissement n'existe pas.

![Aperçu animé du site : la côte de Santorin vue du ciel, une table face à la mer, puis la liste des suites](media/apercu.gif)

**[Télécharger la visite complète en vidéo](https://github.com/Lilduck6/arrea-house/raw/main/media/visite.mp4)** (49 secondes, avec musique, 3 Mo)

## Ce que montre la vidéo

1. L'accueil : la falaise filmée en plein écran, avec la phrase « Where the sea becomes still ».
2. Le séjour : sept scènes en fondu qui avancent avec le défilement (chambre, table, coucher de soleil).
3. Les suites : photo, capacité, surface et atout de chacune, faciles à comparer.
4. Le spa, sur fond sombre, puis les expériences proposées autour de l'hôtel.
5. La fin : un seul bouton, réserver.

Le site est rédigé en anglais, la langue d'une clientèle internationale ; les légendes de la vidéo sont en français.

## Technique

- HTML, CSS et JavaScript, sans framework ni étape de construction.
- Défilement adouci par [Lenis](https://github.com/darkroomengineering/lenis), avec repli sur le défilement du navigateur.
- Vidéos chargées seulement quand on s'en approche.
- Mouvement réduit respecté, focus clavier visible, menu mobile utilisable au clavier, contenu lisible sans JavaScript.

## Lancer le site chez soi

```
git clone https://github.com/Lilduck6/arrea-house.git
cd arrea-house
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Auteur

Conçu et développé par Alexandre Ducret. [Voir les autres projets](https://github.com/Lilduck6).
