// 100% hand-coded ASCII art — zero AI images!
// Inspired by angel Miku twintails, gothic butterfly oracle girls, and dreamy water motifs.

export const ASCII_MIKU_LEFT = String.raw`
             .  *   .---===---.   *  .
               .   '-----------'   .
             _.--''   _______   ''--._
           .'   _.-''/ / | \ \''-._   '.
          /   .'    / /  |  \ \    '.   \
         /   /    /| |  ___  | |\    \   \
    *   /   /    / | | /   \ | | \    \   \   ♪
       /   /    /  | || (+) | ||  \    \   \
      /   /    /   | ||  ^  | ||   \    \   \
     /   /  __/_   | | \___/ | |   _\__  \   \
    /   /__/    \  | |  \_/  | |  /    \__\   \
   /   /  /      \ | | /| |\ | | /      \  \   \
  |   |  |  ~~~~  \| |/ | | \| |/  ~~~~  |  |   |
  |   |  |  \  /   | |  |0|  | |   \  /  |  |   |
  |   |  |   \/    | |  |1|  | |    \/   |  |   |
   \  |  |         | | /   \ | |         |  |  /
    \ |  |    *    | |/     \| |    *    |  | /
     \|  |         | |       | |         |  |/
      \  |   ♫     | |  ~~~  | |     ♪   |  /
       \ |         | | /   \ | |         | /
        \|         |_|/     \|_|         |/
         '         / /       \ \         '
                  /_/         \_\
         .   *   ~  angel miku  ~   *   .
`;

export const ASCII_ORACLE_GIRL_RIGHT = String.raw`
        .   *      ,_   _,      *   .
                  /  \_/  \        .
         ✧       |  (✿)    |     _.-._
                  \  / \  /    .'  _  '.
                   ''   ''    /  /   \  \
             .---.           |  |  *  |  |
           .'     '.          \  \___/  /
          /  _____  \          '._____.'
         |  /|||||\  |             |
         | ||||||||| |      ,_   _,
         | ||(·) (·)||     /  \_/  \
         | ||   ^   ||    |  (✧)    |
         | || \___/ ||     \  / \  /
         | ||  | |  ||      ''   ''
         | || /| |\ ||
         | ||/ | | \||     ~  .  ~  .  ~
         | |   |✿|   |    .  ~  .  ~  .
         | |  /   \  |
         | | / ~~~ \ |     *   .   ✧
         |_|/       \|
            |  \ /  |     ~ butterfly oracle ~
            |   V   |
`;

export const ASCII_CARD_BACK = String.raw`
  .  *   ✧   *  .
     .-""""""-.
   .'    __    '.
  /    .'  )  ✦  \
 |    (   (       |
 |     '.  )   ✧  |
  \      ''      /
   '. ~~~~~~~~ .'
     '-......-'
  ~ ~  ORACLE  ~ ~
`;

export const ASCII_CARD_ART: Record<string, string> = {
  'still-water': String.raw`
      .-"""-.
     /   ☽   \
    ~~~~~~~~~~~
   ~ ~ ~ ~ ~ ~ ~
    ~  ~   ~  ~
  `,
  'ink-moon': String.raw`
      _.._
    .' .-'` + '`' + String.raw`
   /  /    ✦
   |  |   ✧
   \  '.__
    '._..-'
  `,
  'river-stone': String.raw`
      .-----.
    .'  ~~~  '.
   (   (ooo)   )
    '---------'
   ~ ~ ~ ~ ~ ~ ~
  `,
  'lotus-root': String.raw`
      \  |  /
    .-'\ | /'-.
   (  ( \V/ )  )
    '-._____.-'
   ~~~~~~~~~~~~~
  `,
  'empty-bowl': String.raw`
      .  ✦  .
    ___________
    \         /
     \       /
      '-----'
  `,
  'paper-boat': String.raw`
        /\
       /  \
      /____\
   \__________/
   ~~~~~~~~~~~~
  `,
  'golden-fish': String.raw`
       ___
    .-'   '-.  /\
   (  o      ><  )
    '-.___.-'  \/
     ~  ~  ~  ~
  `,
  lantern: String.raw`
       _|_
     .' | '.
    (  ✦|✦  )
    (  ~~~  )
     '. | .'
       '|'
  `,
  crane: String.raw`
       __
     <(o )___
      ( ._> /
       '---'
      ~  |  ~
  `,
  'painted-sky': String.raw`
     \  |  /
    -- (☼) --
   ___/   \___
   ~~~~~~~~~~~
  `,
  'hidden-star': String.raw`
        |
      \ | /
    --- ✦ ---
      / | \
        |
  `,
  'drifting-cloud': String.raw`
       .--.
    .-(    ).
   (___.__)__)
     °  .  °
  `,
  'rising-kite': String.raw`
        /\
       /✦ \
       \  /
        \/
         ~` + '`' + String.raw`~
  `,
  'drifting-petal': String.raw`
     .  ✿  .
       / \
      ( ❀ )
       \ /
    ~ ~ ~ ~ ~
  `,
  'tangled-thread': String.raw`
     .---.
    ( (o) )
     '-.-'
      / \
     ~   ~
  `,
  'cracked-vessel': String.raw`
      .===.
      ) / (
     / /✦  \
    |  \  / |
     '-----'
  `,
  'shrouded-path': String.raw`
    ~ ~ ~ ~ ~
     ~ / \ ~
    ~ /   \ ~
     /     \
  `,
  'fallen-leaf': String.raw`
       /\
      /  \
     ( \/ )
      \||/
       ||
  `,
  'confused-frog': String.raw`
      (o)_(o)
     (   -   )
     /|     |\
    (_|_____|_)
    ~~~~~~~~~~~
  `,
  'sleepy-dragon': String.raw`
       zZz
     /\_/\  ~
    ( -.- )~~
     > ^ <
  `,
  'lost-sandal': String.raw`
      .----.
     /  /\  \
    |  (  )  |
     \______/
       ?  ?
  `,
  'overfull-cup': String.raw`
      ~ ~ ~
     .-----.
    (  ~~~  )D
     \     /
      '---'
  `,
  'runaway-cart': String.raw`
    \______
     |##|##|
     '-----'
      O   O ~
  `,
  'bubble-koi': String.raw`
      o  O  °
    .-------.
   (  ><> o  )
    '-------'
      °  o
  `,
};
