import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {
	characterParts,
	PaperCharacter3D,
	type Holding,
} from '../characters/PaperCharacter3D';
import {resolveCharacter, type CharacterRef} from '../characters/registry';
import {
	CameraPoseContext,
	CameraRig,
	cameraAt,
	type CameraKey,
} from '../engine/camera';
import {usePaperTextures} from '../engine/paperTexture';
import {Ground} from '../environment/kit';
import {ENVIRONMENTS, type EnvironmentRef} from '../environment/sets';
import {PROPS} from '../props/registry';
import {SKY, type SkyId, type SkyPreset} from '../style/tokens';
import {resolveCast, type CastMember} from './cast';

const SceneSetup: React.FC<{readonly sky: SkyPreset}> = ({sky}) => {
	const scene = useThree((s) => s.scene);
	const gl = useThree((s) => s.gl);
	useLayoutEffect(() => {
		scene.fog = new THREE.Fog(sky.fog, sky.fogNear, sky.fogFar);
		gl.toneMapping = THREE.NeutralToneMapping;
		gl.toneMappingExposure = 1;
		gl.shadowMap.type = THREE.PCFSoftShadowMap;
	}, [scene, gl, sky]);
	return null;
};

/**
 * One 3D shot: sky + light + camera + environment set + cast.
 * Everything a story needs is passed as data; the stage itself never
 * contains story-specific content.
 */
export const PaperStage: React.FC<{
	readonly sky: SkyId;
	readonly environment: EnvironmentRef;
	readonly camera: readonly CameraKey[];
	readonly cast: readonly CastMember[];
	readonly talking: readonly CharacterRef[];
	readonly drift: boolean;
}> = ({sky: skyId, environment, camera, cast, talking, drift}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const sky = SKY[skyId];
	const pose = cameraAt(camera, frame, drift);
	const Environment =
		typeof environment === 'string' ? ENVIRONMENTS[environment] : environment;
	const talkingDesigns = talking.map(resolveCharacter);

	// Resolve every cast member's paper parts once and load them all here,
	// outside the 3D canvas, so the render waits for the textures.
	const castKey = JSON.stringify(
		cast.map((m) => [resolveCharacter(m.character).id, m.holding ?? null]),
	);
	const members = useMemo(
		() =>
			cast.map((member) => {
				const design = resolveCharacter(member.character);
				const holding: Holding | null = member.holding
					? {
							prop: PROPS[member.holding.prop],
							at: member.holding.at,
							z: member.holding.z ?? 5,
							attachTo: member.holding.attachTo ?? 'body',
							rotate: member.holding.rotate ?? 0,
						}
					: null;
				return {design, parts: characterParts(design, holding)};
			}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[castKey],
	);
	const allParts = useMemo(
		() =>
			members.flatMap((m, i) =>
				m.parts.map((p) => ({id: `${i}:${p.id}`, svg: p.svg, box: p.box})),
			),
		[members],
	);
	const loaded = usePaperTextures(allParts);
	const texturesFor = (i: number) => {
		if (!loaded) {
			return null;
		}
		return Object.fromEntries(
			members[i].parts.map((p) => [p.id, loaded[`${i}:${p.id}`]]),
		);
	};

	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.horizon} 50%, ${sky.ground} 100%)`,
			}}
		>
			<ThreeCanvas
				width={width}
				height={height}
				shadows
				gl={{antialias: true, alpha: true}}
				camera={{fov: pose.fov, position: [...pose.position]}}
			>
				<CameraPoseContext.Provider value={pose}>
					<CameraRig />
					<SceneSetup sky={sky} />
					<hemisphereLight args={[sky.skyLight, sky.groundLight, 1.2]} />
					<ambientLight intensity={sky.ambient} />
					<directionalLight
						castShadow
						position={[-6, 11, 8]}
						intensity={sky.sunIntensity}
						color={sky.sun}
						shadow-mapSize={[2048, 2048]}
						shadow-camera-left={-14}
						shadow-camera-right={14}
						shadow-camera-top={14}
						shadow-camera-bottom={-14}
						shadow-bias={-0.0004}
						shadow-radius={6}
					/>
					<Ground color={sky.ground} />
					<Environment sky={sky} />
					{cast.map((member, i) => {
						const state = resolveCast(member, frame);
						const {design, parts} = members[i];
						return (
							<PaperCharacter3D
								key={`${design.id}-${i}`}
								design={design}
								position={state.position}
								facing={state.facing}
								action={state.action}
								actionFrame={state.actionFrame}
								talking={talkingDesigns.includes(design)}
								scale={member.scale ?? 1}
								parts={parts}
								textures={texturesFor(i)}
								tint={sky.tint}
							/>
						);
					})}
				</CameraPoseContext.Provider>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
