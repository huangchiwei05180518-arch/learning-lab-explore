import { Matrix4, Vector3 } from 'three';

// Draw the same indexed meshes on Canvas 2D when the browser has no WebGL.
export class HumanCanvasRenderer {
  constructor() {
    this.domElement = document.createElement('canvas');
    this.context = this.domElement.getContext('2d', {alpha:true});
    if (!this.context) throw new Error('Canvas 2D is unavailable');
    this.projection = new Matrix4();
    this.pv = new Matrix4();
    this.center = new Vector3();
    this.projected = new WeakMap();
    this.materials = new WeakMap();
    this.dirty = true;
    this.setSize(1, 1);
  }

  setPixelRatio() {}

  setSize(width, height) {
    const scale = Math.min(1, 660 / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    if (w === this.width && h === this.height) return;
    this.domElement.width = this.width = w;
    this.domElement.height = this.height = h;
    this.frame = this.context.createImageData(w, h);
    this.base = new Uint8ClampedArray(w * h * 4);
    this.depth = new Float32Array(w * h);
    this.overlayDepth = new Float32Array(w * h);
    this.layer = new Uint8ClampedArray(w * h * 4);
    this.invalidate();
  }

  invalidate() { this.dirty = true; }

  dispose() {
    this.domElement.width = this.domElement.height = 1;
  }

  project(mesh) {
    const vertices = mesh.geometry.attributes.position;
    let result = this.projected.get(mesh);
    if (!result) {
      result = new Float32Array(vertices.count * 4);
      this.projected.set(mesh, result);
    }
    const [w, h] = [this.width, this.height];
    const m = this.projection.multiplyMatrices(this.pv, mesh.matrixWorld).elements;
    const positions = vertices.array;
    const normals = mesh.geometry.attributes.normal?.array;
    const simple = mesh.material.isMeshBasicMaterial;
    for (let i = 0, j = 0; i < positions.length; i += 3, j += 4) {
      const x = positions[i], y = positions[i+1], z = positions[i+2];
      const wc = m[3]*x + m[7]*y + m[11]*z + m[15];
      const k = wc > 0 ? 1 / wc : 0;
      result[j] = (1 + (m[0]*x + m[4]*y + m[8]*z + m[12])*k) * w*.5;
      result[j+1] = (1 - (m[1]*x + m[5]*y + m[9]*z + m[13])*k) * h*.5;
      result[j+2] = k ? (m[2]*x + m[6]*y + m[10]*z + m[14])*k : Infinity;
      if (!normals || simple) result[j+3] = 1;
      else {
        const [nx, ny, nz] = [normals[i], normals[i+1], normals[i+2]];
        const key = Math.max(0, -.42*nx + .48*ny + .76*nz);
        const fill = Math.max(0, .52*nx + .39*ny - .74*nz);
        result[j+3] = .53 + .46*key + .38*fill + .12*Math.max(0,ny);
      }
    }
    return result;
  }

  raster(mesh, dest, depths) {
    const geo = mesh.geometry;
    if (!geo.index && geo.attributes.position.count % 3) return;
    const projected = this.project(mesh);
    const material = mesh.material;
    const color = material.color.getHex();
    const shade = material.emissiveIntensity || 0;
    const rgba = [
      Math.min(255, (color >> 16) + shade*105),
      Math.min(255, ((color >> 8) & 255) + shade*60),
      Math.min(255, (color & 255) + shade*52),
      Math.round(material.opacity * 255)
    ];
    const index = geo.index?.array;
    const count = index?.length ?? geo.attributes.position.count;
    const w = this.width;
    for (let offset = 0; offset < count; offset += 3) {
      const a = (index ? index[offset] : offset) * 4;
      const b = (index ? index[offset+1] : offset+1) * 4;
      const c = (index ? index[offset+2] : offset+2) * 4;
      const za = projected[a+2], zb = projected[b+2], zc = projected[c+2];
      if (!Number.isFinite(za + zb + zc) || Math.min(za,zb,zc) > 1 || Math.max(za,zb,zc) < -1) continue;
      const xa = projected[a], ya = projected[a+1];
      const xb = projected[b], yb = projected[b+1];
      const xc = projected[c], yc = projected[c+1];
      const ex = xb - xa, ey = yb - ya, fx = xc - xa, fy = yc - ya;
      const area = ex*fy - ey*fx;
      if (Math.abs(area) < .015) continue;
      const x1 = Math.max(0, Math.ceil(Math.min(xa, xb, xc) - .5));
      const x2 = Math.min(w - 1, Math.floor(Math.max(xa, xb, xc) - .5));
      const y1 = Math.max(0, Math.ceil(Math.min(ya, yb, yc) - .5));
      const y2 = Math.min(this.height - 1, Math.floor(Math.max(ya, yb, yc) - .5));
      const dU = fy / area, dV = -ey / area;
      for (let y = y1; y <= y2; y++) {
        const sy = y + .5 - ya, startX = x1 + .5 - xa;
        let u = (startX*fy - sy*fx) / area, v = (ex*sy - ey*startX) / area;
        for (let x = x1; x <= x2; x++, u += dU, v += dV) {
          if (u < 0 || v < 0 || u+v > 1) continue;
          const t = 1-u-v;
          const depth = za*t + zb*u + zc*v;
          const pixel = y*w+x;
          if (depth >= depths[pixel]) continue;
          depths[pixel] = depth;
          const tone = projected[a+3]*t + projected[b+3]*u + projected[c+3]*v;
          const i = pixel * 4;
          dest[i] = rgba[0]*tone;
          dest[i+1] = rgba[1]*tone;
          dest[i+2] = rgba[2]*tone;
          dest[i+3] = rgba[3];
        }
      }
    }
  }

  composite(dest, shadowedByBody) {
    const src = this.layer;
    for (let p = 0, i = 0; i < src.length; i += 4, p++) {
      if (!src[i+3] || (shadowedByBody && this.overlayDepth[p] > this.depth[p])) continue;
      const a = src[i+3] / 255;
      const remainder = dest[i+3] / 255 * (1 - a);
      const total = a + remainder;
      dest[i] = (src[i]*a + dest[i]*remainder) / total;
      dest[i+1] = (src[i+1]*a + dest[i+1]*remainder) / total;
      dest[i+2] = (src[i+2]*a + dest[i+2]*remainder) / total;
      dest[i+3] = 255 * total;
    }
  }

  clearLayer() {
    this.layer.fill(0);
    this.overlayDepth.fill(Infinity);
  }

  render(scene, camera) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    this.pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const opaque = [], translucent = [], overlay = [], tracers = [];
    scene.traverseVisible(mesh => {
      if (!mesh.isMesh || !mesh.geometry.attributes.position) return;
      if (!mesh.material.depthTest) (mesh.renderOrder >= 13 ? tracers : overlay).push(mesh);
      else if (this.dirty) (mesh.material.transparent ? translucent : opaque).push(mesh);
    });
    if (this.dirty) {
      this.base.fill(0);
      this.depth.fill(Infinity);
      for (const mesh of opaque) this.raster(mesh, this.base, this.depth);
      const z = mesh => {
        const geometry = mesh.geometry;
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        return this.center.copy(geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld)
          .applyMatrix4(camera.matrixWorldInverse).z;
      };
      translucent.sort((a,b) => a.renderOrder - b.renderOrder || z(a) - z(b));
      for (const mesh of translucent) {
        this.clearLayer();
        this.raster(mesh, this.layer, this.overlayDepth);
        this.composite(this.base, true);
      }
      this.dirty = false;
    }
    const pixels = this.frame.data;
    pixels.set(this.base);
    for (const meshes of [overlay, tracers]) {
      if (meshes.length === 0) continue;
      this.clearLayer();
      for (const mesh of meshes) this.raster(mesh, this.layer, this.overlayDepth);
      this.composite(pixels, false);
    }
    this.context.putImageData(this.frame, 0, 0);
  }
}
