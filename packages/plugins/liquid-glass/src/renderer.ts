// The rounded-bezel pull and chromatic sampling are adapted from the MIT
// Liquid Glass engine by Bilal Abdullah Gürşen (it credits Glisse by Kelvin Zhang).
// Keep the accompanying LICENSE.upstream-* notices with this package.
const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`
const fragment = `#version 300 es
precision highp float;
uniform sampler2D scene;
uniform vec4 region;
uniform vec2 size;
uniform vec2 pixels;
uniform float radius;
uniform float energy;
out vec4 color;
float shape(vec2 p) {
  vec2 q = abs(p) - size/2.0 + radius;
  return length(max(q, 0.0)) + min(max(q.x,q.y),0.0) - radius;
}
vec3 sampleScene(vec2 p) {
  return texture(scene, clamp(region.xy + p / size * region.zw, 0.0, 1.0)).rgb;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x / pixels.x, 1.0 - gl_FragCoord.y / pixels.y) * size;
  vec2 local = p - size/2.0;
  float dist = shape(local);
  vec2 way = normalize(vec2(shape(local + vec2(.45,0.0)) - dist,
                            shape(local + vec2(0.0,.45)) - dist) + 1e-5);
  float bevel = max(2.0, min(size.x,size.y)*.26);
  float x = clamp(-dist / bevel, 0.0, 1.0);
  float pull = bevel * (.7 + energy*.7) * (1.0 - sqrt((2.0-x)*x));
  vec2 base = size/2.0 + local / (1.035 + energy*.08) - way*pull;
  vec2 spread = way * pull * .18;
  vec3 rgb = vec3(sampleScene(base+spread).r, sampleScene(base).g,
                  sampleScene(base-spread).b);
  float rim = (1.0 - smoothstep(0.0,2.0,-dist)) *
              (.20 + .38 * pow(abs(dot(way,vec2(.707,.707))),1.7));
  rgb = mix(rgb, vec3(1.0), .17+rim);
  color = vec4(rgb, 1.0-smoothstep(-.5,.55,dist));
}`

export function createRenderer(doc: Document) {
  const surface = doc.createElement("canvas")
  const gl = surface.getContext("webgl2", {
    alpha: true,
    preserveDrawingBuffer: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  })
  if (!gl) return null
  function compile(gl: WebGL2RenderingContext, kind: number, source: string) {
    const shader = gl.createShader(kind)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
    gl.deleteShader(shader)
    return null
  }
  const program = gl.createProgram()
  const vs = compile(gl, gl.VERTEX_SHADER, vertex)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment)
  const texture = gl.createTexture()
  const vao = gl.createVertexArray()
  const dispose = () => {
    gl.deleteProgram(program)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    gl.deleteTexture(texture)
    gl.deleteVertexArray(vao)
    gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
  if (!program || !vs || !fs || !texture || !vao) {
    dispose()
    return null
  }
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose()
    return null
  }
  gl.useProgram(program)
  gl.bindVertexArray(vao)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const uniforms = Object.fromEntries(
    ["scene", "region", "size", "pixels", "radius", "energy"].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  )
  gl.uniform1i(uniforms.scene, 0)
  const maxTexture = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE))
  return {
    surface,
    dispose,
    upload(backdrop: HTMLCanvasElement) {
      if (
        !backdrop.width ||
        !backdrop.height ||
        backdrop.width > maxTexture ||
        backdrop.height > maxTexture ||
        gl.isContextLost()
      )
        return false
      try {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          backdrop,
        )
        return gl.getError() === gl.NO_ERROR
      } catch {
        return false
      }
    },
    draw(
      output: CanvasRenderingContext2D,
      rect: DOMRect,
      background: DOMRect,
      radius: number,
      energy: number,
      ratio: number,
    ) {
      const w = Math.min(1024, Math.max(1, Math.round(rect.width * ratio)))
      const h = Math.min(1024, Math.max(1, Math.round(rect.height * ratio)))
      if (surface.width !== w) surface.width = w
      if (surface.height !== h) surface.height = h
      if (output.canvas.width !== w) output.canvas.width = w
      if (output.canvas.height !== h) output.canvas.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uniforms.pixels, w, h)
      gl.uniform2f(uniforms.size, rect.width, rect.height)
      gl.uniform4f(
        uniforms.region,
        (rect.left - background.left) / background.width,
        (rect.top - background.top) / background.height,
        rect.width / background.width,
        rect.height / background.height,
      )
      gl.uniform1f(uniforms.radius, radius)
      gl.uniform1f(uniforms.energy, energy)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      output.clearRect(0, 0, w, h)
      output.drawImage(surface, 0, 0)
    },
  }
}
