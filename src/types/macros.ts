export interface MacroActionTap {
  type: "Tap";
  keycode: number;
}

export interface MacroActionDown {
  type: "Down";
  keycode: number;
}

export interface MacroActionUp {
  type: "Up";
  keycode: number;
}

export interface MacroActionDelay {
  type: "Delay";
  ms: number;
}

export type MacroAction =
  | MacroActionTap
  | MacroActionDown
  | MacroActionUp
  | MacroActionDelay;
