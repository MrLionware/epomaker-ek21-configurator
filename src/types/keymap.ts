export interface KeyEntry {
  code: number;
  label: string;
}

export interface KeymapData {
  layers: number;
  /** keymap[layer][row][col] */
  keymap: KeyEntry[][][];
}

export interface EncoderData {
  clockwise_code: number;
  clockwise_label: string;
  counter_clockwise_code: number;
  counter_clockwise_label: string;
}
