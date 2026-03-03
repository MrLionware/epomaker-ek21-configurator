/** Physical key descriptor for the EK21 layout */
export interface PhysicalKey {
  id: string;
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  isEncoder?: boolean;
  isModifier?: boolean;
}

/**
 * EK21 physical layout - derived from the VIA JSON definition.
 *
 * Coordinate system: 1 unit = 1 standard key width (approx 54px at default scale).
 *
 * Layout:
 *   Row 0: Encoder(0,0)  Fn(1,0)    Tab(2,0)   Bksp(3,0)
 *          -- 0.25 unit gap --
 *   Row 1: NumLk(0,1.25) /(1,1.25)  *(2,1.25)  -(3,1.25)
 *   Row 2: 7(0,2.25)     8(1,2.25)  9(2,2.25)  +(3,2.25) [2u tall]
 *   Row 3: 4(0,3.25)     5(1,3.25)  6(2,3.25)
 *   Row 4: 1(0,4.25)     2(1,4.25)  3(2,4.25)  Enter(3,4.25) [2u tall]
 *   Row 5: 0(0,5.25) [2u wide]      .(2,5.25)
 */
export const EK21_LAYOUT: PhysicalKey[] = [
  // Row 0 - top row with encoder
  {
    id: "encoder",
    row: 0,
    col: 5,
    x: 0,
    y: 0,
    w: 1,
    h: 1,
    label: "Enc",
    isEncoder: true,
  },
  {
    id: "0_1",
    row: 0,
    col: 1,
    x: 1,
    y: 0,
    w: 1,
    h: 1,
    label: "Fn",
    isModifier: true,
  },
  {
    id: "0_2",
    row: 0,
    col: 2,
    x: 2,
    y: 0,
    w: 1,
    h: 1,
    label: "Tab",
    isModifier: true,
  },
  {
    id: "0_4",
    row: 0,
    col: 4,
    x: 3,
    y: 0,
    w: 1,
    h: 1,
    label: "Bksp",
    isModifier: true,
  },

  // Row 1 - NumLock row (after 0.25 gap)
  {
    id: "1_0",
    row: 1,
    col: 0,
    x: 0,
    y: 1.25,
    w: 1,
    h: 1,
    label: "Num",
    isModifier: true,
  },
  {
    id: "1_1",
    row: 1,
    col: 1,
    x: 1,
    y: 1.25,
    w: 1,
    h: 1,
    label: "/",
    isModifier: true,
  },
  {
    id: "1_2",
    row: 1,
    col: 2,
    x: 2,
    y: 1.25,
    w: 1,
    h: 1,
    label: "*",
    isModifier: true,
  },
  {
    id: "1_3",
    row: 1,
    col: 3,
    x: 3,
    y: 1.25,
    w: 1,
    h: 1,
    label: "-",
    isModifier: true,
  },

  // Row 2 - 7, 8, 9, +
  {
    id: "2_0",
    row: 2,
    col: 0,
    x: 0,
    y: 2.25,
    w: 1,
    h: 1,
    label: "7",
  },
  {
    id: "2_1",
    row: 2,
    col: 1,
    x: 1,
    y: 2.25,
    w: 1,
    h: 1,
    label: "8",
  },
  {
    id: "2_2",
    row: 2,
    col: 2,
    x: 2,
    y: 2.25,
    w: 1,
    h: 1,
    label: "9",
  },
  {
    id: "2_3",
    row: 2,
    col: 3,
    x: 3,
    y: 2.25,
    w: 1,
    h: 2,
    label: "+",
    isModifier: true,
  },

  // Row 3 - 4, 5, 6
  {
    id: "3_0",
    row: 3,
    col: 0,
    x: 0,
    y: 3.25,
    w: 1,
    h: 1,
    label: "4",
  },
  {
    id: "3_1",
    row: 3,
    col: 1,
    x: 1,
    y: 3.25,
    w: 1,
    h: 1,
    label: "5",
  },
  {
    id: "3_2",
    row: 3,
    col: 2,
    x: 2,
    y: 3.25,
    w: 1,
    h: 1,
    label: "6",
  },

  // Row 4 - 1, 2, 3, Enter
  {
    id: "4_0",
    row: 4,
    col: 0,
    x: 0,
    y: 4.25,
    w: 1,
    h: 1,
    label: "1",
  },
  {
    id: "4_2",
    row: 4,
    col: 2,
    x: 1,
    y: 4.25,
    w: 1,
    h: 1,
    label: "2",
  },
  {
    id: "4_3",
    row: 4,
    col: 3,
    x: 2,
    y: 4.25,
    w: 1,
    h: 1,
    label: "3",
  },
  {
    id: "5_2",
    row: 5,
    col: 2,
    x: 3,
    y: 4.25,
    w: 1,
    h: 2,
    label: "Enter",
    isModifier: true,
  },

  // Row 5 - 0 (2u wide), .
  {
    id: "5_0",
    row: 5,
    col: 0,
    x: 0,
    y: 5.25,
    w: 2,
    h: 1,
    label: "0",
  },
  {
    id: "5_1",
    row: 5,
    col: 1,
    x: 2,
    y: 5.25,
    w: 1,
    h: 1,
    label: ".",
  },
];

/** Total SVG viewBox dimensions */
export const LAYOUT_WIDTH = 4;
export const LAYOUT_HEIGHT = 6.25;

/** Key unit size in SVG units */
export const KEY_UNIT = 1;
/** Padding between keys in SVG units */
export const KEY_GAP = 0.05;
