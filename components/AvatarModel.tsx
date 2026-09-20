"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { subscribeSpeaking, getSpeaking } from "./speechBus";

const MODEL_URL = "/avatar.glb";

/**
 * Computes the local quaternion `bone` needs so that the direction from
 * `bone` to `child` (currently measured from the model's actual bind
 * pose, not assumed) points along `targetWorldDir` in world space.
 * This measures real geometry instead of guessing Euler angles per rig.
 */
function quaternionForWorldDirection(
  bone: THREE.Object3D,
  child: THREE.Object3D,
  targetWorldDir: THREE.Vector3
): THREE.Quaternion {
  const boneWorldPos = new THREE.Vector3();
  const childWorldPos = new THREE.Vector3();
  bone.getWorldPosition(boneWorldPos);
  child.getWorldPosition(childWorldPos);
  const currentWorldDir = childWorldPos.sub(boneWorldPos).normalize();

  const worldDelta = new THREE.Quaternion().setFromUnitVectors(
    currentWorldDir,
    targetWorldDir.clone().normalize()
  );

  const parentWorldQuat = new THREE.Quaternion();
  if (bone.parent) bone.parent.getWorldQuaternion(parentWorldQuat);
  const parentWorldQuatInverse = parentWorldQuat.clone().invert();
  const localDelta = parentWorldQuatInverse
    .multiply(worldDelta)
    .multiply(parentWorldQuat);

  return bone.quaternion.clone().premultiply(localDelta);
}

/**
 * Finds every SkinnedMesh in the loaded scene that has morph targets,
 * and returns a lookup from ARKit-style morph name -> {mesh, index}
 * pairs (a name can appear on more than one mesh, e.g. head + teeth).
 */
function collectMorphTargets(root: THREE.Object3D) {
  const map: Record<string, { mesh: THREE.Mesh; index: number }[]> = {};
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (
      (mesh as THREE.SkinnedMesh).isSkinnedMesh &&
      mesh.morphTargetDictionary &&
      mesh.morphTargetInfluences
    ) {
      for (const [name, index] of Object.entries(mesh.morphTargetDictionary)) {
        if (!map[name]) map[name] = [];
        map[name].push({ mesh, index });
      }
    }
  });
  return map;
}

function setMorph(
  targets: Record<string, { mesh: THREE.Mesh; index: number }[]>,
  name: string,
  value: number
) {
  const entries = targets[name];
  if (!entries) return;
  for (const { mesh, index } of entries) {
    if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[index] = value;
  }
}

function Avatar({ onFramed }: { onFramed: (info: { center: THREE.Vector3; height: number }) => void }) {
  const { scene } = useGLTF(MODEL_URL);
  const group = useRef<THREE.Group>(null);
  const morphTargets = useMemo(() => collectMorphTargets(scene), [scene]);
  const framed = useRef(false);

  // Bones we'll animate directly for gestures/idle motion.
  const bones = useMemo(() => {
    const find = (name: string) => scene.getObjectByName(name) as THREE.Bone | undefined;
    return {
      head: find("Head"),
      neck: find("Neck"),
      spine2: find("Spine2"),
      rightArm: find("RightArm"),
      rightForeArm: find("RightForeArm"),
      rightHand: find("RightHand"),
      leftArm: find("LeftArm"),
      leftForeArm: find("LeftForeArm"),
      leftHand: find("LeftHand"),
    };
  }, [scene]);

  // Capture bind-pose rotations so gestures are relative offsets, not
  // absolute overwrites (keeps the rest of the rig's pose intact).
  const restRotations = useRef<Record<string, THREE.Euler>>({});
  useEffect(() => {
    Object.entries(bones).forEach(([key, bone]) => {
      if (bone) restRotations.current[key] = bone.rotation.clone();
    });
  }, [bones]);

  // Auto-fit: recenter the model on X/Z, drop its feet to y=0, and report
  // its real height so the camera can be positioned correctly instead of
  // relying on guessed numbers (which is what broke framing last time).
  const baseY = useRef(0);

  // Measured (not guessed) arm poses: computed once from the model's own
  // bind-pose geometry so the arm actually points where we ask, regardless
  // of this specific rig's axis/sign conventions.
  const idleQuatLeft = useRef<THREE.Quaternion | null>(null);
  const idleQuatRight = useRef<THREE.Quaternion | null>(null);
  const waveQuatRight = useRef<THREE.Quaternion | null>(null);

  useEffect(() => {
    if (framed.current) return;
    framed.current = true;
    scene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    scene.position.x -= center.x;
    scene.position.z -= center.z;
    scene.position.y -= box.min.y; // feet at y = 0
    baseY.current = scene.position.y;
    onFramed({ center: new THREE.Vector3(0, size.y / 2, 0), height: size.y });

    // Straight down, in world space, for both arms at rest.
    const down = new THREE.Vector3(0, -1, 0);
    if (bones.leftArm && bones.leftForeArm) {
      idleQuatLeft.current = quaternionForWorldDirection(bones.leftArm, bones.leftForeArm, down);
    }
    if (bones.rightArm && bones.rightForeArm) {
      idleQuatRight.current = quaternionForWorldDirection(bones.rightArm, bones.rightForeArm, down);
      // Raised up and out to the side, for the greeting wave.
      const raised = new THREE.Vector3(0.55, 0.65, 0.3);
      waveQuatRight.current = quaternionForWorldDirection(bones.rightArm, bones.rightForeArm, raised);
    }
  }, [scene, onFramed, bones]);

  const isSpeaking = useRef(getSpeaking());
  useEffect(() => {
    return subscribeSpeaking((v) => {
      isSpeaking.current = v;
    });
  }, []);

  const jawEnergy = useRef(0);
  const nextBlinkAt = useRef(2 + Math.random() * 3);
  const blinkProgress = useRef(0); // -1 = not blinking
  const waveStart = useRef<number | null>(null);
  const waveActiveRef = useRef(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!group.current) return;

    // Gentle idle breathing bob (relative to the auto-fit baseline, not 0).
    group.current.position.y = baseY.current + Math.sin(t * 1.1) * 0.015;

    // Subtle head sway so the avatar doesn't look frozen.
    if (bones.head && restRotations.current.head) {
      const rest = restRotations.current.head;
      bones.head.rotation.y = rest.y + Math.sin(t * 0.35) * 0.08;
      bones.head.rotation.x = rest.x + Math.sin(t * 0.5) * 0.03;
    }
    if (bones.neck && restRotations.current.neck) {
      const rest = restRotations.current.neck;
      bones.neck.rotation.y = rest.y + Math.sin(t * 0.35) * 0.04;
    }

    // Idle "arms hanging at the sides" — apply the measured quaternion
    // directly. The wave below slerps the right arm toward its measured
    // "raised" quaternion instead, then eases back to this one.
    if (bones.leftArm && idleQuatLeft.current) {
      bones.leftArm.quaternion.copy(idleQuatLeft.current);
    }
    if (!waveActiveRef.current && bones.rightArm && idleQuatRight.current) {
      bones.rightArm.quaternion.copy(idleQuatRight.current);
    }

    // Periodic blink.
    if (blinkProgress.current < 0 && t > nextBlinkAt.current) {
      blinkProgress.current = 0;
    }
    if (blinkProgress.current >= 0) {
      blinkProgress.current += delta / 0.12; // ~120ms blink
      const closed = Math.sin(Math.min(blinkProgress.current, 1) * Math.PI);
      setMorph(morphTargets, "eyeBlinkLeft", closed);
      setMorph(morphTargets, "eyeBlinkRight", closed);
      if (blinkProgress.current >= 1) {
        blinkProgress.current = -1;
        nextBlinkAt.current = t + 2.5 + Math.random() * 3.5;
      }
    }

    // Jaw/mouth movement while the voice intro is speaking — a simple
    // layered-sine approximation of speech (no per-phoneme viseme data
    // is available from the browser TTS, so this reads as natural
    // "talking" motion rather than exact lip-sync).
    const targetEnergy = isSpeaking.current ? 1 : 0;
    jawEnergy.current += (targetEnergy - jawEnergy.current) * Math.min(delta * 6, 1);
    if (jawEnergy.current > 0.01) {
      const talk =
        (Math.sin(t * 14) * 0.5 + Math.sin(t * 23 + 1.3) * 0.3 + 0.8) / 1.6;
      setMorph(morphTargets, "jawOpen", talk * 0.45 * jawEnergy.current);
      setMorph(morphTargets, "mouthFunnel", Math.max(0, talk - 0.6) * 0.3 * jawEnergy.current);
    } else {
      setMorph(morphTargets, "jawOpen", 0);
      setMorph(morphTargets, "mouthFunnel", 0);
    }

    // One-time friendly wave shortly after the avatar appears — slerps
    // the right arm from its measured idle quaternion to its measured
    // "raised" quaternion, then back.
    if (waveStart.current === null && t > 0.6) {
      waveStart.current = t;
    }
    if (
      waveStart.current !== null &&
      bones.rightArm &&
      bones.rightHand &&
      idleQuatRight.current &&
      waveQuatRight.current &&
      restRotations.current.rightHand
    ) {
      const wt = t - waveStart.current;
      const duration = 2.2;
      waveActiveRef.current = wt >= 0 && wt <= duration;
      if (waveActiveRef.current) {
        // Ease up, wiggle the hand at the top, ease back down.
        const raise = Math.sin(Math.min(wt / 0.4, 1) * (Math.PI / 2));
        const lower = wt > duration - 0.5 ? (duration - wt) / 0.5 : 1;
        const lift = raise * Math.max(0, Math.min(lower, 1));

        bones.rightArm.quaternion.slerpQuaternions(
          idleQuatRight.current,
          waveQuatRight.current,
          lift
        );

        const handRest = restRotations.current.rightHand;
        const wiggle = wt > 0.4 && wt < duration - 0.4 ? Math.sin(wt * 10) * 0.35 : 0;
        bones.rightHand.rotation.z = handRest.z + wiggle * lift;
      }
    }
  });

  return <primitive ref={group} object={scene} scale={1} />;
}

function CameraRig({ frame }: { frame: { center: THREE.Vector3; height: number } | null }) {
  const { camera } = useThree();
  useEffect(() => {
    if (!frame) return;
    const cam = camera as THREE.PerspectiveCamera;
    const fovRad = (cam.fov * Math.PI) / 180;
    // Fit the full height with ~18% padding above/below, then also add a
    // touch of extra distance so the character isn't pressed to the edges
    // when the container is roughly square/portrait rather than tall.
    const halfHeightPadded = (frame.height / 2) * 1.18;
    const distance = halfHeightPadded / Math.tan(fovRad / 2);
    camera.position.set(0, frame.center.y, distance);
    camera.lookAt(0, frame.center.y, 0);
    cam.updateProjectionMatrix();
  }, [frame, camera]);
  return null;
}

export default function AvatarModel() {
  const [frame, setFrame] = useState<{ center: THREE.Vector3; height: number } | null>(null);
  return (
    <div className="h-[420px] w-full sm:h-[520px]">
      <Canvas camera={{ fov: 32 }} shadows>
        <CameraRig frame={frame} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 4, 3]} intensity={1.3} castShadow />
        <pointLight position={[-3, 1, -2]} intensity={0.4} color="#7c9cff" />
        <Suspense fallback={null}>
          <Avatar onFramed={setFrame} />
          <ContactShadows position={[0, 0, 0]} opacity={0.4} blur={2.5} far={2} />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
