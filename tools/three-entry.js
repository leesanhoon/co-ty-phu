// Đóng gói lại game/vendor/three.js: bash tools/build-three.sh
export * from 'three';
export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
export { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
export { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as PP from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
export { SkeletonUtils, BufferGeometryUtils, PP, N8AOPostPass };
