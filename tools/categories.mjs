// Stable bit positions in the WHD2 trailer. Never reorder these keys.
export const categories = {
  Action: "action game|action-adventure game|action role-playing game|hack and slash|stealth game|survival game|survival horror|third-person shooter|vehicular combat game",
  Adventure: "action-adventure game|adventure video game|first-person adventure|graphic adventure game|point-and-click adventure|interactive film|Metroidvania",
  Arcade: "arcade|Breakout clone|maze video game|pinball video game|shooting gallery game|bat-and-ball game",
  "Beat 'em up": "beat 'em up|side-scrolling beat 'em up",
  Fighting: "2D fighting game|fighting game",
  Flight: "flight simulation video game|combat flight simulator game|space flight simulation game",
  FPS: "first-person shooter",
  Platform: "platform game|2D platform game|cinematic platformer|isometric platformer|rolling platformer|vertical platformer|puzzle-platformer|Metroidvania",
  Puzzle: "puzzle video game|puzzle-platformer|mahjong solitaire video game|sokoban video game|rocks-and-diamonds video game|quiz video game",
  Racing: "racing video game|sim racing|motorcycle simulation game",
  RPG: "action role-playing game|role-playing video game|tactical role-playing game|dungeon crawl|roguelike",
  "Run and Gun": "run and gun",
  "Shoot 'em up": "shoot 'em up|cabal shooter|fixed shooter|horizontally scrolling shooter|light-gun shooter|multidirectional shooter|rail shooter|scrolling shooter|shooter game|vertically scrolling shooter",
  Simulation: "simulation video game|biological simulation video game|business simulation game|city-building game|construction and management simulation|government simulation game|life simulation game|ship simulation game|space simulator|space trading and combat game|submarine simulator|tank simulation game|trade simulation game|vehicle simulation game|association football management game|sim racing",
  Sports: "sports video game|American football video game|association football management game|association football video game|baseball video game|basketball video game|boxing video game|cricket video game|golf video game|ice hockey video game|olympic video game|pool video game|skateboarding video game|skeet shooting|skiing video game|snooker|tennis video game|winter sports video game",
  Strategy: "strategy video game|4X|artillery game|chess video game|computer wargame|god game|grand strategy wargame|real-time strategy|real-time tactics|tactical role-playing game|turn-based strategy video game|turn-based tactics",
  "Text Adventure": "interactive fiction",
  Other: "board video game|casual game|educational video game|minigame collection|party video game|strip poker video game|educational software|game creation system|graphics software|3D computer graphics software"
}
export const names = Object.keys(categories)
export function mask(label) {
  if(names.includes(label)) return 1<<names.indexOf(label)
  return names.reduce((bits,name,i)=>categories[name].split('|').includes(label)?bits|(1<<i):bits,0)
}
