// PLACEHOLDER del vertex shader Phong. Responsable: Deivid.
//
// Pasa posicion, normal y UV al fragment shader. Deivid debe completar la
// transformacion de normales a espacio de mundo/vista para el calculo Phong.
// No usar aun en el render: el AnimalRenderer dibuja una esfera provisional.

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
