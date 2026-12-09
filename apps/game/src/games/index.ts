import { createElement, type ComponentType } from 'react';
import { preschoolGardenCards, preschoolNumberCards, preschoolPlayCards } from '@melina/shared';
import { AppleCrates } from './AppleCrates';
import { AlphabetRace } from './AlphabetRace';
import { Dominoes } from './Dominoes';
import { Change, Puzzle, Seek } from './FindGames';
import { FrogJump } from './FrogJump';
import { ExploreQuartier } from './ExploreQuartier';
import { GardenSays } from './GardenSays';
import { HiddenWords } from './HiddenWords';
import { ListenGarden } from './ListenGarden';
import { GardenPairs } from './GardenPairs';
import { MysteryStory } from './MysteryStory';
import { NumberPath } from './NumberPath';
import { NumberTrain } from './NumberTrain';
import { WordFishing } from './WordFishing';
import { Preschool } from './Preschool';
import { LogicGame } from './LogicGame';
import { CodingGame } from './CodingGame';
import { Drag, Rhythm, StopGo, Trace } from './MotorGames';
import { MoveBreak } from './MoveBreak';
import './math-game-moves.css';

/** Mini-games available on screen, by server identifier. */
export const gameScreens: Record<string, ComponentType<{ onExit: () => void }>> = {
  'game.explore-quartier': ExploreQuartier,
  'game.apple-crates': AppleCrates,
  'game.number-train': NumberTrain,
  'game.frog-jump': FrogJump,
  'game.word-fishing': WordFishing,
  'game.mystery-story': MysteryStory,
  'game.number-path': NumberPath,
  'game.hidden-words': HiddenWords,
  'game.dominoes': Dominoes,
  'game.listen-garden': ListenGarden,
  'game.garden-says': GardenSays,
  'game.garden-pairs': GardenPairs,
  'game.alphabet-race': AlphabetRace,
  'game.logic-coding': CodingGame,
  // client only: no rounds, no points
  'game.move-break': MoveBreak,
  'game.motor-stop-go': StopGo,
  'game.motor-trace': Trace,
  'game.motor-drag': Drag,
  'game.motor-rhythm': Rhythm,
  'game.logic-puzzle': Puzzle,
  'game.logic-seek': Seek,
  'game.logic-change': Change,
  ...Object.fromEntries(([
    ['game.logic-patterns', 'Les colliers du jardin'], ['game.logic-sorting', 'L’intrus du potager'], ['game.logic-matrix', 'Le carré qui manque'],
    ['game.logic-rotate', 'Les formes qui tournent'], ['game.logic-detective', 'Le détective du jardin'],
  ] as const).map(([gameId, title]) => [gameId, (props: { onExit: () => void }) => createElement(LogicGame, { ...props, gameId, title })])),
  'game.preschool-shapes': props => createElement(Preschool, { ...props, gameId: 'game.preschool-shapes', title: 'Les formes du jardin' }),
  'game.preschool-baskets': props => createElement(Preschool, { ...props, gameId: 'game.preschool-baskets', title: 'Les petits paniers' }),
  'game.preschool-animals': props => createElement(Preschool, { ...props, gameId: 'game.preschool-animals', title: 'Les amis du jardin' }),
  ...Object.fromEntries(Object.entries({ ...preschoolNumberCards, ...preschoolGardenCards, ...preschoolPlayCards }).map(([activity, card]) => {
    const gameId = `game.preschool-${activity}`;
    return [gameId, (props: { onExit: () => void }) => createElement(Preschool, { ...props, gameId, title: card.title })];
  })),
};
