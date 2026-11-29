// PLACEHOLDER of the Phong vertex shader. Owner: Nicolas.
//
// Passes position, normal and UV to the fragment shader. Nicolas must complete
// the transformation of normals to world/view space for the Phong computation.
// Not used in the render yet: the AnimalRenderer draws a provisional sphere.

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
