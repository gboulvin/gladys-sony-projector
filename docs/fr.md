# Sony Projector

Projecteurs Sony : allumer, éteindre et lire l'état via le réseau local

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Sony Projector** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Activez le contrôle réseau (PJ Talk / SDCP) dans le menu du projecteur et donnez-lui une adresse IP fixe. Ouvrez ensuite l'onglet **Configuration** de l'intégration :

- **Adresse du projecteur** : l'adresse IP ou le nom d'hôte du projecteur (obligatoire).
- **Port SDCP** : 53484 par défaut.
- **Intervalle de rafraîchissement** : fréquence de lecture de l'état, 60 secondes minimum.

**Tester la connexion** vérifie que le projecteur répond. Tout reste sur votre réseau local : pas de cloud, pas de compte.

## Utilisation

Lancez une recherche dans Gladys et ajoutez l'appareil **Sony Projector** : son interrupteur **Power** allume ou éteint le projecteur et suit son état réel (le démarrage compte comme allumé).

## Scènes et tableaux de bord

- Déclencheurs : **Alimentation du projecteur modifiée** (filtre sur le nouvel état ; variables `state` et `status` : standby, warming_up, on, cooling_down) et **Projecteur injoignable**.
- Actions : **Allumer le projecteur**, **Éteindre le projecteur** et **Lire l'état du projecteur**, qui renvoient `state` et `status`.
- Widget **Projecteur** : la phase actuelle, avec des boutons allumer et éteindre.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-sony-projector/issues).
