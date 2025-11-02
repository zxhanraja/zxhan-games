import React from 'react';
import { Game, GameCategory } from '../types';
import { BrainCircuit, Puzzle, Swords, MousePointerClick, Zap, Rocket, Gamepad2, Skull } from 'lucide-react';

// Game Component Imports
import Game2048 from '../games/Logic/Game2048';
import SnakeGame from '../games/Arcade/SnakeGame';
import TetrisGame from '../games/Arcade/TetrisGame';
import MemoryFlipGame from '../games/Memory/MemoryFlipGame';
import ReactionTimeGame from '../games/Reflex/ReactionTimeGame';
import MinesweeperGame from '../games/Logic/MinesweeperGame';
import SimonSaysGame from '../games/Memory/SimonSaysGame';
import WordleClone from '../games/Logic/WordleClone';
import BrickBreaker from '../games/Arcade/BrickBreaker';
import Pong from '../games/Arcade/Pong';
import FlappyBirdClone from '../games/Arcade/FlappyBirdClone';
import Connect4Game from '../games/Logic/Connect4Game';
import SudokuGame from '../games/Logic/SudokuGame';
import SlidingPuzzle from '../games/Logic/SlidingPuzzle';
import TowerOfHanoi from '../games/Logic/TowerOfHanoi';
import LightsOut from '../games/Logic/LightsOut';
import SpaceShooter from '../games/Arcade/SpaceShooter';
import AsteroidDodger from '../games/Arcade/AsteroidDodger';
import AimTrainer from '../games/Reflex/AimTrainer';
import DodgeTheBlocks from '../games/Reflex/DodgeTheBlocks';
import SpeedTypingTest from '../games/Reflex/SpeedTypingTest';
import PatternMemory from '../games/Memory/PatternMemory';
import SpotTheDifference from '../games/Memory/SpotTheDifference';
import Checkers from '../games/Strategy/Checkers';
import TowerDefense from '../games/Strategy/TowerDefense';
import BaseDefender from '../games/Strategy/BaseDefender';
import FruitSlice from '../games/Casual/FruitSlice';
import CarAvoider from '../games/Casual/CarAvoider';
import EndlessRunner from '../games/Casual/EndlessRunner';
import MazeRunner from '../games/Casual/MazeRunner';
import Nonogram from '../games/Logic/Nonogram';
import CrosswordBuilder from '../games/Logic/CrosswordBuilder';
import MathPuzzleGrid from '../games/Logic/MathPuzzleGrid';
import HelicopterGame from '../games/Arcade/HelicopterGame';
import JumpingCube from '../games/Arcade/JumpingCube';
import ColorMatch from '../games/Reflex/ColorMatch';
import ClickTheDot from '../games/Reflex/ClickTheDot';
import ReflexCatcher from '../games-v2/Reflex/ReflexCatcher';
import SwipeMaster from '../games/Reflex/SwipeMaster';
import RhythmClicker from '../games/Reflex/RhythmClicker';
import SequenceRemember from '../games/Memory/SequenceRemember';
import ShadowMatch from '../games/Memory/ShadowMatch';
import ChessVsAi from '../games/Strategy/ChessVsAi';
import SurvivalDodger from '../games/Strategy/SurvivalDodger';
import MiniCityBuilder from '../games/Strategy/MiniCityBuilder';
import PaperPlaneGlider from '../games/Casual/PaperPlaneGlider';
import PingPongShooter from '../games/Casual/PingPongShooter';
import BouncingBall from '../games/Casual/BouncingBall';
import BubblePop from '../games/Casual/BubblePop';
import CoinCollector from '../games/Casual/CoinCollector';
import PlatformJumper from '../games/Casual/PlatformJumper';
import FallingBlocksAvoider from '../games/Casual/FallingBlocksAvoider';


export const ALL_GAMES: Game[] = [
    // --- Logic & Puzzle ---
    { id: '2048', title: '2048', description: 'Use arrow keys or swipe to slide tiles. Tiles with the same number merge. Combine tiles to reach 2048!', category: GameCategory.LOGIC, component: Game2048, icon: Puzzle },
    { id: 'minesweeper', title: 'Minesweeper', description: 'Left-click to reveal a cell. Right-click to flag a mine. The numbers show adjacent mines. Clear the board!', category: GameCategory.LOGIC, component: MinesweeperGame, icon: Puzzle },
    { id: 'wordle-clone', title: 'Wordle Clone', description: 'Guess the hidden five-letter word in six tries. Use the keyboard. Colors show how close you are.', category: GameCategory.LOGIC, component: WordleClone, icon: Puzzle },
    { id: 'connect-4', title: 'Connect 4', description: 'Take turns with the AI to drop your discs. First player to get four in a row wins!', category: GameCategory.LOGIC, component: Connect4Game, icon: Puzzle },
    { id: 'sudoku', title: 'Sudoku', description: 'Fill the 9x9 grid so each row, column, and 3x3 box contains digits 1-9. Don\'t repeat numbers!', category: GameCategory.LOGIC, component: SudokuGame, icon: Puzzle },
    { id: 'sliding-puzzle', title: 'Sliding Puzzle', description: 'Click a tile next to the empty space to slide it. Arrange the tiles in numerical order to solve.', category: GameCategory.LOGIC, component: SlidingPuzzle, icon: Puzzle },
    { id: 'tower-of-hanoi', title: 'Tower of Hanoi', description: 'Move the entire stack of discs to the last rod. A larger disc cannot be placed on a smaller one.', category: GameCategory.LOGIC, component: TowerOfHanoi, icon: Puzzle },
    { id: 'lights-out', title: 'Lights Out', description: 'Click a square to toggle it and its adjacent squares. The goal is to turn all the lights off.', category: GameCategory.LOGIC, component: LightsOut, icon: Puzzle },
    { id: 'nonogram', title: 'Nonogram', description: 'Use number clues to fill cells and reveal a hidden picture. Left-click to fill, right-click to mark.', category: GameCategory.LOGIC, component: Nonogram, icon: Puzzle },
    { id: 'crossword-builder', title: 'Crossword', description: 'Click on a cell to see the clue. Use your keyboard to fill in the answers to complete the puzzle.', category: GameCategory.LOGIC, component: CrosswordBuilder, icon: Puzzle },
    { id: 'math-puzzle-grid', title: 'Math Puzzle Grid', description: 'Fill the grid with numbers 1-9 to make all the horizontal and vertical equations correct.', category: GameCategory.LOGIC, component: MathPuzzleGrid, icon: Puzzle },

    // --- Arcade Classics ---
    { id: 'snake', title: 'Snake', description: 'Use arrow keys or on-screen controls to change direction. Eat food to grow, but don\'t run into walls or your own tail!', category: GameCategory.ARCADE, component: SnakeGame, icon: Gamepad2 },
    { id: 'tetris', title: 'Tetris', description: 'Use arrow keys or on-screen controls to move and rotate blocks. Complete horizontal lines to clear them.', category: GameCategory.ARCADE, component: TetrisGame, icon: Gamepad2 },
    { id: 'brick-breaker', title: 'Brick Breaker', description: 'Move the paddle with your mouse or finger to bounce the ball and break all the bricks. Don\'t let the ball fall!', category: GameCategory.ARCADE, component: BrickBreaker, icon: Gamepad2 },
    { id: 'pong', title: 'Pong', description: 'The original paddle game. Move your paddle with the mouse or finger to hit the ball past your AI opponent.', category: GameCategory.ARCADE, component: Pong, icon: Gamepad2 },
    { id: 'flappy-bird-clone', title: 'Flappy Bird Clone', description: 'Click, tap, or press spacebar to make the bird flap. Navigate through the pipes without crashing.', category: GameCategory.ARCADE, component: FlappyBirdClone, icon: Gamepad2 },
    { id: 'space-shooter', title: 'Space Shooter', description: 'Use arrow keys or on-screen buttons to move and shoot. Destroy the enemy ships before they reach you.', category: GameCategory.ARCADE, component: SpaceShooter, icon: Rocket },
    { id: 'asteroid-dodger', title: 'Asteroid Dodger', description: 'Use arrow keys to fly your ship and dodge incoming asteroids. Survive as long as you can.', category: GameCategory.ARCADE, component: AsteroidDodger, icon: Rocket },
    { id: 'helicopter-game', title: 'Helicopter Game', description: 'Click/tap and hold to fly up, release to go down. Navigate the cave without hitting the walls.', category: GameCategory.ARCADE, component: HelicopterGame, icon: Gamepad2 },
    { id: 'jumping-cube', title: 'Jumping Cube', description: 'The cube moves automatically. Click, tap, or press space to jump over the spikes and gaps.', category: GameCategory.ARCADE, component: JumpingCube, icon: Gamepad2 },

    // --- Reflex & Reaction ---
    { id: 'reaction-time', title: 'Reaction Test', description: 'Wait for the screen to turn green, then click as fast as you can. A lower time is a better score.', category: GameCategory.REFLEX, component: ReactionTimeGame, icon: Zap },
    { id: 'aim-trainer', title: 'Aim Trainer', description: 'Click the targets as they appear. You have 30 seconds to hit as many as you can.', category: GameCategory.REFLEX, component: AimTrainer, icon: MousePointerClick },
    { id: 'dodge-the-blocks', title: 'Dodge Blocks', description: 'Use arrow keys or on-screen buttons to move your character and avoid the falling blocks.', category: GameCategory.REFLEX, component: DodgeTheBlocks, icon: Zap },
    { id: 'speed-typing-test', title: 'Typing Test', description: 'Type the given text as quickly and accurately as you can. Your score is measured in Words Per Minute.', category: GameCategory.REFLEX, component: SpeedTypingTest, icon: MousePointerClick },
    { id: 'color-match-speed', title: 'Color Match', description: 'A color name will appear in a random color. Click the button that matches the WORD, not the text color.', category: GameCategory.REFLEX, component: ColorMatch, icon: Zap },
    { id: 'click-the-dot', title: 'Click the Dot', description: 'A dot will appear in a random spot for a short time. Click as many as you can before the timer runs out.', category: GameCategory.REFLEX, component: ClickTheDot, icon: MousePointerClick },
    { id: 'reflex-catcher', title: 'Reflex Catcher', description: 'Use arrow keys or on-screen buttons to move the bucket. Catch the falling fruit and avoid the bombs.', category: GameCategory.REFLEX, component: ReflexCatcher, icon: Zap },
    { id: 'swipe-master', title: 'Swipe Master', description: 'An arrow will appear on screen. Click and drag your mouse quickly in the same direction to score.', category: GameCategory.REFLEX, component: SwipeMaster, icon: MousePointerClick },
    { id: 'rhythm-clicker', title: 'Rhythm Clicker', description: 'Notes will fall from the top. Press the corresponding key (D, F, J, K) or tap the on-screen buttons as they hit the line.', category: GameCategory.REFLEX, component: RhythmClicker, icon: Zap },
    
    // --- Memory & Focus ---
    { id: 'memory-flip', title: 'Memory Flip', description: 'Click cards to flip them. Find and match all the pairs to win in the fewest moves possible!', category: GameCategory.MEMORY, component: MemoryFlipGame, icon: BrainCircuit },
    { id: 'simon-says', title: 'Simon Says', description: 'Watch the sequence of colors, then repeat it by clicking the pads in the same order.', category: GameCategory.MEMORY, component: SimonSaysGame, icon: BrainCircuit },
    { id: 'pattern-memory-grid', title: 'Pattern Grid', description: 'A pattern will flash on the grid. Memorize it and then click the tiles to replicate it correctly.', category: GameCategory.MEMORY, component: PatternMemory, icon: BrainCircuit },
    { id: 'spot-the-difference', title: 'Spot Difference', description: 'Look at the two images and click on the 5 differences in the right-side image to win.', category: GameCategory.MEMORY, component: SpotTheDifference, icon: BrainCircuit },
    { id: 'sequence-remember', title: 'Sequence', description: 'Memorize the sequence of numbers that appears on screen, then type it back correctly.', category: GameCategory.MEMORY, component: SequenceRemember, icon: BrainCircuit },
    { id: 'shadow-match', title: 'Shadow Match', description: 'An object will be shown. Look at the shadows and click the one that perfectly matches the object.', category: GameCategory.MEMORY, component: ShadowMatch, icon: BrainCircuit },
    
    // --- Strategy & Survival ---
    { id: 'checkers', title: 'Checkers', description: 'The classic board game. Play against a simple AI. Capture all opponent pieces to win.', category: GameCategory.STRATEGY, component: Checkers, icon: Swords },
    { id: 'tower-defense', title: 'Tower Defense', description: 'Stop enemies from reaching the end. Click empty slots to buy towers. Survive as many waves as possible.', category: GameCategory.STRATEGY, component: TowerDefense, icon: Swords },
    { id: 'base-defender', title: 'Base Defender', description: 'Aim with your mouse and click to shoot enemies that approach from all sides. Survive the waves.', category: GameCategory.STRATEGY, component: BaseDefender, icon: Skull },
    { id: 'chess-vs-ai', title: 'Chess vs AI', description: 'The classic game of strategy. Play against a simple AI that makes random valid moves. Capture the king to win.', category: GameCategory.STRATEGY, component: ChessVsAi, icon: Swords },
    { id: 'survival-dodger', title: 'Survival Dodger', description: 'Move your character with the mouse. Dodge the red enemies that chase you for as long as you can.', category: GameCategory.STRATEGY, component: SurvivalDodger, icon: Skull },
    { id: 'mini-city-builder', title: 'Mini City Builder', description: 'Place buildings to grow your city. Balance residential, commercial, and parks to maximize happiness.', category: GameCategory.STRATEGY, component: MiniCityBuilder, icon: Swords },
    
    // --- Casual & Fun ---
    { id: 'fruit-slice', title: 'Fruit Slice', description: 'Click and drag your mouse across fruits to slice them. Score points but don\'t slice the bombs!', category: GameCategory.CASUAL, component: FruitSlice, icon: Gamepad2 },
    { id: 'car-avoider', title: 'Car Avoider', description: 'Use arrow keys or on-screen buttons to steer your car and dodge the oncoming traffic.', category: GameCategory.CASUAL, component: CarAvoider, icon: Rocket },
    { id: 'endless-runner', title: 'Endless Runner', description: 'Press the spacebar, click, or tap to jump over obstacles. Run as far as you can.', category: GameCategory.CASUAL, component: EndlessRunner, icon: Gamepad2 },
    { id: 'maze-runner', title: 'Maze Runner', description: 'Use arrow keys or the on-screen D-pad to navigate from the start (green) to the finish (red) of the maze.', category: GameCategory.CASUAL, component: MazeRunner, icon: Puzzle },
    { id: 'paper-plane-glider', title: 'Paper Plane', description: 'Click to give your paper plane an upward boost. Try to fly as far as you can without hitting the ground.', category: GameCategory.CASUAL, component: PaperPlaneGlider, icon: Rocket },
    { id: 'ping-pong-shooter', title: 'Ping Pong Shooter', description: 'Aim with the mouse and click to shoot ping pong balls. Hit all the targets to win.', category: GameCategory.CASUAL, component: PingPongShooter, icon: Rocket },
    { id: 'bouncing-ball', title: 'Bouncing Ball', description: 'The ball will drop on its own. Click or tap on the blue platforms to rotate them. Guide the bouncing ball into the green goal area to win.', category: GameCategory.CASUAL, component: BouncingBall, icon: Gamepad2 },
    { id: 'bubble-pop', title: 'Bubble Pop', description: 'Bubbles will float up from the bottom of the screen. Click to pop them before they disappear!', category: GameCategory.CASUAL, component: BubblePop, icon: Gamepad2 },
    { id: 'coin-collector', title: 'Coin Collector', description: 'A simple platformer. Use arrow keys or on-screen buttons to move and jump. Collect all the coins to win the level.', category: GameCategory.CASUAL, component: CoinCollector, icon: Gamepad2 },
    { id: 'platform-jumper', title: 'Sticky Man', description: 'Use arrow keys or on-screen controls to move and jump. Stick to walls, slide down, and wall-jump to reach the goal!', category: GameCategory.CASUAL, component: PlatformJumper, icon: Gamepad2 },
    { id: 'falling-blocks-avoider', title: 'Block Avoider', description: 'Use arrow keys or on-screen buttons to move your character. Avoid the blocks of different sizes falling from the sky.', category: GameCategory.CASUAL, component: FallingBlocksAvoider, icon: Skull },
];