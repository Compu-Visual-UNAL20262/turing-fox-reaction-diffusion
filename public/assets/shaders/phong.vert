// Phong vertex shader. Owner: Nicolas.
// Transforms vertex positions and normals to view space and forwards UVs.

precision highp float;

attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aTexCoord;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform mat3 uNormalMatrix;

varying vec2 vTexCoord;
varying vec3 vNormal;
varying vec3 vViewPosition;

void main() {
  vTexCoord = aTexCoord;
  vNormal = normalize(uNormalMatrix * aNormal);

  vec4 viewPos = uModelViewMatrix * vec4(aPosition, 1.0);
  vViewPosition = viewPos.xyz;

  gl_Position = uProjectionMatrix * viewPos;
}
