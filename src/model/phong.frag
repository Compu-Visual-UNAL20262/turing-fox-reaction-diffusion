// PLACEHOLDER del fragment shader Phong. Responsable: Deivid.
//
// Debe implementar explicitamente: ambiente + difuso + especular, usando la
// textura dinamica como color base. El esqueleto de abajo muestra la forma
// esperada (ver docs/INTERFACES.md seccion 4). Deivid completa y verifica.
//
//   I = ka*Ia + kd*Il*max(dot(N,L),0) + ks*Il*pow(max(dot(R,V),0), shininess)

precision highp float;

varying vec2 vTexCoord;
varying vec3 vNormal;
varying vec3 vViewPosition;

uniform sampler2D uTexture;
uniform vec3 uLightDirection;
uniform vec3 uAmbientColor;
uniform vec3 uLightColor;
uniform vec3 uSpecularColor;
uniform float uShininess;
uniform float uSpecularStrength;

void main() {
  vec3 baseColor = texture2D(uTexture, vTexCoord).rgb;

  vec3 N = normalize(vNormal);
  vec3 L = normalize(-uLightDirection);
  vec3 V = normalize(-vViewPosition);
  vec3 R = reflect(-L, N);

  vec3 ambient = uAmbientColor * baseColor;
  float diff = max(dot(N, L), 0.0);
  vec3 diffuse = uLightColor * baseColor * diff;
  float spec = pow(max(dot(R, V), 0.0), uShininess);
  vec3 specular = uSpecularColor * spec * uSpecularStrength;

  vec3 color = ambient + diffuse + specular;
  gl_FragColor = vec4(color, 1.0);
}
