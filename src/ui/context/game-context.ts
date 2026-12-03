import { createContext } from "@lit/context";
import { GameEngine } from "../../application/game-engine";

export const gameEngineContext = createContext<GameEngine>("game-engine-context");
