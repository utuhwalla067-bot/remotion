/** A flat papercut prop (map, letter, basket...). Drawn in its own design px. */
export type PropDesign = {
	readonly id: string;
	readonly name: string;
	readonly box: readonly [number, number, number, number];
	readonly svg: string;
};
