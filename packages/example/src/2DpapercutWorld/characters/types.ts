/**
 * Character design-sheet format. A character is a set of flat paper parts
 * drawn in "design pixels" (SVG, y pointing down). Every part has a pivot and
 * a parent, so limbs rotate around joints instead of drifting.
 *
 * The role decides how the shared pose system animates a part, so a new
 * character gets blinking, talking, walking, waving etc. for free.
 */
export type PartRole =
	| 'body'
	| 'head'
	| 'eyeL'
	| 'eyeR'
	| 'mouth'
	| 'mouthOpen'
	| 'armL'
	| 'armR'
	| 'legL'
	| 'legR'
	| 'tail'
	| 'earL'
	| 'earR'
	| 'wingL'
	| 'wingR'
	| 'antenna'
	| 'static';

export type PartDesign = {
	readonly id: string;
	readonly role: PartRole;
	readonly parent: string | null;
	/** Drawing area [x, y, width, height] in design px; include the stroke */
	readonly box: readonly [number, number, number, number];
	/** Joint position in design px */
	readonly pivot: readonly [number, number];
	/** Layer order relative to the parent part; higher is in front */
	readonly z: number;
	/** SVG fragment in design px */
	readonly svg: string;
};

export type CharacterDesign = {
	readonly id: string;
	readonly name: string;
	/** Colour of the speaker tag in the dialog box */
	readonly tagColor: string;
	/** Design px point that touches the ground (or hover centre for flyers) */
	readonly origin: readonly [number, number];
	/** Design px from origin to the top of the head, used for scaling */
	readonly designHeight: number;
	/** Height in world units (metres) */
	readonly worldHeight: number;
	/** Flyers hover above the ground and flap instead of walking */
	readonly flying: boolean;
	/** Optional light the character emits (e.g. Kunang) */
	readonly glow: string | null;
	readonly parts: readonly PartDesign[];
};

export type Action =
	| 'idle'
	| 'walk'
	| 'run'
	| 'wave'
	| 'surprised'
	| 'hop'
	| 'cheer'
	| 'fly'
	| 'sleep';

export type PartPose = {
	x: number;
	y: number;
	rot: number; // degrees
	sx: number;
	sy: number;
	visible: boolean;
};

export type Pose = {
	root: {x: number; y: number; rot: number; sx: number; sy: number};
	parts: Record<string, PartPose>;
};
